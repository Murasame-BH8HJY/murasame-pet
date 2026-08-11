import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import { defaultConfig } from './defaults';
import { AppConfig } from './types';

export function mergeConfig(base: AppConfig, overrides: Partial<AppConfig>): AppConfig {
  return {
    ...base,
    ...overrides,
    deepseek: { ...base.deepseek, ...overrides.deepseek },
    behavior: { ...base.behavior, ...overrides.behavior },
    persona: { ...base.persona, ...overrides.persona },
    voice: { ...base.voice, ...overrides.voice },
    live2d: { ...base.live2d, ...overrides.live2d },
    safety: { ...base.safety, ...overrides.safety },
    window: { ...base.window, ...overrides.window },
    features: { ...base.features, ...overrides.features },
    localization: { ...base.localization, ...overrides.localization },
  };
}

function getConfigPath(): string {
  return path.join(app.getPath('userData'), 'app.config.json');
}

export function loadConfig(): AppConfig {
  const configPath = getConfigPath();
  if (!fs.existsSync(configPath)) {
    return defaultConfig;
  }

  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    return mergeConfig(defaultConfig, JSON.parse(raw) as Partial<AppConfig>);
  } catch {
    return defaultConfig;
  }
}

export function saveConfig(config: AppConfig): void {
  const configPath = getConfigPath();
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

export function validateApiKey(): string | null {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key || key.trim().length < 10) {
    return null;
  }
  return key.trim();
}
