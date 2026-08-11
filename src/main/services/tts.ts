import { BrowserWindow } from 'electron';
import { AppConfig } from '../config/types';
import { IpcChannels, TtsSpeakPayload } from '../../shared/ipc';

export interface TtsService {
  speak(text: string): void;
  stop(): void;
}

export class RendererTtsService implements TtsService {
  constructor(
    private readonly getWindow: () => BrowserWindow | null,
    private readonly getConfig: () => AppConfig,
  ) {}

  speak(text: string): void {
    const config = this.getConfig();
    if (!config.voice.enabled) {
      return;
    }

    const window = this.getWindow();
    if (!window || window.isDestroyed()) {
      return;
    }

    const payload: TtsSpeakPayload = {
      text: this.normalizeForJapaneseTts(text),
      language: config.voice.language,
      rate: config.voice.rate,
      pitch: config.voice.pitch,
      volume: config.voice.volume,
    };
    window.webContents.send(IpcChannels.ttsSpeak, payload);
  }

  stop(): void {
    const config = this.getConfig();
    const window = this.getWindow();
    if (!window || window.isDestroyed()) {
      return;
    }
    window.webContents.send(IpcChannels.ttsSpeak, {
      text: '',
      language: config.voice.language,
      rate: config.voice.rate,
      pitch: config.voice.pitch,
      volume: config.voice.volume,
    } satisfies TtsSpeakPayload);
  }

  private normalizeForJapaneseTts(text: string): string {
    return text
      .replace(/，/g, '、')
      .replace(/。/g, '。')
      .replace(/[！？]/g, (match) => (match === '！' ? '!' : '?'));
  }
}
