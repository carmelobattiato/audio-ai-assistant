import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { LlmSettings } from '@/types';

// Cattura i parametri inviati a generateContent (ramo Gemini nativo, non proxy).
const generateContent = vi.fn();
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent };
    constructor(_opts: unknown) {}
  },
}));
vi.mock('@/services/loggingService', () => ({
  loggingService: { trace: vi.fn(), debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const nativeSettings = (): LlmSettings => ({
  provider: 'Google',
  model: 'gemini-3.8-flash',
  apiBaseUrl: 'https://llmproxy.example.com',
  useOpenAiCompatibleProxy: false,
  googleApiKey: 'k',
  customPromptInstruction: '',
  enhanceWithWebSearch: false,
  maxRetries: 0,
  timeout: 30,
  rateLimitRequests: 15,
  rateLimitPeriodSeconds: 60,
});

beforeEach(() => {
  generateContent.mockReset();
  generateContent.mockResolvedValue({ text: 'ok', candidates: [] });
});

describe('llmService — ramo Gemini nativo', () => {
  it('invia contents con role user anche per prompt testuale', async () => {
    const { llmService } = await import('@/services/geminiService');
    await llmService.generateText('ciao', nativeSettings());
    expect(generateContent.mock.calls[0][0].contents).toEqual([
      { role: 'user', parts: [{ text: 'ciao' }] },
    ]);
  });

  it('invia contents con role user anche con immagini', async () => {
    const { llmService } = await import('@/services/geminiService');
    await llmService.generateText(
      [{ text: 'descrivi' }, { inlineData: { mimeType: 'image/png', data: 'AAAA' } }],
      nativeSettings(),
    );
    const contents = generateContent.mock.calls[0][0].contents;
    expect(contents[0].role).toBe('user');
    expect(contents[0].parts).toHaveLength(2);
  });
});
