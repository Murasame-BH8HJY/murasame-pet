import path from 'node:path';
import { BrowserWindow, screen } from 'electron';
import { AppConfig } from '../config/types';
import { PersistedPetData } from '../behavior/store';

export function createPetWindow(config: AppConfig, persisted: PersistedPetData): BrowserWindow {
  const display = screen.getPrimaryDisplay().workAreaSize;
  const x = Math.max(0, Math.min(persisted.x, display.width - config.window.width));
  const y = Math.max(0, Math.min(persisted.y, display.height - config.window.height));

  const window = new BrowserWindow({
    width: config.window.width,
    height: config.window.height,
    x,
    y,
    frame: false,
    transparent: config.window.transparent,
    resizable: false,
    hasShadow: false,
    alwaysOnTop: config.window.alwaysOnTop,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: true,
    },
  });

  const htmlPath = path.join(process.cwd(), 'src', 'renderer', 'index.html');
  window.loadFile(htmlPath).catch(() => {
    window.loadURL('data:text/html,<body><p>Renderer unavailable</p></body>');
  });

  return window;
}

export function applyPlatformWindowFallbacks(window: BrowserWindow): void {
  if (process.platform === 'linux') {
    window.setVisibleOnAllWorkspaces(false);
  }

  if (process.platform === 'darwin') {
    window.setWindowButtonVisibility(false);
  }
}
