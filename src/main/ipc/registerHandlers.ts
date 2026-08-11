import { BrowserWindow, ipcMain } from 'electron';
import { transitionState } from '../behavior/stateMachine';
import { PersistedPetData, writePersistedData } from '../behavior/store';
import { AppConfig } from '../config/types';
import { loadConfig } from '../config/loadConfig';
import { TypedEventBus } from '../events/eventBus';
import { RuntimeEvents } from '../events/runtimeEvents';
import { DeepSeekChatService } from '../services/deepseekClient';
import { RendererTtsService } from '../services/tts';
import { ChatRequest, ChatResponse, IpcChannels, SettingsSnapshot } from '../../shared/ipc';
import { PetState } from '../behavior/types';

interface HandlerContext {
  getWindow: () => BrowserWindow | null;
  getState: () => PetState;
  setState: (state: PetState) => void;
  getPersisted: () => PersistedPetData;
  setPersisted: (data: PersistedPetData) => void;
  getConfig: () => AppConfig;
  setConfig: (config: AppConfig) => void;
  events: TypedEventBus<RuntimeEvents>;
}

export function registerHandlers(context: HandlerContext): void {
  const chatService = new DeepSeekChatService(context.getConfig);
  const ttsService = new RendererTtsService(context.getWindow, context.getConfig);
  let cooldownTimer: NodeJS.Timeout | null = null;

  const scheduleCooldownReset = (): void => {
    if (cooldownTimer) {
      clearTimeout(cooldownTimer);
    }
    cooldownTimer = setTimeout(() => {
      const reset = transitionState(context.getState(), { type: 'cooldown_elapsed' });
      context.setState(reset);
      context.events.emit('state:changed', reset);
    }, context.getConfig().deepseek.cooldownMs);
  };

  ipcMain.handle(IpcChannels.settingsGet, async (): Promise<SettingsSnapshot> => {
    const persisted = context.getPersisted();
    return {
      language: persisted.language,
      muted: persisted.muted,
      config: context.getConfig() as unknown as Record<string, unknown>,
    };
  });

  ipcMain.handle(IpcChannels.settingsUpdate, async (_event, patch: Partial<SettingsSnapshot>) => {
    const persisted = context.getPersisted();
    const mergedPersisted = {
      ...persisted,
      language: patch.language ?? persisted.language,
      muted: patch.muted ?? persisted.muted,
    };
    context.setPersisted(mergedPersisted);
    writePersistedData(mergedPersisted);

    const currentConfig = context.getConfig();
    const nextConfig = {
      ...currentConfig,
      localization: {
        ...currentConfig.localization,
        defaultLanguage: patch.language ?? currentConfig.localization.defaultLanguage,
      },
    };
    context.setConfig(nextConfig);

    return {
      language: mergedPersisted.language,
      muted: mergedPersisted.muted,
      config: nextConfig as unknown as Record<string, unknown>,
    } satisfies SettingsSnapshot;
  });

  ipcMain.handle(IpcChannels.petMove, async (_event, payload: { x: number; y: number }) => {
    const window = context.getWindow();
    if (window && !window.isDestroyed()) {
      window.setPosition(Math.round(payload.x), Math.round(payload.y));
    }
    const persisted = context.getPersisted();
    const next = { ...persisted, x: payload.x, y: payload.y };
    context.setPersisted(next);
    writePersistedData(next);
  });

  ipcMain.handle(IpcChannels.petToggleMute, async () => {
    const persisted = context.getPersisted();
    const next = { ...persisted, muted: !persisted.muted };
    context.setPersisted(next);
    writePersistedData(next);

    const state = context.getState();
    context.setState({ ...state, muted: next.muted });
    context.events.emit('state:changed', context.getState());
    return { muted: next.muted };
  });

  ipcMain.handle(IpcChannels.chatSend, async (_event, request: ChatRequest): Promise<ChatResponse> => {
    let state = transitionState(context.getState(), { type: 'ai_request_started' });
    context.setState(state);
    context.events.emit('state:changed', state);

    try {
      const result = await chatService.send(request.text);
      const reply: ChatResponse = {
        text: result.text,
        language: 'zh-CN',
        source: result.source,
      };

      state = transitionState(context.getState(), { type: 'ai_request_finished' });
      context.setState(state);
      context.events.emit('state:changed', state);
      scheduleCooldownReset();
      context.events.emit('chat:reply', reply);
      if (!context.getPersisted().muted) {
        ttsService.speak(reply.text);
      }
      return reply;
    } catch {
      const fallback: ChatResponse = {
        text: '请求失败，请稍后重试。',
        language: 'zh-CN',
        source: 'fallback',
      };
      state = transitionState(context.getState(), { type: 'ai_request_failed' });
      context.setState(state);
      context.events.emit('state:changed', state);
      scheduleCooldownReset();
      context.events.emit('chat:error', fallback.text);
      return fallback;
    }
  });

  ipcMain.handle(IpcChannels.ttsState, async (_event, payload) => {
    context.events.emit('tts:state', payload);
  });

  ipcMain.on('APP_RELOAD_CONFIG', () => {
    context.setConfig(loadConfig());
  });
}
