# Murasame Desktop Pet

Cross-platform desktop pet scaffold for **Murasame (Senren*Banka)** with:
- Electron transparent pet window + tray controls
- Chinese-first text chat I/O
- DeepSeek V4 Flash chat pipeline
- Japanese voice output (renderer speech synthesis provider)
- Live2D bridge with fallback runtime

## Quick start

1. Install dependencies
   ```bash
   npm install
   ```
2. Configure environment variable
   ```bash
   export DEEPSEEK_API_KEY="your_api_key"
   ```
3. Optional: copy and edit config template into app userData as `app.config.json`.
4. Run app
   ```bash
   npm run start
   ```

## Build, lint, test

```bash
npm run lint
npm run build
npm run test
```

## Runtime modules

- `src/main/main.ts`: app lifecycle, window/tray bootstrap
- `src/main/ipc/registerHandlers.ts`: secure IPC handlers
- `src/main/services/deepseekClient.ts`: DeepSeek request/retry/cooldown policy
- `src/main/services/tts.ts`: Japanese TTS abstraction
- `src/renderer/*`: Chinese UI, bubble, IME-safe input handling
- `src/renderer/live2d/bridge.ts`: Live2D integration point with fallback

## Live2D assets

Use `assets/live2d/murasame/model3.json` as the manifest entry. Replace placeholder files with licensed model resources before release.

## Safety

- API key is read from `DEEPSEEK_API_KEY` only and is not persisted in config files.
- Response/input size limits and blocked-term masking are configurable in `safety` settings.
