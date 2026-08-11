import { AppConfig } from './types';

export const defaultConfig: AppConfig = {
  deepseek: {
    baseUrl: 'https://api.deepseek.com',
    endpointPath: '/v1/chat/completions',
    model: 'deepseek-v4-flash',
    requestTimeoutMs: 20000,
    maxRetries: 2,
    retryBackoffMs: 600,
    maxResponseChars: 360,
    cooldownMs: 8000,
    minRequestIntervalMs: 1500,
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
    systemPrompt: '你是《千恋＊万花》的丛雨（Murasame）桌面助手版本。请保持礼貌、简洁、可靠。',
    responseLanguage: 'zh-CN',
  },
  voice: {
    provider: 'renderer-speech-synthesis',
    language: 'ja-JP',
    enabled: true,
    rate: 1,
    pitch: 1,
    volume: 1,
  },
  live2d: {
    modelManifestPath: 'assets/live2d/murasame/model3.json',
    fallbackExpression: 'idle',
  },
  safety: {
    maxInputChars: 300,
    maxOutputChars: 360,
    blockedTerms: [],
  },
  window: {
    width: 360,
    height: 420,
    alwaysOnTop: true,
    transparent: true,
    clickThroughWhenIdle: false,
  },
  features: {
    enableSpeechBubble: true,
    enableDiagnosticsPanel: true,
    enableNotifications: true,
    enableAutoStart: false,
    enableOfflineFallback: true,
    enableTelemetry: false,
  },
  localization: {
    defaultLanguage: 'zh-CN',
    supportedLanguages: ['zh-CN', 'zh-TW', 'ja', 'en'],
  },
};
