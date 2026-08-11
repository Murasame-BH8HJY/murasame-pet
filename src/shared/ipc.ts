import { PetExpression, PetMode } from '../main/behavior/types';

export interface SettingsSnapshot {
  language: string;
  muted: boolean;
  config: Record<string, unknown>;
}

export interface ChatRequest {
  text: string;
}

export interface ChatResponse {
  text: string;
  language: string;
  source: 'deepseek' | 'fallback';
}

export interface PetVisualState {
  mode: PetMode;
  expression: PetExpression;
}

export interface TtsSpeakPayload {
  text: string;
  language: string;
  rate: number;
  pitch: number;
  volume: number;
}

export interface TtsStatePayload {
  status: 'started' | 'ended' | 'error';
  message?: string;
}

export const IpcChannels = {
  chatSend: 'chat:send',
  settingsGet: 'settings:get',
  settingsUpdate: 'settings:update',
  petMove: 'pet:move',
  petToggleMute: 'pet:toggle-mute',
  stateUpdate: 'pet:state-update',
  speechBubble: 'pet:speech-bubble',
  ttsSpeak: 'tts:speak',
  ttsState: 'tts:state',
} as const;
