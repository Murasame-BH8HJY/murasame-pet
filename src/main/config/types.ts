export type InteractionFrequency = 'low' | 'normal' | 'high';

export interface DeepSeekConfig {
  baseUrl: string;
  endpointPath: string;
  model: string;
  requestTimeoutMs: number;
  maxRetries: number;
  retryBackoffMs: number;
  maxResponseChars: number;
  cooldownMs: number;
  minRequestIntervalMs: number;
}

export interface BehaviorConfig {
  ambientMinMs: number;
  ambientMaxMs: number;
  longIdleMs: number;
  remindersEnabled: boolean;
  interactionFrequency: InteractionFrequency;
}

export interface PersonaConfig {
  name: string;
  style: string;
  systemPrompt: string;
  responseLanguage: string;
}

export interface VoiceConfig {
  provider: 'renderer-speech-synthesis';
  language: string;
  enabled: boolean;
  rate: number;
  pitch: number;
  volume: number;
}

export interface Live2DConfig {
  modelManifestPath: string;
  fallbackExpression: string;
}

export interface SafetyConfig {
  maxInputChars: number;
  maxOutputChars: number;
  blockedTerms: string[];
}

export interface WindowConfig {
  width: number;
  height: number;
  alwaysOnTop: boolean;
  transparent: boolean;
  clickThroughWhenIdle: boolean;
}

export interface FeatureConfig {
  enableSpeechBubble: boolean;
  enableDiagnosticsPanel: boolean;
  enableNotifications: boolean;
  enableAutoStart: boolean;
  enableOfflineFallback: boolean;
  enableTelemetry: boolean;
}

export interface LocalizationConfig {
  defaultLanguage: string;
  supportedLanguages: string[];
}

export interface AppConfig {
  deepseek: DeepSeekConfig;
  behavior: BehaviorConfig;
  persona: PersonaConfig;
  voice: VoiceConfig;
  live2d: Live2DConfig;
  safety: SafetyConfig;
  window: WindowConfig;
  features: FeatureConfig;
  localization: LocalizationConfig;
}
