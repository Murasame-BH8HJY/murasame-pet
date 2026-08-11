import { app, BrowserWindow, Notification, Tray } from 'electron';
import { AmbientScheduler } from './behavior/scheduler';
import { createInitialState, transitionState } from './behavior/stateMachine';
import { PetState } from './behavior/types';
import { readPersistedData, writePersistedData } from './behavior/store';
import { loadConfig, saveConfig } from './config/loadConfig';
import { AppConfig } from './config/types';
import { TypedEventBus } from './events/eventBus';
import { RuntimeEvents } from './events/runtimeEvents';
import { registerHandlers } from './ipc/registerHandlers';
import { createTray } from './lifecycle/trayManager';
import { applyPlatformWindowFallbacks, createPetWindow } from './lifecycle/windowManager';
import { ChatResponse, IpcChannels, PetVisualState } from '../shared/ipc';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let config: AppConfig = loadConfig();
let state: PetState = createInitialState();
let persisted = readPersistedData();
const events = new TypedEventBus<RuntimeEvents>();

function broadcastState(): void {
  const window = mainWindow;
  if (!window || window.isDestroyed()) {
    return;
  }

  const payload: PetVisualState = {
    mode: state.mode,
    expression: state.expression,
  };
  window.webContents.send(IpcChannels.stateUpdate, payload);
}

function broadcastSpeechBubble(payload: ChatResponse): void {
  const window = mainWindow;
  if (!window || window.isDestroyed()) {
    return;
  }
  window.webContents.send(IpcChannels.speechBubble, payload);
}

function setupRuntimeEvents(): void {
  events.on('state:changed', () => {
    broadcastState();

    if (!mainWindow || mainWindow.isDestroyed()) {
      return;
    }

    if (config.window.clickThroughWhenIdle) {
      const ignoreMouse = state.mode === 'passive';
      mainWindow.setIgnoreMouseEvents(ignoreMouse, { forward: true });
    }
  });

  events.on('chat:reply', (reply) => {
    broadcastSpeechBubble(reply);
  });

  events.on('chat:error', (message) => {
    broadcastSpeechBubble({
      text: message,
      language: config.localization.defaultLanguage,
      source: 'fallback',
    });
  });

  events.on('tts:state', (payload) => {
    if (payload.status === 'error' && config.features.enableNotifications) {
      new Notification({ title: 'Murasame Voice', body: payload.message ?? 'TTS playback failed' }).show();
    }
  });
}

function createAppWindow(): void {
  mainWindow = createPetWindow(config, persisted);
  applyPlatformWindowFallbacks(mainWindow);

  mainWindow.on('moved', () => {
    const [x, y] = mainWindow?.getPosition() ?? [persisted.x, persisted.y];
    persisted = { ...persisted, x, y };
    writePersistedData(persisted);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function toggleMute(): void {
  persisted = { ...persisted, muted: !persisted.muted };
  writePersistedData(persisted);
  state = { ...state, muted: persisted.muted };
  events.emit('state:changed', state);
}

function setupAmbientScheduler(): AmbientScheduler {
  const scheduler = new AmbientScheduler(config.behavior.ambientMinMs, config.behavior.ambientMaxMs, () => {
    state = transitionState(state, { type: 'idle_timeout' });
    events.emit('state:changed', state);
  });
  scheduler.start();
  return scheduler;
}

async function bootstrap(): Promise<void> {
  setupRuntimeEvents();
  createAppWindow();
  if (!mainWindow) {
    throw new Error('Main window failed to initialize');
  }

  tray = createTray(mainWindow, toggleMute);
  registerHandlers({
    getWindow: () => mainWindow,
    getState: () => state,
    setState: (next) => {
      state = next;
    },
    getPersisted: () => persisted,
    setPersisted: (next) => {
      persisted = next;
    },
    getConfig: () => config,
    setConfig: (next) => {
      config = next;
      saveConfig(next);
    },
    events,
  });

  events.emit('state:changed', state);

  const scheduler = setupAmbientScheduler();
  app.on('before-quit', () => {
    scheduler.stop();
    writePersistedData(persisted);
  });
}

app.whenReady().then(() => {
  void bootstrap();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createAppWindow();
  }
});
