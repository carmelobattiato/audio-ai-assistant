# Changelog

Ogni versione elenca solo le modifiche rilevanti. Stile minimale: una riga per punto, niente ridondanze.

> **Istruzioni per chi modifica questo file (anche un'AI):**
> - Scrivi le novità solo sotto `## [Unreleased]`, una riga per punto, stile di `CLAUDE.md` (inizio con verbo o sostantivo, niente frasi lunghe).
> - Non creare sezioni con un numero di versione e non cambiare `APP_VERSION` in `constants/appConfig.ts`: versione e data le assegna `scripts/github.sh` al commit (bump minor, promozione di `[Unreleased]` a nuova versione, nuovo `[Unreleased]` vuoto).
> - Non spostare voci in altre sezioni a mano: lascia `[Unreleased]` così com'è finché non si committa.

---

## [Unreleased]

---

## [1.187] — 2026-12-11

- Fix chat con proxy Gemini nativo: `contents` inviato con `role: user` (il proxy rifiutava "Please use a valid role") in `services/geminiService.ts`, anche per la trascrizione audio nativa
- `tests/geminiService.native.test.ts`: test per il ruolo nelle richieste Gemini native

---

## [1.186] — 2026-12-11

- Fix chat: le immagini allegate non arrivavano al modello con proxy OpenAI-compatible (`services/geminiService.ts`: inlineData inviate come `image_url`)
- `tests/geminiService.test.ts`: test per immagini nel proxy e per messaggi di solo testo

---

## [1.185] — 2026-12-10

- Fix collegamento sessione ↔ evento Outlook: `hooks/useV4CalendarSync.ts` salva gli eventi del plugin v4 in IndexedDB a ogni cambio, così il link (`Link Session`) viene scritto e resta dopo il reload

---

## [1.184] — 2026-12-10

- Fix `Test LLM`: azzera il circuit breaker prima di eseguire, mostra l'errore reale invece di `Circuit breaker active`
- Fix URL proxy OpenAI-compatible: nessun doppio `/v1/chat/completions` se la base lo contiene già
- `services/geminiService.ts`: `llmService.resetReliabilityState()`, helper `buildOpenAiChatUrl`
- `tests/geminiService.test.ts`: fixture con `useOpenAiCompatibleProxy`, test per reset breaker, URL proxy e `validateApiBaseUrl`
- `Test LLM`: Base URL validato prima della chiamata (manca `https://`, percorso errato, query), con messaggio e suggerimento
- `Test LLM`: errori tradotti (401, 403, 404, 429, timeout, server non raggiungibile) con dettaglio tecnico
- `Test LLM`: usa la chiave salvata nel DB anche prima di premere Done; mostra da dove arriva la chiave
- Settings › LLM: esempi del Base URL e avviso live sotto il campo

---

## [1.183] — 2026-11-05

- Risultato di "Analizza trascrizione" inserito nella chat come messaggio assistente, incluso in export `.md` e contesto delle domande successive
- Report HTML (es. Timeline): nella chat link `Scarica report HTML` e occhio per mostrare/nascondere l'anteprima, nessun rendering inline
- Fix selezione testo in chat: le bolle assistente non sono più box scrollabili annidati (classe `chat-prose` in `index.html`)
- `components/MeetingChatPanel.tsx`: card analisi estratta in `AnalysisCard`, usata sia per i messaggi in chat sia per il risultato corrente
- `types.ts`: `MeetingChatMessage` con `kind`, `analysisTitle`, `html`, `isReport`
- `components/LlmProcessor.tsx`: `onProcessingComplete` riceve `isHtmlReport`
- `utils/textUtils.ts`: `isHtmlDocument`, `isHtmlReportMessage`

---

## [1.182] — 2026-11-05

- `components/v4calendar/V4CalendarView.tsx`: tasto "Integration with Outlook" nella barra di stato che apre Settings › Integrations, con nota che il vecchio plugin Chrome è stato sostituito e non è più compatibile
- Fix badge "Non rilevata" in Settings › Integrations con plugin v4 attivo: la detection leggeva la vecchia chiave heartbeat v3 (`calendar:extension-heartbeat`) invece del bridge v4 (`aai-v4-bridge-ext-ts`)
- `extension-v4/background.js`: "Sincronizza" apre Outlook in background se la tab manca, la ricarica se scartata dal browser; retry dopo `No tab with id`
- `extension-v4/popup.js`: click sul badge URL avvia la sync
- `hooks/useV4CalendarSync.ts`, `pages/NewHome.tsx`: sync automatica del plugin all'apertura dell'app e del Calendar, massimo una ogni 30s
- `extension-v4/content-app.js`: dopo un aggiornamento del plugin errore esplicito "ricarica la pagina (F5)" invece del timeout di 10s
- Calendario: testi in inglese in `V4CalendarView.tsx`, `components/newcalendar/*`, `NeoTopbar.tsx`, modal in `NewHome.tsx`; date in `en-US`, ore 24h in `en-GB`
- `extension-v4/background.js`, `content-outlook.js`, `useV4CalendarSync.ts`: titolo di default evento `(untitled)`
- `extension-v4/manifest.json`: plugin 4.5.0, `content-app.js` a `document_start` (la richiesta dell'app non andava persa prima di `document_idle`)
- `setup_and_run.ps1`: collegamento desktop Windows punta a `powershell.exe setup_and_run.ps1 open` (prima puntava a `Start.bat`, inesistente); `open` attende un tasto prima di chiudere; autostart usa `open -NoWait`

---


## [1.181] — 2026-09-28

- Fix chat Archivio con proxy OpenAI-compatible: `generateWithTools` traduce il function calling Gemini in formato OpenAI (`tools`/`tool_calls`/messaggi `tool`) verso `/v1/chat/completions` invece di contattare Google diretto (`API_KEY_INVALID`)

---

## [1.180] — 2026-09-25

### Plugin Outlook (`extension-v4/`)

- Nuovo plugin Chrome standalone "Audio AI Assistance Plugin", fork di `extension-v3`: carica in memoria gli appuntamenti Outlook della scorsa e prossima settimana, auto-sync ogni 60s, sincronizzazione manuale, download JSON
- Sync eseguita dal service worker con il token Outlook in cache: una tab congelata dal browser non esegue né content script né timer, e il plugin restava fermo finché l'utente non tornava su Outlook. Il percorso via content script resta come fallback quando il token manca o è scaduto
- Finestra di sync -7g/+7g (in v3 era -24h con cutoff raw a 48h, che svuotava la scorsa settimana)
- Nessuna navigazione della tab dell'utente: il reload di Outlook resta solo come comando manuale
- Namespace separato da v3 (chiavi `v4_*`, messaggi `AAI_V4_*`, tag pagina `__AAI_V4_*`): le due estensioni iniettano nella stessa tab e senza questo si sovrascrivono `window.fetch` a vicenda
- Bridge verso l'app su chiavi `aai-v4-bridge*` (eventi, timestamp dati, stato, battito, prossima sync) con `StorageEvent` sintetico; la cache viene ripubblicata a ogni ciclo e al caricamento di una tab dell'app
- `content-app.js`: relay sulle tab dell'app, che altrimenti non ha modo di parlare col service worker
- Popup ricostruito: URL connesso, stato, ultima sync, countdown in secondi, conteggio scorsa/prossima settimana, download JSON, pannello log con Copia/Scarica/Pulisci, sezione Avanzate (target Outlook, intervallo, lista eventi, debug RAW); versione letta dal manifest
- Diagnostica: log a 100 voci con scritture serializzate (erano read-modify-write concorrenti e le voci ravvicinate si sovrascrivevano), `SYNC_NO_RESPONSE` quando un trigger non produce eventi, esito dei push all'app (`APP_PUSH_OK` / `APP_PUSH_FAIL` / `APP_NOT_FOUND`)
- Rimossi `content-teams.js` e `content-owa-calendar.js`, non referenziati dal manifest

### Calendar v4 (app)

- `components/v4calendar/V4CalendarView.tsx`: nuovo calendario alimentato dal plugin, con barra di stato — plugin rilevato, esito ultima sync, orario dei dati Outlook, countdown alla prossima sync, numero appuntamenti. Vista "Giorno" come default
- `components/v4calendar/V4CalendarView.tsx`: tasto "Run sync" tracciato su `loggingService` (evento `CALENDAR_V4`, visibile in Settings › Logs & Monitoring), con timeout di 10s se il plugin non risponde
- `components/v4calendar/V4CalendarView.tsx`: pannello di dettaglio con "Teams + Rec", "Load Info", "Load & Schedule", collegamento sessione e apertura della sessione collegata
- `hooks/useV4CalendarSync.ts`: lettura del bridge v4, solo in memoria; plugin considerato offline dopo 90s senza battito, con polling a 5s perché un plugin che si ferma non emette eventi
- `hooks/useV4CalendarSync.ts`: lo storico delle registrazioni (eventi `source: 'app'` e qualsiasi evento con sessione collegata) viene unito a quelli del plugin su tutto l'archivio, non solo sui ±7 giorni; dedup per id con fallback su `subject` + istante di inizio, perché lo stesso incontro può avere id diversi tra plugin e archivio
- `pages/NewHome.tsx`, `contexts/UIStateContext.tsx`, `components/newpage/NeoTopbar.tsx`: il nuovo calendario sostituisce il precedente e ne eredita il tasto "Calendar" — rimossi `NewCalendarView.tsx`, il secondo stato di apertura e `handleCorrelateEvents` (la correlazione multipla viveva solo nella selezione del vecchio calendario)

### Rimozioni

- `extension-v3/`: eliminata, sostituita da `extension-v4/` (recuperabile dalla history git)
- `README.md`: sezione estensione aggiornata al nuovo plugin

### Settings

- `components/settings/Calendar2IntegrationTab.tsx`: il download dell'estensione serve `audio-ai-assistance-plugin-v4.zip` (v4.4.0) al posto di `calendar-bridge-v3.zip`, con guida di installazione aggiornata; versione e nome file in due costanti a inizio file
- `public/`: sostituito lo zip dell'estensione — rigenerarlo da `extension-v4/` a ogni rilascio del plugin

---

## [1.179] — 2026-09-23

- `Installa_Windows.bat`: installer doppio clic per utenti non tecnici — guida chiave API, auto-install Node.js via winget, avvio app
- `setup_and_run.ps1`: auto-installazione Node.js via winget se mancante (prima era solo un avviso)
- `setup_and_run.sh`: controllo dipendenze con auto-install Node.js via brew (macOS) o apt/dnf/pacman (Linux)
- `README.md`: sezione installazione Windows step-by-step, badge versione aggiornato

---

## [1.178] — 2026-09-22

- Checkbox "Proxy OpenAI-compatible" in LLM Configuration: attiva esplicitamente il formato /v1/chat/completions per proxy LiteLLM; disattivo usa Gemini SDK nativo (per gateway Gemini aziendali tipo gemini.genai-garage.accenture.com)

---

## [1.177] — 2026-09-22

- Fix compatibilità proxy LiteLLM: provider Google con URL non-Google usa automaticamente formato OpenAI-compatible (`/v1/chat/completions`) invece del Gemini SDK nativo
- Rimosso provider "Custom OpenAI-compatible" dal dropdown (ridondante dopo il fix)
- Rimosso campo `customApiKey` da `LlmSettings` e Settings UI
- Migration settings: provider sconosciuto (es. "Custom OpenAI-compatible" salvato da versione precedente) auto-corretto a "Google" al caricamento
- Tasto "⚡ Test LLM" in Settings → LLM Configuration: verifica chat e trascrizione audio (WAV silenzioso sintetico) con la configurazione corrente e mostra esito inline
- Trascrizione audio: se configurato un proxy non-Google, usa formato OpenAI-compatible (`image_url` + `text` nel body) invece di Gemini SDK diretto — compatibile con LiteLLM multimodal

---

## [1.176] — 2026-09-19

- Fix copia analisi AI: usa `ClipboardItem` con `text/html` + `text/plain` per preservare tabelle e formattazione quando si incolla in editor esterni (Outlook, Word, ecc.)

---

## [1.175] — 2026-09-19

- Tab "AI Analysis" e "Chat" sostituiti da unico tab "AI & Chat" (design Progressive Disclosure)
- Header "AI & Chat": bottone "⚡ Analizza trascrizione" con toggle Sessione/Archivio integrato; animazione espansione pannello controlli smooth (max-height CSS transition)
- Icona robot 🤖 con stile glassmorphism nell'empty state della chat
- Sessione/Archivio: stato condiviso tra header analisi e pannello chat
- `MeetingChatPanel`: card risultato analisi sopra la chat; supporto `externalChatMode` controllato dall'esterno

---

## [1.174] — 2026-09-16



- Chat: allega immagini tramite copia/incolla o bottone paperclip; Gemini le riceve come input multimodale
- Chat: thumbnail immagini allegate visibili nel messaggio utente
- Chat: rendering formule LaTeX (`$...$`, `$$...$$`) con renderer regex interno — `\frac`, apici/pedici, simboli, lettere greche
- Trascrizione: bottone "Copy Transcription" copia il testo in clipboard con feedback visivo
- Web Locks API: impedisce a Edge/Chromium di scaricare il tab inattivo dalla memoria (Sleeping Tabs)

---

## [1.173] — 2026-09-10

- Rimossa finestrella `NeoTipsPanel` ("Tips & Features") dall'interfaccia e il relativo file `components/newpage/NeoTipsPanel.tsx`

---

## [1.172] — 2026-09-09

- `setup_and_run.sh`: verifica node/npm prima di procedere; su macOS offre installazione via Homebrew, su Linux mostra comandi per distro principali
- `setup_and_run.sh`: "Dipendenze installate." stampato solo se `npm install` ha exit code 0
- `setup_and_run.ps1`: `Test-Requirements` offre installazione automatica via winget se disponibile, con ricarica PATH senza riaprire il terminale
- `setup_and_run.ps1`: "Dipendenze installate." condizionale all'exit code di `npm install`
- `vite.config.ts` `POST /api/update/apply`: se `.git` non esiste, esegue `git init` + `git remote add origin` prima del fetch (supporta installazioni senza `git clone`)
- `vite.config.ts` `POST /api/update/apply`: legge `repoUrl` dal body JSON per inizializzare il remote
- `SettingsPanel`: passa `repoUrl` nel body di `POST /api/update/apply`

---

## [1.171] — 2026-09-08


- Modello `gemini-3.8-flash` in lista e come default LLM (context 1M, output 64K, audio nativo)
- Alias `gemini-flash-latest`: target aggiornato a gemini-3.8-flash
- Prezzi corretti per `gemini-3.5-flash` (In $1.50 / Out $9.00, nessun pricing introduttivo)
- Tabella costi statistiche: aggiunte 3.8/3.7/3.6-flash, 3.5-flash-lite e gli alias `*-latest`
- Fix chat archivio: `generateWithTools` ignorava `apiBaseUrl` e chiamava generativelanguage.googleapis.com (403 `API_KEY_HTTP_REFERRER_BLOCKED`)
- Fix `embedContent`: nuovo parametro `apiBaseUrl`, propagato da `useArchiveIndex.ensureEmbeddings`
- `resolveGeminiBaseUrl` centralizza il fallback quando `apiBaseUrl` punta a un proxy OpenAI-compatibile; log `TOOLS_BASEURL_IGNORED`

---

## [1.170] — 2026-09-08

- Backup completo del DB in ZIP da Settings → Storage, con selezione per categoria, conteggi, dimensione e stima tempo
- Opzione esclusione audio nel backup: tutto / solo se già trascritto / mai
- Import backup con resoconto preventivo del contenuto e modalità Merge (default) o Replace
- Categoria `secrets` opt-in: esporta chiave API cifrata e chiave AES, deselezionata di default
- Merge salta le sessioni con id già presente; retention `MAX_SESSIONS` applicata una sola volta a fine import via `db.saveSessionRaw`
- `db.saveSessionRaw`, `db.bulkPut`, `db.clearStore`, `db.getAllCalendarEventsRaw`, `db.getSecretRecords`
- `blobToDataUrl` / `dataUrlToBlob` estratti in `utils/blobUtils.ts`, riusati da `useSessionLogic` e dal backup
- Test roundtrip ZIP + base64 in `tests/backupService.test.ts`

---

## [1.169] — 2026-09-02

- Fix overrun al riavvio (definitivo): soglie superate prima dell'avvio dell'app ignorate tramite `appStartTimeRef`; rimosso `isStartupCheckRef` che non era sufficiente in caso di sessione recuperata
- Fix overrun su riunioni senza registrazione: guard sostituito con `isActivelyRecording` (passato da `NewHome` come `recordingState === RecordingState.RECORDING`); `getRecordingSessionId()` non è affidabile perché non si azzera mai dopo lo stop

---

## [1.168] — 2026-09-01

- Aggiornamento App: combobox frequenza controllo automatico (ogni settimana / ogni mese / mai)
- Controllo versione client-side via fetch su raw.githubusercontent.com — funziona in produzione senza Vite
- Notifica topbar quando è disponibile una nuova versione: badge con link diretto alle Settings e dismiss persistito in localStorage
- Bottone "Changelog" in Settings: modal con fetch del CHANGELOG.md da GitHub e summary LLM delle novità tra versione corrente e target
- Titolo summary changelog: "Novità principali dalla tua versione X alla nuova Y" con versioni dinamiche

---

## [1.167] — 2026-09-01

- Fix notifiche overrun al riavvio: il primo check al mount segna silenziosamente le soglie già superate senza inviare notifiche; solo i superamenti live generano alert

---

## [1.166] — 2026-09-01

- Nuova azione `open` in `setup_and_run.sh` / `.ps1`: se l'app è già attiva mostra menu interattivo (apri browser / riavvia / ferma); se spenta la avvia e apre il browser
- Collegamento desktop macOS (`.command`) e Linux (`.desktop`) aggiornati per usare `open` invece di `start`
- `Start.bat` (Windows) semplificato: delega tutto a `setup_and_run.ps1 open`
- Particella NoteTimeline: ridotta da pool 4 (ciclo su tutti i connettori) a 1 sola, attiva solo sull'ultimo connettore (penultima→ultima bubble)
- Rimosso effetto onda/ring sui nodi: eliminati cascade ring div, loop ring nel RAF e relativi ref
- RAF tick semplificato: da ~40 operazioni/frame a ~6, peso CPU/RAM minimo
- Notifiche overrun: ID unificato senza suffisso threshold — una sola card per riunione, aggiornata in-place al superamento di ogni soglia (5/10/30 min)
- Aggiunta `upsertMeetingNotification` in `db.ts` (put incondizionale); broadcast BroadcastChannel "ready" dopo upsert per refresh immediato della card
- Suono overrun: scatta solo alla prima notifica, non ai reminder successivi

---

## [1.165] — 2026-09-01


- Fix notifiche overrun: filtro per data odierna — le riunioni di giorni precedenti non generano più alert al riavvio
- Tre soglie overrun distinte (5, 10, 30 min) con notifiche separate e ID univoci in IndexedDB
- Bottone "Stop notification" sulle card overrun: silenzia permanentemente l'evento specifico (persiste tra i reload via localStorage)

---

## [1.164] — 2026-08-26

- `setup_and_run.sh` / `setup_and_run.ps1`: `reinstall` rinominato `install`; chiede se reinstallare `node_modules` (default N)
- `install`: crea collegamento desktop con icona (`public/favicon-64.png` su macOS/Linux, `public/favicon.ico` su Windows), chiede autostart al boot
- Aggiunta azione `uninstall`: rimuove collegamento, autostart, `node_modules/`, `dist/`, log e `.app_service.json` senza toccare i sorgenti
- Aggiunta azione `autostart-enable` / `autostart-disable`: LaunchAgent su macOS, systemd/XDG su Linux, Task Scheduler su Windows
- Collegamento Desktop macOS (`.command`): apre il browser sull'app dopo l'avvio; chiude la finestra Terminal alla pressione di qualsiasi tasto
- Collegamento Desktop Windows (`.lnk`): punta a `Start.bat` che gestisce avvio + apertura browser
- Fix sicurezza: server React ora bind su `127.0.0.1` anche su macOS/Linux (era `0.0.0.0`)
- Fix `start_persistent_process` (bash): argomenti passati come array, eliminato word splitting
- Fix `Start-PersistentProcess` (PowerShell): script temporaneo `.ps1` al posto di Base64-encoded command, evita falsi positivi AV
- Barra di progresso avvio: rimosso uso di `seq` in subshell, sostituito con loop bash nativo

---

## [1.163] — 2026-08-25


- Alias Gemini auto-aggiornanti `gemini-flash-latest` e `gemini-pro-latest` in cima alla lista modelli; `gemini-flash-latest` diventa il default
- Aggiunto `gemini-3.7-flash` ($0.75/$3.75 intro fino a dic 2026)
- Aggiunto `gemini-3.5-flash-lite` alla lista modelli
- Aggiornato pricing `gemini-3.6-flash` a $0.75/$3.75 (introductory fino a dic 2026)
- Rimosso `gemini-2.5-flash-lite` (offline dal 22 lug 2026)
- Warning EOL nel selettore modelli per `gemini-2.5-flash` e `gemini-2.5-pro` (fine supporto 16 ott 2026)

---

## [1.162] — 2026-08-06

- Unificare selezione modello LLM: un solo modello per analisi, trascrizione e chatbot
- Rimuovere i selettori per-funzione "AI Analysis Model", "Transcription Model", "Chatbot Model" dalle impostazioni; ora un unico dropdown "Modello LLM"
- Rimuovere campi `transcriptionModel` e `chatModel` da `LlmSettings`
- Rimuovere la trascrizione live real-time (feature, impostazioni `enableRealtimeTranscription`/`liveModel`, selettore "Live Transcription Model" con fetch/test, hook `useLiveTranscriptionLogic`)
- Aggiungere `gemini-3.6-flash` tra i modelli Google supportati
- Fix logging: `geminiService.generateText` ora logga `LLM_CALL_ERROR` (warn ad ogni retry, error alla resa) con modello, provider, apiBaseUrl, attempt — prima un errore di rete tipo "Failed to fetch" sul provider Custom OpenAI-compatible non compariva nei log

---

## [1.161] — 2026-08-06

- Fix logging trascrizione: `geminiService.transcribeAudio` ora logga `TRANSCRIPTION_GEMINI_ERROR` con modello, provider, attempt, dimensione audio, mimeType ad ogni errore di retry
- Fix logging trascrizione: `transcriptionService.transcribe` ora logga `TRANSCRIPTION_ERROR` con file, modello, provider quando il service ritorna una stringa `"Error:…"` (caso in cui nessuna eccezione veniva propagata)
- Fix logging trascrizione: `processFilesInternal` ora logga `TRANSCRIPTION_FILE_ERROR` anche quando l'errore arriva come stringa dal service (non solo come eccezione caught)
- Log `TRANSCRIPTION_GEMINI_START` con dimensioni audio decoded/base64, modello, baseUrl, presenza API key — comparabile anche in caso di successo
- Log `TRANSCRIPTION_GEMINI_SUCCESS` con attempt, modello e dimensione audio
- Fix trascrizione con proxy OpenAI: `apiBaseUrl` che punta a endpoint `/chat/completions` o `/openai/` viene ignorato per le chiamate audio (incompatibile con Gemini multipart API); log `TRANSCRIPTION_BASEURL_IGNORED` WARN quando il bypass scatta
- Fix load sessione: `apiBaseUrl` e `googleApiKey` non vengono più sovrascritti dai valori salvati nella sessione — al load si mantengono sempre le credenziali e il proxy della sessione corrente

---

## [1.160] — 2026-07-31

- Fix (Windows): rilevato che cambiare il device audio di default a metà registrazione (es. staccare le cuffie) interrompe silenziosamente il loopback dell'audio di sistema, lasciando solo il microfono attivo
- Rilevamento automatico del device-change durante la cattura audio di sistema, con banner "Dispositivo audio cambiato" e pulsante "Ripristina" per riavviare la condivisione (richiede un click perché getDisplayMedia va riattivato da un gesto utente)
- addAppAudio ora accetta un parametro `force` per bypassare il vecchio stato "attivo" quando si sta effettivamente ripristinando una cattura interrotta
- Fix: notifiche riunioni duplicate — meetingStableId ora arrotonda l'orario al minuto, evitando doppie generazioni del riassunto AI per lo stesso meeting
- Rimossi i bottoni "Snooze 2m"/"5m" dalle notifiche riunioni (non più utili con la deduplica)
- Nuovo alert "riunione terminata da oltre 5 minuti ma registrazione ancora attiva", con suono distinto e card arancione dedicata in campanella

---

## [1.159] — 2026-07-31

- Creazione automatica di un evento Calendar per ogni sessione registrata ad-hoc (non avviata da un evento esistente)
- CalendarEventRecord.source: aggiunto valore 'app' per gli eventi auto-generati dall'app
- Orario di fine evento auto-generato aggiornato con la durata reale a fine registrazione
- Fix: rinominare la registrazione ora aggiorna anche il subject dell'evento calendario collegato (prima restava fisso al nome generato all'avvio)
- Eliminando una sessione, l'evento calendario auto-creato ('app') viene eliminato con essa; se collegata a un evento esterno (Outlook/ICS) viene solo scollegata, l'evento resta
- Icona audio di sistema in registrazione: diventa un monitor mentre è attivo, click chiede conferma prima di interrompere lo share (il microfono continua a registrare)
- Aggiunto `stopAppAudio` in `useAudioRecorder` per fermare solo il track di sistema senza toccare la registrazione microfono
- Log diagnostici SYSTEM_AUDIO: warning se getDisplayMedia non restituisce un track audio, info con settings/label quando presente
- Settings > Logs: chip di filtro rapido (SYSTEM_AUDIO/RECORDING/PIPELINE), export ora scarica i soli log filtrati con info device/OS, buffer log aumentato da 500 a 3000 voci

---

## [1.158] — 2026-07-31

- TranscriptionView: editor trascrizione inline al posto del modal "Edit Content" separato
- Toolbar formattazione, "Save Transcription as TXT" e toggle Edit/Save su un'unica riga sticky sopra l'area editabile
- Bottone toggle: "Edit Mode" per abilitare la modifica, diventa "Save Changes" mentre si è in editing
- Rimossa la sezione "Reprocess Selected Text" (istruzione + chiamata LLM) dal tab Transcript
- Transcribe, Upload Text Document, toolbar formattazione, Save Transcription e Edit Mode/Save uniti su un'unica riga
- Toolbar formattazione spostata a destra, visibile solo in Edit Mode
- RichTextEditorModal invariato, resta usato solo da LlmProcessor per "Edit Result"

---

## [1.157] — 2026-07-19

- setup_and_run.ps1: collegamento desktop riscritto con `WScript.Shell` per agganciare `public\favicon.ico` come icona
- setup_and_run.ps1: avvio verbose con progress bar e output Vite in tempo reale (`Wait-AppReadyVerbose`)
- setup_and_run.sh: icona collegamento desktop da `public/favicon-64.png`; su macOS via osascript, su Linux via percorso assoluto in `Icon=`
- setup_and_run.sh: avvio verbose con progress bar ASCII e output Vite in tempo reale (`wait_app_ready_verbose`)

---

## [1.156] — 2026-07-18

- Calendar Bridge v3.1: toggle popup "Debug RAW Calendar" per mostrare/nascondere bottone ⬇ RAW in Outlook/Teams
- Estensione v3.1: versione bumped in manifest e popup header
- Debug button nascosto di default; visibile solo quando toggle attivo (persiste in `chrome.storage.local`)

---

## [1.155] — 2026-07-18

- Fix attendees mancanti in eventi calendario: `mapOwa` e `mapRest` ora leggono `ev.Attendees` (PascalCase, Outlook REST v2.0) oltre a `RequiredAttendees`/`OptionalAttendees`; supporto struttura `EmailAddress` accanto a `Mailbox`
- Debug: bottone "⬇ RAW Calendar" ora include anche output mappato post-`mapRest` per diagnosticare attendees
- Fix merge background.js: preserva attendees da evento cached quando nuovo evento li ha vuoti
- Fix isTeams/joinUrl in mapRest: ora legge `OnlineMeeting.JoinUrl` (PascalCase Outlook REST v2)

---

## [1.154] — 2026-07-18

- Fix anteprima registrazione nel dettaglio evento calendario: `transcriptPreview` strippava HTML grezzo — ora mostra testo plain

---

## [1.153] — 2026-07-18

- Fix eventi calendario duplicati: chiave dedup normalizza `start` a epoch ms e trim subject — elimina duplicati da fonti con formato timezone diverso (Windows extension vs Outlook Live)
- Fix dedup: record con `linkedSessionId` non viene più sovrascritto da versione più recente senza link

---

## [1.152] — 2026-07-18

- Fix modal "Delete Session" nascosto dietro LoadSessionModal: `ConfirmModal` accetta `zIndex`, usato `z-[70]` in `LoadSessionModal`

---

## [1.151] — 2026-07-18

- Rimosso sistema chiave API da variabile d'ambiente (.env): ora solo chiave cifrata in IndexedDB
- Settings: eliminata sezione "Chiave di sistema", radio buttons sorgente e preview chiave env
- geminiService: rimosso fallback `process.env.API_KEY`; errore esplicito se chiave DB assente

---

## [1.150] — 2026-07-18

- Chat: copia messaggio preserva formattazione rich text (grassetto, liste) quando incollato in Outlook/Word
- Fix crash LLM su sessione ripristinata: `audioRecordingStartTime` da IndexedDB è stringa ISO, wrappato con `new Date()` prima di chiamare `.toLocaleString`/`.toLocaleDateString`

---

## [1.149] — 2026-07-18

- Layout: Recording Studio sopra, Tips & Features sotto nella colonna sinistra
- Layout: Tips & Features nascosto sotto 1100px di larghezza
- Topbar: testo stato a sinistra, campanella notifiche a destra

---

## [1.148] — 2026-07-18

- Re-trascrizione chunk: se chunk già trascritto, tasto T mostra modal con scelta Sostituisci (replace in-place) / Aggiungi in coda / Annulla — `handleTranscribeSingleChunk` accetta `mode: 'replace' | 'append'`
- Fix Sostituisci: replace usa split su `<hr>` invece di regex — più robusto su testo con caratteri speciali o `$` nel contenuto
- Sessions: tasto "Export All" esporta tutte le sessioni in un ZIP (`backup_all_sessions_DDMMYYYY.zip`)
- Sessions: import accetta sia singola sessione `.json` che backup completo `.zip`

---

## [1.147] — 2026-07-18

- Fix chunk mancanti nel tab Transcript: `getAudioBlobDuration` aggiunto timeout 3s — i chunk live WebM di `MediaRecorder` non emettono `loadedmetadata`, la promise rimaneva appesa e `addChunkToQueue` non aggiungeva il chunk alla lista visuale

---

## [1.146] — 2026-07-18

- Fix bubblenote diversa tra apertura da Calendario e da notifica riunione: estratto `buildNoteHtml`/`extractTeamsUrl` in `utils/calendarNoteUtils.ts`, usato ora da `CalEventDetailPanel.tsx`, `NeoCalendarDayView.tsx` e `useMeetingFlow.ts`
- `useMeetingFlow.ts`: il click su notifica cerca l'appuntamento reale via `meetingStableId` e genera la nota con gli invitati veri invece dell'HTML ad-hoc senza attendees
- Fix race condition: in una nuova tab (aperta da notifica) `calAppointments` è vuoto al mount, il match falliva sempre; ora il lookup primario usa `db.getAllCalendarEvents()` (IndexedDB locale, disponibile subito) con match tollerante su subject normalizzato + start, `calAppointments` resta solo come fallback
- `handleOutlookImport` accetta ora un `eventId` esplicito per il collegamento sessione↔evento, invece del solo match per subject

---

## [1.145] — 2026-07-18

- Fix eventi duplicati nel calendario: `vite.config.ts` usa `$a.EntryID` (ID nativo Outlook) invece del loop counter `$idx` come ID evento — stabile tra sync
- Fix eventi duplicati: `extension-v3/content-outlook.js` — fallback ID da `Math.random()` a `subject|start` deterministico in `mapOwa` e `mapRest`
- Fix eventi duplicati: `utils/db.ts` — `getAllCalendarEvents` deduplicazione in-memory per `subject|start` cross-source; preserva il record con `linkedSessionId`
- Fix eventi duplicati: `icsService.ts` — fallback ID da `crypto.randomUUID()` a `subject|start` deterministico

---

## [1.144] — 2026-07-04

- Settings → Aggiornamento App: 7 click sul label versione attiva modalità NIGHTLY (branch `test`); badge arancione `NIGHTLY · test` visibile quando attiva; un altro ciclo di 7 click la disattiva
- Aggiornamento App: check versione e apply ora accettano branch configurabile (`&branch=` su GET, `{branch}` nel body POST) — in nightly mode punta al branch `test` invece di `main`
- Fix TS: aggiunto tipo `TeamsMeetingState` in `types.ts` (usato da `useTeamsMeeting` ma non esportato)
- Fix TS test: `migrateSettings.test.ts` — aggiornato mock `customPrompt` con campi `text`/`defaultText`; non-null assertion su `firstDefault`
- Fix TS test: `SessionContext.test.tsx` — optional chaining su array access a indice fisso

- Chatbot archivio: nuovo tool `search_calendar` — cerca nel calendario Outlook per testo/data anche senza sessioni collegate
- Chatbot archivio: il LLM prova `search_calendar` se la ricerca sessioni non trova risultati
- `MAX_SESSIONS`: aumentato da 15 a 50; audio conservato solo per sessioni degli ultimi 10 giorni (logica già attiva tramite `deleteAudioOlderThan`)
- Settings → Transcription & Notes: nuova sezione "Smart Pipeline" con checkbox per Transcription (sempre attiva), AI Analysis, Download session ZIP — default off per AI Analysis e Download
- `TranscriptionSettings`: nuovi campi `enableAutoAIAnalysis` e `enableAutoDownload`
- `usePipelineEffects`: gate ANALYZING e DOWNLOADING sui rispettivi flag; se disabilitati, pipeline salta a COMPLETED

- Calendar Bridge popup: rinomina "App AI" → "App Audio AI"; label Outlook sempre fissa (non più "Outlook Live"/"Outlook Cloud")
- Calendar Bridge popup: bottone refresh `↻` accanto a Outlook e App Audio AI nella sezione Connessione
- Calendar Bridge background: log tentativi connessione (`OUTLOOK_SEARCH`, `OUTLOOK_FOUND`, `OUTLOOK_NOT_FOUND`, `APP_SEARCH`, `APP_FOUND`, `APP_NOT_FOUND`, `PING_APP`)
- Calendar Bridge debug log: nuova sezione `[TENTATIVI CONNESSIONE]` filtrata dal log background
- Calendar Bridge: nuovo messaggio `V2_PING_APP` — rileva tab app e aggiorna `appSeenAt`
- Calendar Bridge: `pushOutlookStateToApp` aggiorna `appSeenAt` quando trova tab app; dispatcha anche `cal-bridge-v2-ext-ts` StorageEvent
- Calendar Bridge: alarm handler chiama `pushOutlookStateToApp('ok')` ad ogni ciclo anche con 0 eventi, per mantenere `appSeenAt` aggiornato
- `useCalendarSync`: fix `calOutlookState` setter mai usato (era sempre `'unknown'`)
- `useCalendarSync`: listener `StorageEvent` su `cal-bridge-v2-ext-ts` e `cal-bridge-v2-outlook-state`; polling ogni 15s; gestione dati `cal-bridge-v2` da localStorage → aggiorna `calExtensionConnected` e `calOutlookState` in tempo reale

---

## [1.143] — 2026-07-03

- Fix spazio nel Note Editor: `NoteEditor` chiamava `setContent` ad ogni tasto perdendo gli spazi; sync contenuto esterno spostato in `useNoteEditor` dove `lastOwnHtmlRef` è corretto

---

## [1.142] — 2026-07-03

- Rimozione artefatti dev da git: `.playwright-mcp/`, `docs/superpowers/`, `docs/DB_SCHEMA.md`, `test-outlook-api/`; aggiunti a `.gitignore`
- Rimossi `useCalBridgeV2.ts`, `LiteHome.tsx`, `calendar-bridge-v2.zip`, `build-extension-v2.sh`: extension v2 non più supportata
- `useCalendarSync`: rimosso bridge localStorage v2; `OutlookState` inline; sync BroadcastChannel v3 invariato
- Fix caricamento sessione: chunk già trascritti mostrano badge corretto (N/N), filename verde barrato e bottone T verde

---

## [1.141] — 2026-07-02

- Fix caricamento sessione: chunk già trascritti mostrano badge corretto (N/N), filename verde barrato e bottone T verde

---

## [1.140] — 2026-07-01

- `vitest` aggiornato da ^2.1.9 a ^4.1.9: risolte 5 vulnerabilità npm (1 critical, 1 high, 3 moderate) in vitest/vite/esbuild/vite-node/@vitest/mocker


## [1.139] — 2026-07-01

- Notifiche meeting unificate: eliminato il toast floating separato; la campanella si auto-apre (30s timeout) quando scatta una notifica, con badge e icona animati
- `MeetingNotificationBell`: accetta `activeMeetingIds`, `forceOpen`, `onSnooze`, `onActiveItemDismiss`; pannello si chiude automaticamente dopo 30s senza interazione
- `MeetingNotificationCard`: nuova prop `isActive` — badge "Live", header "In Xm · HH:MM", bordo e glow azzurro, pulsazione accent bar
- `useMeetingFlow`: sostituito `meetingToasts[]` con `activeMeetingIds: Set<string>` + `bellForceOpen`; snooze riattiva lo stesso record senza creare copie; test notification salva su IndexedDB
- `MeetingNotificationToast.tsx`: eliminato
- Fix: `LlmProcessor` non passava `usageMetadata` a `onProcessingComplete` — le chiamate Write Minutes/Summary/ecc. non apparivano nell'LLM Call History; ora tracciati correttamente


## [1.138] — 2026-07-01

- Settings → Integrations: bottone "Reset Calendar" elimina tutti gli eventi calendario senza sessione collegata (utile per ripulire duplicati prima di risincronizzare)


## [1.137] — 2026-07-01

- `extension-v3/content-outlook.js`: fix timezone — Outlook REST restituisce datetime in UTC senza suffisso `Z`; `mapRest` aggiunge `Z` quando `TimeZone === "UTC"` per evitare che JS interpreti come ora locale

---

## [1.136] — 2026-07-01

- `extension-v3/content-outlook.js`: fix sync `outlook.cloud.microsoft` — `maybeDirect` non resetta il timer ad ogni fetch (era la causa per cui `doDirect` non scattava mai); per `cloud.microsoft` non richiede più `capturedServiceUrl` (basta `capturedAuth`); `doDirect` usa REST API `/api/v2.0/me/CalendarView` con Bearer (niente canary); range esteso da -24h a -7gg (il vecchio range escludeva eventi recenti); `tryExtract` aggiunge mapping unificato PascalCase/camelCase per risposte Outlook REST v2.0; cattura `X-OWA-CANARY` da response headers; log diagnostici migliorati in `maybeDirect` e `doDirect`
- `test-outlook-api/test_api.py`: script Python/Playwright per testare chiamate Outlook API intercettando Bearer token dal browser — identifica endpoint validi e struttura risposta reale

---

## [1.135] — 2026-07-01

- `useFocusTrap`: `onEscape` letto via `useRef` — effect dipende solo da `[active]`; elimina focus-steal ad ogni re-render del parent causato da arrow function inline in `AppModals`
- `SettingsPanel`: `useEffect` snapshot settings solo all'apertura del modal (`[isOpen]` senza `settings`) — le modifiche dell'utente non vengono più sovrascritte da aggiornamenti del parent
- `StatisticsModal`: `MODEL_PRICING` riscritto come array con fuzzy matching (`includes`) — copre tutti i modelli attuali (gemini-2.5-flash-lite/flash/pro, gemini-3.x, gemini-2.0/1.5); prima il costo era sempre $0.00 per modelli non in mappa
- Rimossa cartella `extension-v2/` — unica versione mantenuta è `extension-v3`


## [1.134] — 2026-07-01

- `extension-v3/content-outlook.js`: fix sync `outlook.cloud.microsoft` — `captureCtx` cattura `Authorization: Bearer JWT` (non solo MSAuth1.0); cattura `x-anchormailbox` e `x-tenantid`; `maybeDirect` richiede `capturedAuth` per cloud.microsoft; `serviceUrl` ignora `/published/`; fallback esplicito a `/owa/service.svc` in DO_SYNC
- `public/calendar-bridge-v3.zip`: pacchetto scaricabile aggiornato alla v3
- `Calendar2IntegrationTab.tsx`: download aggiornato a `calendar-bridge-v3.zip`; step 6 guida aggiornato a `outlook.cloud.microsoft`
- `NewHome.tsx`: rimosso `NeoCalendarDayView` (old calendar modal) e bottone "Old Calendar" — unico entry point è `NewCalendarView`; `MeetingNotificationBell.onOpenCalendar` e `handleToastOpen` aprono `NewCalendarView`
- `UIStateContext.tsx`: rimossi `isCalendarOpen` / `setIsCalendarOpen`
- `useCalendarSync.ts`: rimosso parametro `isCalendarOpen` e relativo effect di refresh
- `useMeetingFlow.ts`: sostituito `setIsCalendarOpen` con `setIsNewCalendarOpen`


## [1.133] — 2026-07-01

- `appConfig.ts`: costanti canoniche `CAL_SYNC_PAST_HOURS=24`, `CAL_SYNC_FUTURE_DAYS=7`, `CAL_AUDIO_RETENTION_DAYS=10` — unica source of truth per tutte le sorgenti di sync
- `vite.config.ts` PowerShell: finestra sync estesa da solo-oggi a -24h / +7gg
- `useCalendarSync.ts`: filtro ICS e upsert IndexedDB allineati a -24h / +7gg via costanti
- `utils/db.ts`: `deleteStaleCalendarEvents` e `deleteAudioOlderThan` usano costanti da `appConfig.ts`
- `StorageTab.tsx`: `AUDIO_RETENTION_DAYS` importato da `appConfig.ts` (non più hardcoded)
- `extension-v2/content-outlook.js` e `background.js`: finestra allineata a -24h / +7gg con commento canonico
- `OutlookCalendarModal`: bottone "i" info — mostra finestra sync, retention audio/note, regola sessioni collegate
- `NewCalendarView`: bottone "i" info nel toolbar in-line al sync button (stesse informazioni)


## [1.132] — 2026-06-29

- `defaultSettings`: `chunkRecordingIntervalSeconds` 900 → 300 (5 min)
- `NoteTimeline`: effetto "Pulse Trail" — particella verde (#6ee7b7) percorre ogni connettore, ring verde (#34d399) si espande dal nodo all'arrivo (Firefly + Cascade, RAF loop imperativo)

---

## [1.131] — 2026-06-29

- `BubbleNotes`/`NoteTimeline`/`NoteTimelineItem`: bubble audio creata al momento dell'avvio registrazione (stato "live" rosso pulsante), aggiornata con nome chunk a completamento, aggiornata con excerpt trascrizione dopo STT
- `useTranscriptionLogic`: aggiunto callback `onChunkTranscribed(filename, transcript)` chiamato dopo ogni chunk trascritto con successo
- `NoteTimelineItem`: 3 stati visivi audio — live (rosso animato), in trascrizione (blu), trascritto (teal + checkmark); pulsante play/stop inline
- `NewHome`: `handlePlayAudioBubble` collega play delle bubble al meccanismo `setPlaybackFile` già esistente nel pannello trascrizione
- `BubbleNotes`: props `onPlayAudio` e `currentlyPlayingAudioFilename` threaded fino a `NoteTimelineItem`

---

## [1.130] — 2026-06-29

- `BubbleNotes`: download note esporta HTML stilizzato con timeline verticale numerata, sfondo scuro, immagini inline; nome file `{titolo_sessione}_note.html`
- `useVideoRecorder`: acquisisce mic + audio sistema via AudioContext mix; chunk nominati `{sessione}_video{N}.webm`; aggiunge bubble note per ogni chunk salvato
- `BubbleNotes`: passa sessionTitle/elapsedTime/onChunkSaved a useVideoRecorder; bubble note automatica con nome video a ogni chunk

---

## [1.129] — 2026-06-29

- `NoteEditor`: area testo +50% altezza (min 108px / max 270px), sfondo leggermente distinto
- `NoteStaticToolbar`: icone 2× (size 22), padding aumentato
- `NoteTimeline`: layout 4 nodi per riga boustrophedon, sfere 120px, S-curve SVG tratteggiata, z-index dal wrapper per popup sempre in primo piano, props select passati
- `NoteTimelineItem`: sfera 120px con preview contenuto, popup hover z-50; icona dinamica (Camera/FileText/FileImage/File); overlay checkmark in modalità selezione
- `BubbleNotes`: passa isSelectMode/selectedNoteIds/onToggleSelectNote a NoteTimeline
- `NeoAudioGuideModal`: redesign completo — layout compatto, 3 step icon-led, nessun banner warning, nessun toggle mockup; footer 2 pulsanti allineati ("Solo mic" + "Condividi schermo")
- Bubble Notes redesign: timeline verticale, editor Tiptap v3, toolbar floating + statica, Lucide icons
- `useVideoRecorder`: registrazione schermo progressiva VP9 WebM su disco, chunk ogni 60s, zero IndexedDB
- `NoteActionsHeader`: icone Lucide, badge REC pulsante rosso con contatore chunk
- `BubbleNotes`: `NoteTimeline` + `NoteEditor` sostituiscono griglia `NoteBubble` e `NoteEditorToolbar`
- `displayStream` esposto via `AudioRecorderRef.getDisplayStream()` e passato a `BubbleNotes`
- Rimossi `NoteBubble.tsx` e `NoteEditorToolbar.tsx` (componenti legacy)
- Screenshot type tagging: auto-screenshot → `type: 'auto-screenshot'`, manuale → `type: 'screenshot'`

---

## [1.128] — 2026-06-29

- Fix notifiche meeting: `useCalendarSync` ora popola `calAppointments` anche da eventi extension v2; prima `useMeetingNotifications` riceveva array vuoto
- `useHeadphoneDetection`: nuovo hook — rileva cuffie cablate e Bluetooth via `enumerateDevices()` + listener `devicechange`
- `AudioSettings`: aggiunto campo `autoDetectHeadphones` (default `true`); toggle in Settings → Audio
- `NeoRecordingPanel`: pulsante "Mic only" e "+ System audio" fusi in un singolo "Record" smart — cuffie rilevate → guide modal System Audio, altrimenti mic only diretto
- `NeoRecordingPanel`: icona mic sempre verde (sinistra), icona cuffie a destra — verde se rilevate, grigio con diagonale rossa se assenti
- `NeoRecordingPanel`: rimosso banner testuale headphone detection e pulsante separato "+ System audio"

---

## [1.127] — 2026-06-29

- Rinominato "NewCalendar" → "Calendar" nella topbar e nel titolo del modal; "Calendar" (vecchio) → "Old Calendar"
- Rimosso pulsante "Calendar" (deprecated) dalla topbar; accesso a Old Calendar spostato nell'header del modal Calendar
- `NeoTopbar`: rimosso `CalendarDeprecatedButton`, prop `onOpenCalendar` e `calendarSyncing`; rimossi import `useState`/`useRef`/`useEffect` non più usati

---

## [1.126] — 2026-06-29

- Eliminata cartella `/extension/` (sorgente extension v1) e `scripts/build-extension.sh` (build v1)
- NewCalendar: due pill distinte — "Plugin attivo/offline" (viola/rosso) e "Outlook Live/offline/fetching/inattivo" (verde/rosso/giallo/grigio)
- Extension v2 `background.js`: scrive `cal-bridge-v2-outlook-state` e `cal-bridge-v2-ext-ts` in localStorage su ogni cambio di stato Outlook (ok/error/idle/fetching)
- `useCalBridgeV2`: legge `extensionOnline` (da `cal-bridge-v2-ext-ts` < 5min) e `outlookState` separati
- `useCalendarSync`: espone `calOutlookState` derivato dall'estensione; `calExtensionConnected` ora riflette solo presenza heartbeat reale
- NewCalendar: sync extension ora attende risposta reale (max 6s); timeout → errore; estensione offline → blocco immediato senza falso "Aggiornato!"
- NewCalendar: bottone sync mostra "Ultimo sync Xm/h/g fa" nello stato idle; "Offline" quando estensione disconnessa
- NewCalendar: rimossa sezione "Il mio calendario" dalla sidebar
- NewCalendar: `lastSyncAt` persistito da localStorage e aggiornato ad ogni sync riuscita (tutte le sorgenti)
- NewCalendar: keyword search estesa a tutti i campi evento (location, organizer, body, attendees) con normalizzazione NFD (diacritici insensibili)
- NewCalendar: pill "Riunioni trovate" mostrate sotto la barra di ricerca keyword — click naviga al giorno/evento; solo sorgenti extension supportano `calOutlookState`
- Fix: `apiKey` passato a `NewCalendarView` usa fallback `process.env.API_KEY` (env var) quando nessuna chiave custom è configurata
- Fix: `CalEventDetailPanel` — spostato early return `if (!event) return null` dopo tutti gli hook (`useId`, `useFocusTrap`) per rispettare rules of hooks; click su risultati ricerca calendar non causava più errore "Rendered more hooks"
- Rimosso "Cerca con AI" (semantic search) dal calendario: pulsante, `AiResultsPanel`, `useSemanticSearch`, prop `apiKey`/`llmModel`/`onAiSearchRequest` da `NewCalendarViewProps`; pill keyword e risultati riunioni sempre visibili durante ricerca

---

## [1.125] — 2026-06-28

- B1 Phase 1: `contexts/SettingsContext.tsx` — `useReducer` per `appSettings + hasCustomApiKey + isReady`; init asincrono (localStorage migrate + IndexedDB decrypt), sync tema, `saveCustomApiKey`/`deleteCustomApiKey`/`persistSettings` come callback stabili; `<SettingsProvider>` in `index.tsx`; `NewHome` usa `useSettings()` (rimossi `APP_SETTINGS_KEY`, init effect settings, theme effect, `handleSaveCustomApiKey`, `handleDeleteCustomApiKey`)
- B1 Phase 2: `contexts/UIStateContext.tsx` — 14 pezzi di stato UI estratti da `NewHome` (modal flags, `isBusy`, `appUserMessage`, `activeRightTab`, `leftWidthPct`, calendar flags); stessi nomi esposti via `useUIState()` → zero call-site changes in `NewHome`; `<UIStateProvider>` in `index.tsx`
- B1 Phase 3: `contexts/SessionContext.tsx` — 28 pezzi di stato sessione estratti da `NewHome` (audio, trascrizione, LLM, pipeline FSM, bubble notes, recording state, saved sessions); azioni composte `resetSession`, `fetchSessions`, `addLlmUsageStat`; `resetAllDataStates` in `NewHome` semplificato a 4 righe; `<SessionProvider>` in `index.tsx`
- B9 `hooks/usePipelineEffects.ts` — estratti da `NewHome` tutti i 10 `useEffect` del FSM pipeline (DB sync batched, transizioni IDLE/RECORDING/TRANSCRIBING/ANALYZING/DOWNLOADING/COMPLETED, ZIP worker, init crashed sessions, source text sync); `NewHome` 1270→1117 righe
- B2 espanso: `migrateSettings` esportata e testata (9 casi: defaults, preserva valori esistenti, language fallback, diarization fallback, systemPrompts merge/dedup, immutabilità input); `SessionContext` testata (6 casi: resetSession con/senza preserveBubbleNotes, addLlmUsageStat accumulo, fetchSessions, stato iniziale); `vitest.config.ts` ora include `.test.tsx`

---

## [1.124] — 2026-06-28

- Accessibilità modali: `common/Modal` ora con `role="dialog"`, `aria-modal`, `aria-labelledby` (titolo), focus trap e chiusura con Esc → copre tutti i modali condivisi (`ConfirmModal` incluso)
- Hook `useFocusTrap` (ciclo Tab/Shift+Tab, focus iniziale, Esc, ripristino focus all'unmount) + test
- Timer registrazione: `role="timer"` + `aria-live="polite"` per screen reader (`NeoRecordingPanel`)
- Rimosso `console.log` di debug in `common/Modal`
- Accessibilità modali custom (`OutlookCalendarModal`, `FullscreenNotesViewer`, `CalEventDetailPanel`): `role="dialog"`, `aria-modal`, `aria-labelledby`, focus trap + Esc; ARIA additivo su `NeoAudioGuideModal`
- Sweep `aria-label` su 8 bottoni icon-only senza nome accessibile (`CorrectionChat`, `PipRecordingWidget`, `NewCalendarView`, `NeoCalendarDayView`)
- Quick win: `appStatistics` usa `TextEncoder().encode().length` invece di `new Blob([text]).size` (no alloc) — `NewHome`
- Quick win: `key` lista coda da `name-index` a `name+size` — `TranscriptionView`
- Quick win: `.catch` su invio audio realtime fire-and-forget — `useLiveTranscriptionLogic`
- `types/errors.ts`: `AppError` discriminated union (kind: network/quota/timeout/abort/permission/unknown) + `classifyError(e)` + `classifyServiceErrorString`
- `hooks/useErrorHandler.ts`: `handleAsync` wrapper con state `{error, retry, dismiss}` per errori async tipizzati
- `useTranscriptionLogic`: catch nei 4 hotspot usano `classifyError` → errore tipizzato loggato + abort ignorato silenziosamente
- `transcriptionService`: re-throw AbortError (ora `classifyError` lo vede correttamente); `console.*` → `loggingService`
- B9 split `NewHome.tsx` 1863→1411 righe: estratti `hooks/useCalendarSync.ts` (sincronizzazione calendario, BroadcastChannel, ICS, throttle cross-tab) e `hooks/useMeetingFlow.ts` (toast notifiche meeting, auto-start countdown)

---

## [1.123] — 2026-06-28

- Infrastruttura test: Vitest + happy-dom (`vitest.config.ts`, script `test`/`test:watch`)
- Test `geminiService`: rate limiter (attesa a finestra piena, no attesa sotto soglia), circuit breaker (trip dopo 3 errori, reset dopo successo), guardie config
- Isolamento stato modulo nei test via `vi.resetModules()` + import dinamico; `loggingService` mockato
- Test `useTranscriptionLogic` (React Testing Library + `renderHook`): coda (enqueue/dedup/reorder/remove/rename), flusso trascrizione (scrittura testo, usage stat, mark transcribed), errore `Error:` → `transcriptionError`, escape filename nell'header (XSS), `stopTranscription` (abort + notifica)
- TS strict: abilitati `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`
- Rimossi 5 `as any` (tipizzazione `webkitAudioContext`, `navigator.connection`, `inputTranscription.isFinal`, import JSON sessione)
- Rimosso dead code (import/var/param morti) in ~18 file; `useEffect` con `return undefined` esplicito sui path mancanti

---

## [1.122] — 2026-06-28

- Docs: `ARCHITECTURE.md` (entry point, pipeline, layer, affidabilità API) e `docs/DB_SCHEMA.md` (schema IndexedDB)
- Docs: JSDoc su `geminiService`, `transcriptionService`, `loggingService`, `useAudioRecorder`, `useTranscriptionLogic`
- Fix `CLAUDE.md` obsoleto: god-component `NewHome.tsx` (non `App.tsx`), `MAX_SESSIONS` 15 (non 5)
- `useAudioRecorder`: cleanup su unmount (mic stream, interval chunk, live session) per evitare leak se il component smonta durante la registrazione

---

## [1.121] — 2026-06-28

- Perf re-render: `React.memo` su `NeoRecordingPanel`, `BubbleNotes`, `TranscriptionView`, `LlmProcessor`
- `NewHome`: handler inline (stop playback, toggle auto-save/auto-pipeline, reset, screenshot, diarization) estratti in `useCallback`; `customInstructions`/`systemPrompts` in `useMemo`
- `useTranscriptionLogic`: handler resi `useCallback`-stabili via `latestRef` (identità stabile per le memo, no stale closure)
- `geminiService`: rate limiter pulisce i timestamp scaduti con 1 `splice` invece di `shift` ripetuti

---

## [1.120] — 2026-06-28

- Sanitizzazione XSS via DOMPurify su output LLM/trascrizioni renderizzati con `dangerouslySetInnerHTML` (`TranscriptionView`, `LlmProcessor`, `MeetingChatPanel`, `BubbleNoteViewerModal`)
- Sanitizzazione `htmlContent` e escape metadati (titolo, nome file) nell'export HTML (`fileUtils`)
- Escape `file.name` negli header di trascrizione (`useTranscriptionLogic`)
- Helper `utils/sanitize.ts` (`sanitizeHtml`, `escapeHtml`)
- Fix vulnerabilità dipendenze: `vite` 6.4.2→6.4.3, `protobufjs` 7.6.1→7.6.4 (`npm audit fix`)
- Error handling IndexedDB: helper `dbOp` avvolge ogni op di `utils/db.ts` in try/catch, logga `DB_ERROR` via `loggingService` e propaga l'errore alla UI (no fallimenti silenziosi su quota exceeded / DB corrotto)
- `NewHome`: `saveSession` di avvio registrazione protetto — su errore DB annulla la sessione e mostra messaggio utente invece di avviare una registrazione fantasma

---

## [1.119] — 2026-06-24

- Rimosso `TranscriptionQuality` enum e campo `quality` da `TranscriptionSettings` — era solo variazione di prompt, nessun effetto reale su velocità o modello
- `transcriptionService`: prompt accuratezza massima sempre fisso (era condizionale su LEVEL_5)
- `SettingsPanel`, `TranscriptionTab`: rimosso selector "Quality Level"
- `README.md`: redesign visivo — hero section con badge shields.io, emoji per sezioni, tabelle stack con badge, sezioni collassabili (Project Structure, Changelog, Technical Notes), footer

---

## [1.118] — 2026-06-24

- Settings > General: card "Aggiornamento App" con verifica versione remota via `raw.githubusercontent.com` e apply via `git fetch + reset --hard`
- Tasto "Forza aggiornamento" sempre visibile dopo verifica, anche se già aggiornato
- URL repository configurabile (default `https://github.com/carmelobattiato/audio-ai-assistant`), gestione raw URL automatica lato server
- `AppearanceSettings`: aggiunto campo `githubRepoUrl`
- `NewHome`: migrazione `appearance` aggiunta al merge dei defaults (fix campi nuovi non applicati da localStorage)
- `vite.config.ts`: `updatePlugin` — endpoint `GET /api/update/check` e `POST /api/update/apply` con NDJSON streaming
- `github.sh --pull-force`: mostra repo, branch e ultimi 5 commit remoti prima di chiedere conferma

---

## [1.117] — 2026-06-24



- `Calendar2IntegrationTab`: rimosso pulsante download v1, rimane solo v2.11
- `Calendar2IntegrationTab`: label bottone aggiornata a `v2.11 · Scarica .zip`, tooltip allineato
- `Calendar2IntegrationTab`: guida installazione aggiornata — riferimento a `calendar-bridge-v2.zip` (era `calendar-extension.zip`)
- Rimosso `public/calendar-extension.zip` (plugin v1 deprecato)



- Extension v2.11: bump versione in manifest, popup, content-outlook.js
- Extension v2.11: zip `public/calendar-bridge-v2.zip` ricostruito con file v2.11

- Extension v2.10: fix HTTP 400 su direct call — `x-owa-canary` CSRF token ora letto dal cookie e incluso nel POST `GetCalendarView`
- Extension v2.10: `captureCtx` cattura `x-owa-canary` dalle request intercettate; fallback `document.cookie` (MAIN world, stessa origine)
- Extension v2.10: consumer `outlook.live.com` invia MSAuth1.0 — auth header ora incluso nel direct call anche per consumer
- Extension v2.10: rimosso branch GET_IDLE per 400/401 — tutti gli errori HTTP ora loggati come GET_ERROR con dettaglio canary/auth
- Extension v2.9: fix root cause 0 eventi — consumer (outlook.live.com) ora usa direct call POST `/owa/0/service.svc` con cookie auth invece di aspettare GetCalendarView passivo (Apollo SSR lo elimina)
- Extension v2.9: `maybeDirect()` non salta più consumer — trigger su `capturedServiceUrl` (non su `capturedAuth` assente nel consumer)
- Extension v2.9: `DO_SYNC` per consumer imposta `capturedServiceUrl=/owa/0/service.svc` e chiama `maybeDirect()` invece di inviare `GET_IDLE`
- Extension v2.9: fetch override chiama `maybeDirect()` al primo service.svc catturato

- Extension v2.8: `reloadOutlookTab` apre `outlook.live.com/calendar` se nessuna tab trovata invece di fallire silenziosamente
- Extension v2.8: Sincronizza attende 8s (era 4s) per dare tempo a Outlook di caricare e fare GetCalendarView
- Extension v2.8: `V2_RELOAD_OUTLOOK` risponde con `{ found }` — popup mostra "Apertura Outlook…" vs "Attendo eventi…"
- Extension v2.8: log circolare 30 voci in background (`v2_log`) — traccia ogni EVENTS_RECEIVED, PUSH_OK/FAIL, ALARM, GET_ERROR, GET_IDLE, RELOAD_OUTLOOK, SYNC_NOW
- Extension v2.8: debug log include sezione `[ATTIVITÀ BACKGROUND]` con timestamp ISO e dettaglio per ogni evento
- Extension v2.8: fix versione hardcoded nel debug log (era v2.7)

- Fix NewCalendar: sync filter usa `end >= now` — eventi in corso non spariscono al loro orario di inizio
- Fix `deleteStaleCalendarEvents`: retention corretta — 24h da `end` (no sessione), 10gg se sessione orfana; confronto ms elimina bug UTC/local
- Fix `deleteStaleCalendarEvents`: eventi collegati a sessione ancora esistente non vengono mai eliminati automaticamente

---

## [1.116] — 2026-06-21




- Extension v2.4: tasto `i` accanto a GET Outlook e POST App — pannello dettaglio con stato, timestamp, messaggio errore, URL, timeout
- Extension v2.4: `content-outlook.js` passa `reason` nell'errore (`HTTP 400`, `Failed to fetch`, ecc.) via `__CAL_V2_GET_ERROR__`
- Extension v2.4: `background.js` salva `v2_getError` in storage; azzerato al successo
---

## [1.115] — 2026-06-21

- Extension Calendar Bridge v2.4: popup redesign con sezione Operazioni — dot GET/POST colorati (arancio=in corso, verde=ok, rosso=errore)
- Extension v2.4: `background.js` state machine GET (`v2_getState`) e POST (`v2_postState`) con timestamp
- Extension v2.4: `V2_SYNC_NOW` imposta `getState=fetching` prima di iniettare; `CAL_V2_EVENTS` imposta `getState=ok`
- Extension v2.4: `pushToApp` imposta `postState=sending` prima di `scripting.executeScript`, poi `ok`/`error` sul risultato
- Extension v2.4: `content-outlook.js` invia `__CAL_V2_GET_ERROR__` su fallimento HTTP o catch del direct call
- Extension v2.4: `content-bridge.js` rilancia `CAL_V2_GET_ERROR` a background.js
- Extension v2.4: lista eventi scrollabile (max 140px) con subject, day, time range, badge Teams
- Extension v2.4: tasto `{ }` mostra/nasconde textarea JSON con array eventi raw
- Extension v2.4: bottoni rinominati "Forza Sync" vs "Ricarica Outlook" con tooltip esplicativi
- Extension v2.4: timeout guard popup — `fetching` > 30s visualizzato come `error`

---

## [1.114] — 2026-06-21


- NewCalendar: "Apri Sessione" apre Session Details modal invece di caricare nel main — calendar rimane aperto in background
- NewCalendar: risultati ricerca keyword e AI aprono Session Details modal (non caricano la sessione)
- Session Details modal: z-index elevato (`z-[60]`) — rimane sopra NewCalendar overlay (`z-50`)
- `LoadSessionModal`: prop `initialViewSessionId` — apre direttamente la vista dettaglio su sessione specifica
- Pulsante NewCalendar spostato nell'header accanto a Calendar; pulsante Calendar grigio con popup deprecazione
- Popup deprecazione Calendar: avvisa dismissione imminente, offre "Apri NewCalendar" o "Usa il vecchio"
- NewCalendar: vista default cambiata da Mese a Giorno
- NewCalendar toolbar: orologio live HH:MM:SS, pill sorgente (Outlook Live/ICS/COM) con stato connessione
- NewCalendar: pulsante Sincronizza con stati arancione/verde/rosso (syncing/success/error) e minimum display 800ms
- Sincronizza: dopo sync `calAppointments` aggiorna `calendarEventsDb` immediatamente senza riaprire NewCalendar
- Extension Calendar Bridge v1.1: versione visibile nel popup
- Extension: intervallo auto-sync configurabile dal popup (default 1 min, era 15 min)
- Extension: alarm `resync` usa valore salvato in storage, ricreato via messaggio `SET_SYNC_INTERVAL`
- App: auto-refresh calendario ogni 1 min (era 15 min)

---

## [1.113] — 2026-06-21


- NewCalendar: bottoni "Load Info", "Load & Schedule", "Teams + Rec" nel pannello dettaglio evento — stessa funzionalità del calendario esistente
- Extension Calendar Bridge v6: intercetta le chiamate uscenti di Outlook Live e ne estende il range a 7 giorni; rimosso Authorization header per endpoint consumer (`/published/`), ora usa cookie-based auth
- `CalendarEventRecord`: aggiunti campi `body?` e `responseStatus?`; sincronizzati dal mapping `OutlookAppointment` → IndexedDB


- NewCalendar: nuovo calendario integrato con sessioni audio — bottone accanto al Calendar esistente
- NewCalendar: viste mensile, settimanale, workdays, giornaliera stile Outlook con mini-calendario laterale navigabile
- NewCalendar: vista mensile — griglia 7×5 (lun-dom), pill evento con badge 🎙 verde per sessioni collegate
- NewCalendar: vista settimanale/workdays — time-grid con overlap layout, linea ora corrente, badge sessione
- NewCalendar: pannello dettaglio evento — metadata, Teams link, sezione "Registrazione" con link/unlink sessione
- NewCalendar: collegamento automatico sessione↔evento al lancio registrazione da un evento calendario
- NewCalendar: collegamento manuale dal pannello dettaglio evento con dropdown sessioni filtrate per data
- NewCalendar: ricerca keyword real-time su soggetto eventi e contenuto sessioni
- NewCalendar: ricerca AI semantica tramite Gemini embeddings (`text-embedding-004`) con indicizzazione lazy e cosine similarity
- IndexedDB v8: nuovi store `calendarEvents` (con indici `by-start`, `by-session`) e `sessionEmbeddings`
- Retention automatica: audio blob eliminati dopo 10 giorni all'apertura di NewCalendar; eventi senza sessione rimossi il giorno successivo
- Sync calendari Outlook/ICS/Extension → store locale per range [oggi, oggi+7gg]
- Settings → nuova tab Storage: breakdown MB (audio/testo/embeddings), tabella sessioni con scadenza audio, slider bulk delete con preview MB liberabili
- `types.ts`: nuovi tipi `CalendarEventRecord`, `SessionEmbedding`, `StorageStats`, `Attendee`

---

## [1.112] — 2026-06-20


- Diarizzazione speaker: `attemptSpeakerDiarization` attivato per default — tutte le nuove trascrizioni identificano gli interlocutori
- Diarizzazione: prompt aggiornato in italiano con formato `[Etichetta]: testo` per ogni cambio voce
- Extension `content-outlook.js`: fix "Direct call failed: Failed to fetch" — cattura l'URL reale di `service.svc` dai request intercettati (fetch + XHR) invece di usare `/owa/service.svc` hardcoded
- Nuovo tipo analisi LLM "Extract Action Items & Decisions": tabella action items, decisioni, punti aperti, prossimi passi
- Ricerca full-text cross-sessione nel modale sessioni: filtra per nome, trascrizione e analisi
- Template tipo riunione in LlmProcessor: pill selector (Riunione Tecnica / Colloquio / Presentazione / Standup) pre-configura analisi e contesto
- Prompt trascrizione: aggiunta istruzione per preservare termini tecnici, acronimi e nomi propri inalterati
- System role LLM: ampliato con contesto IT/consulting, preservazione terminologia inglese, accuratezza > parafrasi
- Minuta concisa: riscritta per essere davvero breve (max 250 parole), oggetto dedotto automaticamente dalla trascrizione
- Minuta dettagliata: differenziata dalla concisa — sezioni ####  per macro-argomento, razionale decisioni, rischi, colonna Note nella to-do
- Summary: strutturato in 4 sezioni (contesto, punti, decisioni, azioni) invece di riga singola
- 10 punti chiave: ordinati per importanza decrescente, ogni punto autonomo
- Intervista/dialogo: aggiunto formato strutturato con etichette speaker e separatori tematici
- Chat assistant: aggiunto contesto IT/consulting, gestione action items impliciti, bozza documenti nello stile della minuta

---

## [1.111] — 2026-06-20


- Offline lite mode: Tailwind CDN (`cdn.tailwindcss.com`) sostituito con copia locale `public/tailwind.min.js` — UI funziona anche senza connessione al boot
- Rimossa `importmap` esm.sh da `index.html` (ridondante con Vite build)
- Rimosso link a `/index.css` inesistente da `index.html`
- `usePipWindow.ts`: PiP window usa `/tailwind.min.js` locale invece di CDN
- `useIsOnline` hook: rileva `navigator.onLine` + eventi `online`/`offline`
- Banner "Modalità offline" in `NewHome.tsx`: visibile quando rete assente, scompare al ripristino
- Coda trascrizione pausa automaticamente offline, riprende sull'evento `online`

---

## [1.110] — 2026-06-20

- Extension v5: strategia **direct OWA call** — cattura token `MSAuth1.0` e timezone da `window.fetch` intercettato, poi chiama `GetCalendarView` direttamente dal main thread con `DistinguishedFolderId: "calendar"`; elimina dipendenza dal Web Worker Outlook (non iniettabile)
- Extension: delay 800ms prima del direct call per attendere `GetTimeZone`; retry automatico se il primo call usa UTC e il timezone arriva dopo
- Extension: range fetch cambiato da Mon-Sun a **solo oggi** — comportamento coerente con COM bridge e ICS (no overlap di giorni multipli nella griglia oraria)
- Extension: fix risposta OWA con `Body.Items = []` — era `null`, ora restituisce `{events: [], fmt: 'OWA'}` senza bloccare il flusso
- Extension popup: countdown **"Prossimo auto-sync"** (MM:SS da 15:00) sostituisce timestamp "Nfa" per ultimo rilevamento e ultima sincronizzazione
- Extension popup: "Sincronizza ora" invia `TRIGGER_RESYNC` (re-fetch da Outlook) + `SYNC_NOW` (re-broadcast cache immediato) invece di solo cache
- Extension `background.js`: `CALENDAR_SYNC` non sovrascrive `calendarData` con array vuoto — aggiorna solo `outlookSeenAt`; previene cancellazione dati validi da risposte `service.svc` intermedie
- Extension `background.js`: nuovo handler `TRIGGER_RESYNC` — inietta `window.postMessage(__CAL_BRIDGE_RESYNC__)` nel tab Outlook via `scripting.executeScript` world MAIN
- Extension `content-outlook.js`: listener `__CAL_BRIDGE_RESYNC__` — resetta `directCallDone` e ritriggera `doDirectGetCalendarView` su richiesta dell'app
- Extension `content-app.js` (nuovo): content script su `localhost/*` e `127.0.0.1/*` — fa da bridge tra BroadcastChannel `calendar-sync-v1` e `chrome.runtime.sendMessage(TRIGGER_RESYNC)`
- Extension `manifest.json`: aggiunto content script `content-app.js` su pattern `http://localhost:*/*` e `http://127.0.0.1:*/*`
- Calendar header: indicatore sorgente connessione — pill verde "Outlook Live" (extension), giallo "ICS Feed", viola "Outlook COM" con dot colorato
- `NewHome.tsx`: `calExtensionConnected` ora driven da polling localStorage ogni 5s con stale threshold 90s — il badge torna grigio 90s dopo la disinstallazione del plugin
- `NewHome.tsx`: stato `calSource` sincronizzato da localStorage ogni 5s — aggiornamento automatico se l'utente cambia sorgente in Settings
- `NewHome.tsx`: tasto "Aggiorna" nel calendario posta `{type: 'request-sync'}` su BroadcastChannel quando sorgente è extension

---

## [1.109] — 2026-06-20

- Calendar: nuova sorgente **Browser Extension** affiancata a Windows COM e ICS feed — legge il calendario da Outlook Live già aperto nel browser senza policy tenant, OAuth o installazioni Azure
- Extension Chrome/Edge (Manifest V3) in `extension/`: due content script — `content-outlook.js` (world: MAIN) intercetta `window.fetch` Outlook, `content-bridge.js` (ISOLATED) fa da relay via `window.postMessage` → `chrome.runtime.sendMessage` (fix: MAIN world non ha accesso a `chrome.runtime`); background propagaga dati via `BroadcastChannel('calendar-sync-v1')` con `chrome.scripting.executeScript`
- Extension popup: 4 sezioni stato (Outlook Live connesso + timestamp, riunioni rilevate, App AI Assistant rilevata + timestamp, riunioni sincronizzate), pulsante "Sincronizza ora", pulsante "Ricarica" tab Outlook, campo App URL con salvataggio automatico (debounce 600ms, nessun pulsante "Salva" manuale)
- `npm run build:ext` → `public/calendar-extension.zip` (12 KB, pronto per "Carica estensione non pacchettizzata")
- Settings → Integrations: terza opzione radio "Browser Extension" con badge connessione live (heartbeat 30s via localStorage), pulsante download .zip, guida installazione 7 passi
- Fix: migrazione settings al caricamento — `audio` e `llm` mergiati con defaults per garantire che nuovi campi (es. `enableAutoStop`) non risultino `undefined` da settings pre-esistenti in localStorage
- Timer pausa: status auto-pause mostra "Auto-paused da M:SS — in ascolto per riprendere…" con contatore secondi

---

## [1.108] — 2026-06-20

- Auto-stop registrazione dopo silenzio prolungato: notifica toast con pulsante Stop a 5 min, banner countdown + auto-stop a 15 min (configurabili in Settings → Audio Recording)
- `useAutoPauseLogic`: 2 timer scalabili (notify + stop) con countdown; attivati quando la registrazione è in auto-pause
- Settings → Audio Recording: sezione "Auto-Stop after Prolonged Silence" con toggle e 3 parametri (notify min, stop min, warning sec)

---

## [1.107] — 2026-06-20

- LLM Configuration: modelli separati per AI Analysis, Trascrizione audio e Chatbot (`transcriptionModel`, `chatModel` in LlmSettings)
- LLM Configuration: combobox con info costo sostituisce la tabella di selezione modelli
- Lista modelli Google aggiornata con pricing giugno 2026 (aggiunti `gemini-3.5-flash`, `gemini-3.1-flash-lite` stabili; rimosso `gemini-2.0-flash`; aggiunto campo `recommendedFor` per funzione)
- Default Analysis/Transcription/Chat: `gemini-2.5-flash-lite` per tutti e tre
- AI-Rules: aggiunto prompt `chat-system` (Meeting Chat) — editabile in Settings → AI Rules; categoria `'chat'` in `SystemPrompt`
- Meeting Chat: `buildSystemPrompt` usa prompt da settings se presente, fallback all'hardcoded
- Custom Rules: iniettate in AI Analysis (era già), Trascrizione e Chatbot — tutte le funzioni LLM ora ricevono le regole attive

---

## [1.106] — 2026-06-19

- Rimosso Whisper locale: `workers/whisperWorker.ts`, `services/whisperService.ts`, `utils/whisperLanguages.ts`, `hooks/recorder/useWhisperLiveLogic.ts` eliminati
- Rimossa Emotion Analysis: `hooks/recorder/useEmotionAnalysisLogic.ts` eliminato, `analyzeEmotion` da `geminiService`, `EmotionEvent`/`Emotion`/`EMOTION_LIST` da types
- Waveform throttled a 25fps in `FreqWaveform.tsx` e `useAudioVisualizer.ts` — riduce CPU draw loop da 60fps
- Rimossi da types: `transcriptionEngine`, `whisperModel`, `realtimeLanguage`, `enableEmotionAnalysis`, `currentEmotion`, `emotionHistory` da AudioRecorderProps/UseAudioRecorderResult/AudioSettings
- `transcriptionLabel` semplificato — mostra direttamente `appSettings.llm.model`
- Dependency `@huggingface/transformers` non più usata (rimovibile da package.json)

---

## [1.105] — 2026-06-19

- Performance: `handleChunkComplete`, `handleRecordingComplete`, `handleRecordingStop` ora usano `scheduleDbUpdate`+`flushDbUpdate` invece di `db.updateSessionIncremental` diretto — elimina write storm su IndexedDB durante registrazione
- Performance: split effect con 5 dipendenze in 2 distinti — DB save non si triggerava a ogni cambio `pipelineStep`
- Performance: `rightTabs` memoizzato con `useMemo` — evita re-render di NeoTabs a ogni render del parent
- Rimossi file morti: `UserManagementPanel.tsx`, `LoadingModal.tsx` (deprecato), `usePromptBuilder.ts` (zero caller)
- Rimossi simboli morti: `AppConfig` (interfaccia vuota), `roleLabel` da meetingUtils, import `LoadingModal` in LlmProcessor
- Rimosse 5 icone non usate da MediaIcons: `MicrophoneOnIcon`, `MicrophoneOffIcon`, `RewindIcon`, `ForwardIcon`, `DesktopComputerIcon`
- Shrink `audioUtils`: rimossi console.log verbosi da `blobToBase64`/`getMimeTypeFromBlob`/`mergeAudioBlobs`
- Shrink `generateStandardMetadataHeader`: da 28 a 14 righe via array filter/join

---

## [1.104] — 2026-05-25

- eliminato fallback su ps1 e gestito controllo requisiti per npm


## [1.103] — 2026-05-22

- Aggiornamento


## [1.102] — 2026-05-22

- `setup_and_run.ps1`: fallback WSL quando npm non è installato su Windows — rileva `npm.cmd` → `npm` → WSL; install e dev server avviati via `wsl bash -c`; `Wait-AppReady` usa `localhost` invece di `127.0.0.1` in modalità WSL
- Calendar: doppio click su un appuntamento (vista giornaliera e lista) apre la modale "Show Info"
- Calendar: nuovo bottone "Load & Schedule" (Show Info modal + quick bar) — carica info riunione nella sessione corrente e arma il countdown auto-record fino all'orario di inizio, senza aprire una nuova tab
- Notification bell dropdown: testi tradotti in inglese — "Today's notifications", "Open Calendar", "No notifications yet.", "Start session", tooltip
- Notification card condivisa (toast + panel): "Recent", "Ended", "From:", "You're the organizer / Required (To) / Optional (CC)"
- Notification toast: bottoni "Open Calendar" / "Start session" (era italiano)
- Calendar Show Info modal: bottone "Close" (era "Chiudi")


## [1.101] — 2026-05-14

- ### Calendar sync — dedup multi-tab e meno rumore log
- Throttle 60s spostato da `useRef` a `localStorage['calendar:lastFetch']` → sopravvive a remount di NewHome (React.StrictMode in dev + nuove tab aperte da `?startMeeting=`) e a riavvii rapidi del componente
- Lock cross-tab `localStorage['calendar:fetching']` con TTL 120s → quando una tab sta fetching, le altre saltano; il TTL evita deadlock se una tab crasha mid-fetch
- `BroadcastChannel('calendar-sync-v1')`: la tab che fetcha propaga la lista appuntamenti a tutte le peer tabs → una sola chiamata al COM bridge per tutto il browser invece di una per tab
- In-flight guard intra-tab (`calInFlightRef`) → secondi trigger ravvicinati (focus + visibilitychange + open-modal nello stesso tick) coalescono invece di doppiare il fetch
- `CALENDAR_APPOINTMENTS_DETAIL` logga solo quando l'hash `id|start|end|meetingStatus|isCanceled` cambia rispetto al fetch precedente — prima emetteva un payload da N appuntamenti ad ogni fetch (ogni 15 min) anche se nulla cambiava


## [1.100] — 2026-05-14

- ### Meeting pre-call notifications
- Notifica in-app N minuti prima di ogni call del calendar (default 10, configurabile 1-30 min) con relazione AI breve generata al volo da Gemini su `body`/`subject` + ruolo utente (organizer / required / optional) dedotto dal match `userEmail` ↔ `attendees`
- Toast in-app (top-right, slide-in animato) usato al posto di Notification API browser — bypassa group policy aziendali che bloccano notifiche OS-level
- Chime audio al fire via Web Audio API (sine 880→1320 Hz, no asset esterno)
- Persistenza in IndexedDB (store `meetingNotifications`, DB v7) con TTL 24h e prune automatico al mount
- Multi-tab: scheduler attivo su ogni scheda ma la chiamata LLM avviene **una sola volta** — claim atomico via `tryClaimMeetingNotification` (add-if-absent); altre tab attendono via `BroadcastChannel('meeting-notifications-v1')` + polling DB
- Stable id `${subject_normalized}::${startIso}` per dedup robusto — gli id posizionali del bridge Outlook si rinumerano ad ogni refresh e causavano rifire spurio a 5/0 min
- Snooze 2m / 5m: rimuove il toast e lo ripianifica con id univoco (sopravvive al re-render dell'hook); altri trigger non richiesti
- Bell icon nella topbar: badge con count, dropdown con elenco notifiche del giorno
- Bell dropdown: ordine **più recente in alto** (badge "RECENTE" sulla prima), orari `HH:MM–HH:MM` per ogni notifica, riunioni terminate (end < now) con sfondo grigio + opacità + badge "TERMINATA" e bottone "Avvia sessione" nascosto
- Bell dropdown: × per riga (elimina singola) + "Clear all" in header con conferma
- Componente condiviso `MeetingNotificationCard` — toast e bell rendono la stessa card (stesso accent stripe colorato per ruolo, layout, stili), differiscono solo per `variant: 'toast' | 'panel'` e set di bottoni
- Bottone toast "Avvia sessione" (sostituisce "Join Teams"): apre nuova scheda con `?startMeeting=<id>` precaricato → carica meeting dal DB, popola titolo + bubble note (organizer/summary/body), mostra banner countdown in alto; al T-0 chiama `audioRecorderRef.startMicOnly()` (registrazione mic-only)
- Banner countdown: bottoni "Avvia ora" (manuale prima del T-0) e "Annulla" (disabilita auto-start); il countdown parte solo nella tab target (URL param), non in quella di origine
- Settings: tab `Appearance` rinominato `General`; nuova sezione "Meeting notifications" con toggle on/off, campo `Your email` (per matching To/CC), lead time 1-30 min, bottone "Test notification" che genera un toast di prova in-app
- Skip notifica per appuntamenti `isCanceled` o passati; fallback metadata-only se Gemini fallisce
- Log diagnostici `[meeting-notif]` in console: claim/wait, scheduler armato, ogni appuntamento schedulato con delay
- `hooks/useMeetingNotifications.ts` + `hooks/useMeetingNotificationHistory.ts` + `utils/meetingUtils.ts` (`computeRole`, `MeetingToastData`)
- ### Calendar sync
- Throttle 60s su auto-fetch (focus/visibilitychange) per evitare storming del COM bridge ad ogni alt-tab; il tick scheduled di 15 min bypassa il throttle
- ### Prepare Email
- Separatore destinatari `;` (convenzione Outlook) al posto di `,`
- Bridge Outlook COM su Windows — apre la finestra di composizione con `HTMLBody` preservando la formattazione di "Copy Text" (heading, tabelle, stili inline); fallback `mailto:` su altri OS
- `vite.config.ts`: nuovo endpoint POST `/api/outlook/email` (payload JSON via stdin base64 → `Outlook.Application.CreateItem(0).Display()`)
- Tabelle leggibili su sfondo bianco — testo `#111827`, bordi `#d1d5db`, header background `#f3f4f6` (prima usava grigio chiaro pensato per dark theme)


## [1.99] — 2026-05-14

- Calendar background sync: auto-refresh ogni 15 minuti
- Calendar background sync: refresh anche su `window focus` e `document visibilitychange` (tab torna visibile)
- Calendar topbar icon: lampeggia arancione → bianco durante il sync (spinner-like), torna bianco fissa a sync completato


## [1.98] — 2026-05-14

- Calendar: nuova modalità sorgente **ICS feed** affiancata al Windows COM bridge esistente — abilita calendar Outlook cross-platform su Mac/Linux/Windows senza Azure AD, OAuth o installazioni
- Settings → Integrations: scelta sorgente (Windows COM / ICS feed) con radio toggle; su sistemi non-Windows l'opzione COM è disabilitata, su Windows è preselezionata di default
- Settings → Integrations: istruzioni step-by-step per pubblicare ICS da outlook.office.com (o outlook.live.com), input URL, bottone "Test fetch"
- Settings → Integrations: disclaimer dedicato — la pubblicazione del calendario è controllata dal tenant admin Microsoft 365; se l'opzione "Publish a calendar" è assente o disattivata, è policy lato server e non dipende dall'applicazione
- Calendar bottone topbar: un'unica entry, la sorgente viene letta da `localStorage['calendar:source']` (default `'windows'`)
- Calendar error panel: su sistemi non-Windows mostra bottone "Configure ICS feed →" che apre direttamente Settings sulla tab Integrations (chiude il modal calendar)
- Calendar error panel: rimosso `navigator.platform` raw (es. `MacIntel`) dall'OS display, ora mostra solo nome friendly (`macOS`, `Linux`, `Windows`)
- ICS path: filtra eventi alla data odierna locale, mappa a `OutlookAppointment` (attendees come stringhe, Teams URL estratto via regex dal body, isCancelled/isRecurring preservati) — l'UI esistente di `NeoCalendarDayView` funziona invariata
- `services/icsService.ts`: parser ICS RFC5545 (line unfolding, escape, DTSTART/DTEND UTC+floating+all-day, TZID con mapping `Greenwich Standard Time`/`GMT`/`UTC`→UTC, RRULE→isRecurring, STATUS→isCancelled, ORGANIZER/ATTENDEE/LOCATION/DESCRIPTION); fetch diretto con fallback proxy dev
- `services/icsService.ts`: helper `loadCalendarSource/saveCalendarSource` (default `'windows'`)
- `vite.config.ts`: nuovo middleware `/api/ics` proxy server-side dell'URL ICS (aggira CORS, solo https)
- `SettingsPanel`: nuova prop `initialTab` per aprire una tab specifica all'apertura del pannello; `AppModals` propaga `settingsInitialTab`
- Tipo `IcsAppointment` in types.ts: id, subject, start/end ISO, location, description, organizer, attendees, isCancelled, isRecurring
- Tipo `Calendar2Settings` in types.ts: icsUrl persistito in `localStorage['calendar2:ics']`
- Logging: nuovi eventi `ICS_FETCH_OK/ERROR`, `ICS_DIRECT_FAILED`
- Fix calendar day-key: usa data LOCALE (`getFullYear/getMonth/getDate`) invece di `toISOString` UTC — eliminava il bug "evento non visibile oggi" in fusi orari con offset positivo
- Limiti noti ICS: read-only, refresh latency 1-3h gestita da Microsoft, attendees senza email, Teams URL solo se presente nel body, molti tenant aziendali disabilitano la pubblicazione
- Fix Upload file: `.webm` (e altri container marcati `video/*` da Windows) venivano scartati in silenzio — filtro MIME esteso ad `audio/*`, `video/webm|ogg|mp4` e fallback per estensione (`.webm .ogg .opus .mp3 .m4a .wav .flac .aac .mka .amr .3gp`)
- Upload: log dettagliati in Settings → Logs — `UPLOAD / File picker returned`, `UPLOAD / Forwarding files to pipeline`, `UPLOAD / Files rejected` (warn), `UPLOAD / No accepted files` (error)
- Upload: reset di `input.value` dopo selezione — ricaricare lo stesso file ora ritrigghera `onChange`
- Upload: `accept` dell'input allargato così il file picker non pre-filtra i container ambigui
- Upload: alert utente se nessun file passa il filtro
- Fix tasto T in coda chunk: rimane cliccabile anche dopo trascrizione completata (re-force consentito); tooltip "Re-transcribe this chunk (already transcribed)"
- Fix "Transcribe X File(s)" bulk: non sovrascrive più le trascrizioni precedenti (parte da `transcribedText` corrente invece che da `""`)
- Fix "Transcribe X File(s)" bulk: marca `transcribed: true` sui chunk processati → diventano verdi/barrati in coda
- "Transcribe X File(s)" bulk: messaggio "All chunks are already transcribed." se non c'è nulla da fare
- Modal "Sessione esistente" alla pressione di Rec con dati già presenti (trascrizione/analisi/audio/chunk in coda): 3 scelte — Aggiungi alla sessione / Nuova sessione / Annulla
- "Aggiungi alla sessione": mantiene `transcribedText`, `llmProcessedText`, bubble notes, coda chunk; riattiva pipeline RECORDING sullo stesso `activeSessionId` e segna lo status come `In Progress`
- "Annulla": il flusso di start abortisce senza toccare i dati né avviare `MediaRecorder`
- `onRecordingSessionStart` ora restituisce `Promise<boolean | void>` — il pannello attende e salta `startRecording` su `false`
- Logging RECORDING: `User cancelled new recording` (info), `Appending new recording to existing session` (info), `Failed to mark session In Progress on append` (error)
- Fix append-mode chunk naming: `chunkIndexOffsetRef` traccia l'offset globale dei segmenti — i nuovi chunk partono da `existingQueue.length + 1` invece di collidere con i nomi `_segment_001…` già in coda (che venivano scartati dal dedup di `addChunkToQueue`)
- Fix append-mode non-chunked: la nuova registrazione singola viene accodata come segmento (`addChunkToQueue` + auto-transcribe se Smart Pipeline ON) invece di sovrascrivere `audioBlob` e azzerare `transcribedText`/`llmProcessedText`
- Modal "Existing session" e relativi pulsanti tradotti in inglese (Append to session / New session / Cancel)
- Alert upload tradotto in inglese ("Unsupported file format: …")


## [1.97] — 2026-05-11

- Fix Calendar: bug critico Restrict filter su locale Italiano — `MM/dd/yyyy` veniva interpretato come `dd/MM/yyyy` (es. `05/11/2026` letto come 5 novembre invece di 11 maggio), restituendo appuntamenti del giorno sbagliato
- Calendar filter: `$today.ToString('d')` usa il formato data della cultura corrente (locale-aware), risolve il bug e ripristina tutti gli appuntamenti del giorno
- Calendar performance: tempo di caricamento da ~42s a ~1-8s (eliminata iterazione di 108 occorrenze sbagliate)
- Bridge PowerShell: lookup attendee ottimizzato — `r.Address` come fast path, fallback a `GetExchangeUser().PrimarySmtpAddress` solo per legacy EX DN
- Bridge PowerShell: nuovi campi `meetingStatus`, `isCanceled`, `isRecurring` per ogni appuntamento
- Bridge PowerShell: appuntamenti che falliscono la lettura ora finiscono in `skipped[]` con error/step invece di sparire silenziosamente
- Bridge PowerShell: timings dettagliati (`comInit`, `restrict`, `loop`, `attendees`, `total`) inclusi nella response
- Logging frontend: `CALENDAR_LOADED` mostra `totalSeen`, `skippedCount`, `filter`, `timings`, `canceledCount`, `recurringCount`
- Logging frontend: `CALENDAR_SKIPPED` (warn) emesso quando il bridge salta appuntamenti
- Logging frontend: `CALENDAR_APPOINTMENTS_DETAIL` (debug) elenca id/subject/start/end/organizer/responseStatus/meetingStatus/isCanceled/isRecurring per ogni appuntamento
- `tools/outlook_diag.py`: script Python standalone (pywin32) per diagnosi Outlook COM senza la sovrastruttura applicativa — 6 strategie a confronto (current_app, msdn_order, locale_fixed, no_recurrence, advanced_search, full_scan) con timing e diff tra strategie
- Tipo `OutlookAppointment`: aggiunti campi `meetingStatus`, `isCanceled`, `isRecurring`; nuova interfaccia `SkippedAppointment`


## [1.96] — 2026-05-05

- Calendar "Load Info": incluse le note riunione (`body`) nel testo importato nella sessione
- Reset: svuota anche la coda chunk nel tab Transcript (transcriptionQueue azzerata)
- Pulsante "New session": apre una nuova scheda del browser sulla stessa URL (sessione pulita)
- Default language: migrazione imposta "Italian" se non presente nelle settings salvate


## [1.95] — 2026-05-05


## [1.94] — 2026-04-30

- PiP widget: Document Picture-in-Picture always-on-top (Chrome 116+); bottone nella riga start + bottone circolare durante la registrazione (accanto alle cuffie)
- PiP widget: controlli Mute, Cuffie (system audio), Pause/Resume, Stop (pulse rosso), Screenshot → BubbleNote
- PiP widget: textarea "Area Bubble Notes" con supporto paste screenshot → crea BubbleNote direttamente
- PiP widget: pulsanti "Mic only" / "+ System audio" in idle per avviare registrazione dal widget
- PiP widget: timer grande sovrimpresso sulla waveform (stile schermata principale), rimossi dot REC e timer dalla status bar
- PiP widget: Stop button pulsa in rosso durante la registrazione (stesso effetto del pulsante principale)
- Waveform style: impostazione in Settings → Audio Recording — "Spectrum Analyzer" (barre frequenze, default) e "Oscilloscope" (forma d'onda); applicata a schermata principale e PiP
- Spectrum Analyzer: legenda Microphone (viola) + System Audio (rosso) orizzontale, stessa grafica dell'oscilloscopio
- Legenda waveform: layout orizzontale in entrambi gli stili; colore Microphone aggiornato a viola (coerente con le barre); System Audio non lampeggia più
- `FreqWaveform`: nuovo componente condiviso (`components/FreqWaveform.tsx`) — canvas RAF, `getByteFrequencyData`, split mic/app
- AudioVisualizerCanvas: prop `hideLegend` per nascondere badge; legenda resa orizzontale
- "+ Screen audio" rinominato "+ System audio" nei tasti start mode
- Export TXT: conversione HTML → testo pulito (`<br>`→newline, `<hr>`→`---`, `<h3>`→intestazione, tag rimossi)


---

## [1.92] — 2026-04-29

- github_push.sh rinominato in github.sh
- github.sh: aggiunto parametro --pull-force — scarica il remoto e sovrascrive il locale con conferma esplicita ("si")


## [1.91] — 2026-04-29

- Settings → AI Rules: sub-tab switcher "👤 User Rules" / "⚙️ System Prompts"
- SystemPromptsTab: elenco prompt di sistema raggruppati per categoria (Transcription, System Role, AI Analysis)
- Ogni prompt: collapse/expand, textarea mono editabile, badge "modified" se diverso dal default
- Pulsante "↺ Restore Default" per ripristinare il prompt originale (defaultText immutabile)
- Disclaimer rosso in testa al pannello — editing può compromettere il funzionamento
- Riferimento placeholder: {{LANGUAGE}}, {{DATE}}, {{DIARIZATION}}, {{EXTRA}} con descrizione
- SystemPrompt type in types.ts con campi id, name, description, category, text, defaultText
- DEFAULT_SYSTEM_PROMPTS in constants/defaultSettings.ts: 8 prompt (transcription-main, llm-system, 6 analysis)
- resolvePrompt / getPromptText in utils/promptUtils.ts
- LlmProcessor: prop systemPrompts, risolve system role e tutti i prompt analysis via resolvePrompt con {{DATE}} e {{EXTRA}}
- geminiService.transcribeAudio: param opzionale promptTemplate, sostituisce {{LANGUAGE}} {{DIARIZATION}} {{EXTRA}}
- transcriptionService.transcribe: param opzionale transcriptionPromptTemplate passato a geminiService
- useTranscriptionLogic: legge 'transcription-main' da appSettings.systemPrompts e lo passa a tutti i call transcribe
- NewHome init: migrazione automatica — se systemPrompts mancanti nelle settings salvate, aggiunge i default; merge di nuovi prompt aggiunti in versioni future


## [1.90] — 2026-04-29

- Tab Transcript: badge con contatore chunk trascritti/caricati (es. "2/3"), visibile solo quando la coda non è vuota
- Calendar error panel: testo in inglese, mostra il motivo dell'errore e l'OS rilevato (client + server platform)
- Se OS non è Windows: messaggio esplicito "This feature requires Windows" nell'UI e nell'errore
- Pulsante "Riprova" rinominato "Retry" e wrappato con isRetry=true per distinguere tentativi manuali
- loggingService: WARN CALENDAR_BRIDGE_ERROR con motivo + platform a ogni fallimento del bridge
- loggingService: DEBUG CALENDAR_BRIDGE_ERROR_DETAIL con contesto completo (statusData, piattaforme, isRetry)
- loggingService: INFO CALENDAR_RETRY tracciato al click su Retry (sia path esterno che interno)
- loggingService: WARN/DEBUG CALENDAR_APPOINTMENTS_ERROR se l'endpoint appointments restituisce errore
- loggingService: DEBUG CALENDAR_LOADED con count appointment al successo
- vite.config.ts: messaggio errore /appointments/today in inglese con platform inclusa


## [1.89] — 2026-04-28

- DB countdown trasformato in button: clic forza il salvataggio immediato del chunk corrente e resetta il timer al nuovo intervallo
- Fix chunk interval: cambiare "Chunk Interval (seconds)" durante la registrazione ora aggiorna il timer reale (non solo il countdown visivo) e forza un nuovo chunk
- Countdown calcolato da chunkStartElapsedTime invece di elapsedTime % interval — sincronizzato con il timer effettivo


## [1.88] — 2026-04-28

- LoadSessionModal: "Load & Rec" rinominato "Continue" — carica sessione e riprende la registrazione senza reset (continueRecording via ref, status→In Progress, pipelineStep→RECORDING)
- Fix BubbleNotes non salvate: rimosso guard recordingState===RECORDING dal useEffect scheduleDbUpdate — le note vengono ora scritte su DB in qualsiasi stato


## [1.87] — 2026-04-28

- Fix reload pagina durante github_push.sh: NeoTopbar legge APP_VERSION da appConfig (elimina stringa hardcoded); github_push.sh non tocca più NeoTopbar.tsx
- vite.config.ts: server.watch.ignored per constants/appConfig.ts, CHANGELOG.md, README.md — i file modificati dallo script non triggerano hot reload


## [1.86] — 2026-04-28

- LoadSessionModal: pulsante "Load & Rec" — carica sessione e avvia immediatamente la registrazione microfono
- AudioRecorderRef: esposto startMicOnly() via useImperativeHandle per avvio registrazione programmatico
- NewHome: handleLoadAndRecord — attende il caricamento sessione poi invoca startMicOnly() con delay 150ms


## [1.85] — 2026-04-28

- MeetingChatPanel: contesto esteso alle BubbleNote (testo con timestamp incluso nel system prompt)
- MeetingChatPanel: rilevamento immagini nelle BubbleNote con banner di scelta "analizza immagini / solo testo"
- MeetingChatPanel: invio immagini come Part[] multimodale a Gemini se l'utente acconsente
- MeetingChatPanel: hasContext aggiornato — presenza di BubbleNote abilita il chat anche senza trascrizione


## [1.84] — 2026-04-28

- Web Worker per export ZIP: createSessionZipBlob eseguito in workers/zipWorker.ts via Vite new URL pattern; main thread non si blocca su sessioni grandi
- Lazy loading: BubbleNotes, TranscriptionView, LlmProcessor, MeetingChatPanel, NeoCalendarDayView caricati con React.lazy + Suspense — riduce bundle iniziale
- Refactor any REFACTOR: catch (error: unknown) con narrowing instanceof Error in geminiService; GeminiApiModel interface in SettingsPanel; ChromeMediaTrackConstraints elimina 6 cast goog*; ImageCapture shim tipizzato; webkitAudioContext via global declare
- partText() helper in geminiService: elimina (p as any).text con narrowing 'text' in p
- noUncheckedIndexedAccess abilitato in tsconfig.json; fix array[i] e obj[key] in 15 file (AudioVisualizerCanvas, textUtils, fileUtils, db, geminiService, whisperService, hooks recorder, ecc.)
- useBatchedDbUpdate: nuovo hook che accumula le scritture IndexedDB per 500ms e le fonde in una sola (riduce write storm durante pipeline da 4 write concorrenti a 1)
- useEffect DB writes in NewHome: refactored da 4 effect separati a scheduleDbUpdate; status 'Success' continua ad essere scritto immediatamente via flushDbUpdate
- pipelineDataRef: ref aggiornato ad ogni render che cattura audioFileName, language, llmProcessedText ecc. — elimina la stale closure nel useEffect DOWNLOADING
- Fix useEffect DOWNLOADING: rimosso eslint-disable-line, sostituiti 7 valori stale con pipelineDataRef.current; console.error sostituito con loggingService.error
- useMemo per appSettings.audio/transcription/llm: le tre sub-prop passate a NeoRecordingPanel sono ora stabili per reference — evita re-render del pannello di registrazione quando cambiano impostazioni non correlate
- Fix race condition fetchCalendarData: aggiunta fetchCalendarData alle deps dell'useEffect; rimosso eslint-disable-line


## [1.83] — 2026-04-28

- ErrorBoundary globale (avvolge NewHome in index.tsx) + boundary inline per LlmProcessor; log degli errori React via loggingService; fallback UI con tasto Riprova/Ricarica
- Fix setTimeout memory leak: appUserMessageTimerRef e systemAudioGuideTimerRef per cleanup corretto; useEffect di unmount che cancella entrambi i timer
- db.updateSessionIncremental: aggiunto .catch() con loggingService.error a tutte le 9 call fire-and-forget (errori IndexedDB ora visibili in log invece di sparire silenziosamente)


## [1.82] — 2026-04-28

- TypeScript strict mode abilitato (strict, noImplicitAny, strictNullChecks, strictFunctionTypes, useUnknownInCatchVariables)
- Installati @types/react e @types/react-dom (mancavano, causavano type resolution implicita)
- Fix 7 errori di compilazione emersi da strict: RefObject<HTMLCanvasElement | null>, Date | null | undefined, callback parameter variance, token count nullability in geminiService
- Fix 19 any QUICK_FIX: AutoPauseState esportato da types.ts; autoPauseState, onAutoSave, initialState tipizzati in UseAudioRecorderOptions/Result; context?: Record<string, unknown> in loggingService e LogEntry; flushTimer: ReturnType<typeof setInterval>; db.ts upgrade tx tipizzato, updates as any sostituito con narrowing; opts/usage/updates tipizzati in NewHome; ToolbarBtn props inline in NoteEditorToolbar


## [1.81] — 2026-04-28

- Tips panel: altezza fissa (196px, body testo limitato a 4 righe) — non sposta più il pannello di registrazione
- Player audio: fix play non partiva (AudioContext suspended → resume prima di play()); controlli separati ▶ ⏸ ⏹ con logging PLAYER
- Player audio: caricamento traccia da coda Transcribe (externalAudioUrl collegato a playbackFile)
- Chunk recording: ogni chunk salvato su DB appare automaticamente nella coda Transcribe con nome sessione corretto
- Chunk recording: tasto T per trascrivere singolo chunk (verde se già trascritto, barrato il nome)
- Chunk recording: coda auto-trascrizione sequenziale (nessun chunk droppato se arriva durante trascrizione precedente)
- Chunk recording: opzione Settings "Trascrivi automaticamente ogni chunk salvato" (default ON)
- Chunk recording: allo stop, trascrizione continua automaticamente sui chunk rimanenti
- Chunk recording: fix doppia trascrizione (side effect fuori dallo state updater; dedup per nome nella coda)
- Prompt trascrizione: istruzione esplicita per restituire `[chunk senza audio riconoscibile]` in assenza di parlato
- Smart Pipeline: fix mancata attivazione in modalità chunked (pipelineStep→TRANSCRIBING allo stop)
- Smart Pipeline: logging dettagliato di ogni fase (PIPELINE) con flag attivi e transizioni di stato
- Live transcription: ripristino approccio SDK `@google/genai` (WebSocket raw rimosso); API key da settings con fallback env


## [1.80] — 2026-04-27

- Live Transcript: area di testo persistente e scorrevole (max 200px) che accumula tutto il testo riconosciuto senza perdere le parole precedenti
- Live Transcript: testo visibile anche dopo lo stop della registrazione
- Live Transcript: aggiornamento in tempo reale di `activeSourceText` → il chatbot può interrogare il testo già durante la registrazione
- Live Transcript: skip automatico della trascrizione audio post-registrazione quando il motore live è attivo


## [1.79] — 2026-04-27

- Trascrizione locale offline via Whisper (Transformers.js, WebAssembly): scelta modello, download con progress bar, cache browser, eliminazione modello
- Settings → Transcription: selettore motore (LLM configurato / Whisper locale), rilevamento automatico modelli già scaricati
- Auto-caricamento modello Whisper da cache browser alla prima trascrizione (senza ri-download)
- Topbar: indicatore "Transcription & Analysis: model" (unificato se stesso modello, separato se Whisper)
- Fix `github_push.sh`: awk multi-riga su macOS (usato ENVIRON invece di -v), sezione [Unreleased] come sorgente commit default
- Fix `backup.sh`: `stat -f%z` cross-platform (macOS/Linux)


## [1.77] — 2026-04-27

- Gestione chiave API Google cifrata con AES-GCM (Web Crypto API) in IndexedDB; scelta tra chiave di sistema (.env) e chiave personalizzata nel pannello Settings
- Tooltip "i" in Settings mostra path della variabile d'ambiente (`GEMINI_API_KEY` in `.env`, configurato via `vite.config.ts`)
- Auto-pause: il tasto rettangolare mostra countdown `Pausa in Ns…` durante warning e diventa `Resume` dopo l'auto-pausa; il tasto Stop rimane sempre rosso
- Fix bug stati auto-pause nella status bar (i valori `'sound'/'countdown'/'paused'` non matchavano mai i valori reali del hook)
- Script `setup_and_run.sh` per Linux/macOS con stesse funzionalità del `.ps1` Windows (start/stop/status/restart/reinstall)
- Fix `github_push.sh`: emoji nel remote URL corrompeva l'URL; backslash spurio in `strip_token` sed
- Bump automatico della versione minor ad ogni commit tramite `github_push.sh` (aggiorna `appConfig.ts`, `NeoTopbar.tsx`, `README.md`, `CHANGELOG.md`)
- Fix 10 vulnerabilità npm: `mammoth` 1.8→1.12, `pdfjs-dist` 3.11→5.6; worker PDF migrato da CDN a bundle locale

---

## [1.76] — 2026-04-24

- Settings → AI Rules: tab per regole prompt persistenti (nome, testo, toggle attiva/disattiva); iniettate nel `systemInstruction` ad ogni analisi
- Pulsante ✉ Prepare Email (solo Windows): apre client mail con draft pre-compilato da titolo sessione + testo analisi AI
- `OutlookAppointment.Attendee` esteso con campo `type: 'required' | 'optional'`; propagazione attendees da calendario a `LlmProcessor`

---

## [1.75] — 2026-04-10

- LLM Configuration: API key custom, base URL custom, nome modello editabile in Settings
- Nuovi modelli Gemini nella tabella selezione (`gemini-3-flash-preview`, `gemini-3-pro-preview`)
- Neo Calendar Day View: layout parallelo riunioni (connected-component grouping, fino a 10 colonne dinamiche)
- Teams + Rec: apertura via `msteams://` per evitare Chrome che apre il web client
- Intervallo auto-screenshot configurabile in Settings
- Export ZIP migliorato: include HTML analisi AI

---
