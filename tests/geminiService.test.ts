import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { LlmSettings } from '@/types';
import { validateApiBaseUrl } from '@/services/geminiService';

// loggingService touches window/crypto/setInterval — stub it out for unit tests.
vi.mock('@/services/loggingService', () => ({
  loggingService: {
    trace: vi.fn(), debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn(),
  },
}));

// Module-level state (requestTimestamps, consecutiveErrors, circuitBreakerTrippedUntil)
// lives in the module. Re-import fresh per test for isolation.
async function freshService() {
  vi.resetModules();
  return (await import('@/services/geminiService')).llmService;
}

// Provider Google + non-Google base URL → proxy path (OpenAI-compatible format)
const customSettings = (over: Partial<LlmSettings> = {}): LlmSettings => ({
  provider: 'Google',
  model: 'gemini-3.8-flash',
  apiBaseUrl: 'https://api.example.com/v1',
  useOpenAiCompatibleProxy: true,
  googleApiKey: 'k',
  customPromptInstruction: '',
  enhanceWithWebSearch: false,
  maxRetries: 0,
  timeout: 30,
  rateLimitRequests: 15,
  rateLimitPeriodSeconds: 60,
  ...over,
});

const okFetch = () =>
  vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ choices: [{ message: { content: 'hi' } }] }),
  });

const failFetch = () =>
  vi.fn().mockResolvedValue({
    ok: false,
    status: 500,
    statusText: 'Server Error',
    json: async () => ({}),
  });

beforeEach(() => {
  vi.unstubAllGlobals();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('llmService.generateText — happy path', () => {
  it('returns text and usage on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'hello' } }],
        usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 },
      }),
    }));
    const svc = await freshService();
    const res = await svc.generateText('prompt', customSettings());
    expect(res.text).toBe('hello');
    expect(res.usageMetadata).toEqual({ inputTokens: 5, outputTokens: 3, totalTokens: 8 });
  });
});

describe('llmService — circuit breaker', () => {
  it('trips after 3 consecutive errors and blocks the 4th call', async () => {
    vi.stubGlobal('fetch', failFetch());
    const svc = await freshService();
    const s = customSettings();

    for (let i = 0; i < 3; i++) {
      const r = await svc.generateText('p', s);
      expect(r.text).toMatch(/Error from Google API/);
    }
    // 4th call short-circuits before hitting fetch
    const blocked = await svc.generateText('p', s);
    expect(blocked.text).toMatch(/Circuit breaker active/);
  });

  it('resets consecutive error count after a success', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 500, statusText: 'e', json: async () => ({}) })
      .mockResolvedValueOnce({ ok: false, status: 500, statusText: 'e', json: async () => ({}) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }] }) })
      .mockResolvedValue({ ok: false, status: 500, statusText: 'e', json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    const svc = await freshService();
    const s = customSettings();

    await svc.generateText('p', s); // err 1
    await svc.generateText('p', s); // err 2
    await svc.generateText('p', s); // success → reset
    await svc.generateText('p', s); // err 1 again
    await svc.generateText('p', s); // err 2 again
    // breaker NOT tripped yet (count is 2, not 3)
    const r = await svc.generateText('p', s);
    expect(r.text).not.toMatch(/Circuit breaker/);
  });

  it('resetReliabilityState clears an active breaker', async () => {
    vi.stubGlobal('fetch', failFetch());
    const svc = await freshService();
    const s = customSettings();

    for (let i = 0; i < 3; i++) await svc.generateText('p', s);
    expect((await svc.generateText('p', s)).text).toMatch(/Circuit breaker active/);

    svc.resetReliabilityState();
    const r = await svc.generateText('p', s);
    expect(r.text).not.toMatch(/Circuit breaker/);
    expect(r.text).toMatch(/Error from Google API/);
  });
});

describe('llmService — URL proxy OpenAI-compatible', () => {
  const calledUrl = (fetchMock: ReturnType<typeof vi.fn>) => fetchMock.mock.calls[0]?.[0];

  it.each([
    ['https://proxy.example.com', 'https://proxy.example.com/v1/chat/completions'],
    ['https://proxy.example.com/v1', 'https://proxy.example.com/v1/chat/completions'],
    ['https://proxy.example.com/v1/chat/completions', 'https://proxy.example.com/v1/chat/completions'],
    ['https://proxy.example.com/v1/chat/completions/', 'https://proxy.example.com/v1/chat/completions'],
  ])('base %s → %s (nessun path duplicato)', async (base, expected) => {
    const fetchMock = okFetch();
    vi.stubGlobal('fetch', fetchMock);
    const svc = await freshService();
    await svc.generateText('p', customSettings({ apiBaseUrl: base }));
    expect(calledUrl(fetchMock)).toBe(expected);
  });
});

describe('llmService — immagini nel proxy OpenAI-compatible', () => {
  const sentMessages = (fetchMock: ReturnType<typeof vi.fn>) =>
    JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string).messages;

  it('invia le inlineData come image_url data URL insieme al testo', async () => {
    const fetchMock = okFetch();
    vi.stubGlobal('fetch', fetchMock);
    const svc = await freshService();
    await svc.generateText(
      [{ text: 'descrivi' }, { inlineData: { mimeType: 'image/png', data: 'AAAA' } }],
      customSettings(),
    );
    const msgs = sentMessages(fetchMock);
    expect(msgs[msgs.length - 1]).toEqual({
      role: 'user',
      content: [
        { type: 'text', text: 'descrivi' },
        { type: 'image_url', image_url: { url: 'data:image/png;base64,AAAA' } },
      ],
    });
  });

  it('senza immagini resta una stringa di solo testo', async () => {
    const fetchMock = okFetch();
    vi.stubGlobal('fetch', fetchMock);
    const svc = await freshService();
    await svc.generateText([{ text: 'uno' }, { text: 'due' }], customSettings());
    const msgs = sentMessages(fetchMock);
    expect(msgs[msgs.length - 1]).toEqual({ role: 'user', content: 'uno\n\ndue' });
  });
});

describe('llmService — rate limiter', () => {
  it('waits when the request window is full, then proceeds', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.stubGlobal('fetch', okFetch());
    const svc = await freshService();
    const s = customSettings({ rateLimitRequests: 2, rateLimitPeriodSeconds: 60 });

    await svc.generateText('p', s);
    await svc.generateText('p', s);

    // 3rd should block on a 60s setTimeout
    const pending = svc.generateText('p', s);
    let settled = false;
    pending.then(() => { settled = true; });

    await vi.advanceTimersByTimeAsync(59_000);
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(2_000);
    await pending;
    expect(settled).toBe(true);
  });

  it('does not wait while under the limit', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.stubGlobal('fetch', okFetch());
    const svc = await freshService();
    const s = customSettings({ rateLimitRequests: 5, rateLimitPeriodSeconds: 60 });

    const start = Date.now();
    await svc.generateText('p', s);
    await svc.generateText('p', s);
    expect(Date.now() - start).toBe(0);
  });
});

describe('llmService — config guards', () => {
  it('errors when Google API key is missing', async () => {
    const svc = await freshService();
    const res = await svc.generateText('p', customSettings({ googleApiKey: '' }));
    expect(res.text).toMatch(/API Key non configurata/);
  });
});

describe('validateApiBaseUrl', () => {
  it.each([
    ['', true, null],
    ['https://llmproxy.genai-garage.accenture.com', true, null],
    ['https://llmproxy.genai-garage.accenture.com/v1', true, null],
    ['https://llmproxy.genai-garage.accenture.com/v1/chat/completions/', true, null],
    ['llmproxy.genai-garage.accenture.com', true, 'Manca "https://"'],
    ['https://llmproxy.genai-garage.accenture.com/v1/chat/completitions/', true, 'Percorso "/v1/chat/completitions" non riconosciuto'],
    ['https://llmproxy.genai-garage.accenture.com?key=1', true, 'query'],
    ['https://llmproxy.genai-garage.accenture.com/ ', true, null],
    ['https://host .com', true, 'spazi'],
    ['https://generativelanguage.googleapis.com', false, null],
    ['https://host.example.com/gateway', false, 'Gemini SDK'],
  ])('%s (proxy=%s) → %s', (url, proxy, expected) => {
    const res = validateApiBaseUrl(url, proxy);
    if (expected === null) expect(res).toBeNull();
    else expect(res).toMatch(new RegExp(expected));
  });
});
