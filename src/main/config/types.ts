export type InteractionFrequency = 'low' | 'normal' | 'high';

export interface DeepSeekConfig {
  baseUrl: string;
  model: string;
  requestTimeoutMs: number;
  maxRetries: number;
  retryBackoffMs: number;
  maxResponseChars: number;
  cooldownMs: number;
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
  features: FeatureConfig;
  localization: LocalizationConfig;
}
