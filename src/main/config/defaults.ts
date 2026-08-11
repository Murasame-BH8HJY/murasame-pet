import { AppConfig } from './types';

export const defaultConfig: AppConfig = {
  deepseek: {
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
    requestTimeoutMs: 20000,
    maxRetries: 2,
    retryBackoffMs: 600,
    maxResponseChars: 360,
    cooldownMs: 8000,
  },
  behavior: {
    ambientMinMs: 12000,
    ambientMaxMs: 45000,
    longIdleMs: 60000,
    remindersEnabled: true,
    interactionFrequency: 'normal',
  },
  persona: {
    name: 'Murasame',
    style: 'kind, composed, and concise',
  },
  features: {
    enableSpeechBubble: true,
    enableDiagnosticsPanel: true,
    enableNotifications: true,
    enableAutoStart: false,
    enableOfflineFallback: false,
    enableTelemetry: false,
  },
  localization: {
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'ja', 'zh'],
  },
};
