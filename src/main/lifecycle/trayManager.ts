import path from 'node:path';
import { BrowserWindow, Menu, Tray, app, nativeImage } from 'electron';

export function createTray(window: BrowserWindow, onToggleMute: () => void): Tray {
  const fallbackIcon = nativeImage.createEmpty();
  const iconPath = path.join(process.cwd(), 'assets', 'trayTemplate.png');
  const tray = new Tray(nativeImage.createFromPath(iconPath).isEmpty() ? fallbackIcon : nativeImage.createFromPath(iconPath));

  const rebuildMenu = (): void => {
    tray.setContextMenu(
      Menu.buildFromTemplate([
        {
          label: '显示/隐藏',
          click: () => {
            if (window.isVisible()) {
              window.hide();
            } else {
              window.show();
            }
          },
        },
        {
          label: '静音/取消静音',
          click: onToggleMute,
        },
        {
          label: '退出',
          click: () => app.quit(),
        },
      ]),
    );
  };

  rebuildMenu();
  tray.setToolTip('Murasame Desktop Pet');
  tray.on('double-click', () => {
    window.show();
    window.focus();
  });

  return tray;
}
