import { contextBridge, ipcRenderer } from 'electron';
import { ChatRequest, ChatResponse, IpcChannels, PetVisualState, SettingsSnapshot, TtsSpeakPayload } from '../../shared/ipc';

interface DesktopPetApi {
  sendChat: (request: ChatRequest) => Promise<ChatResponse>;
  getSettings: () => Promise<SettingsSnapshot>;
  updateSettings: (patch: Partial<SettingsSnapshot>) => Promise<SettingsSnapshot>;
  movePet: (x: number, y: number) => Promise<void>;
  toggleMute: () => Promise<{ muted: boolean }>;
  onStateUpdate: (listener: (state: PetVisualState) => void) => () => void;
  onSpeechBubble: (listener: (payload: ChatResponse) => void) => () => void;
  onTtsSpeak: (listener: (payload: TtsSpeakPayload) => void) => () => void;
  notifyTtsState: (status: 'started' | 'ended' | 'error', message?: string) => Promise<void>;
}

const api: DesktopPetApi = {
  sendChat: (request) => ipcRenderer.invoke(IpcChannels.chatSend, request),
  getSettings: () => ipcRenderer.invoke(IpcChannels.settingsGet),
  updateSettings: (patch) => ipcRenderer.invoke(IpcChannels.settingsUpdate, patch),
  movePet: (x, y) => ipcRenderer.invoke(IpcChannels.petMove, { x, y }),
  toggleMute: () => ipcRenderer.invoke(IpcChannels.petToggleMute),
  onStateUpdate: (listener) => subscribe(IpcChannels.stateUpdate, listener),
  onSpeechBubble: (listener) => subscribe(IpcChannels.speechBubble, listener),
  onTtsSpeak: (listener) => subscribe(IpcChannels.ttsSpeak, listener),
  notifyTtsState: (status, message) => ipcRenderer.invoke(IpcChannels.ttsState, { status, message }),
};

contextBridge.exposeInMainWorld('desktopPet', api);

function subscribe<T>(channel: string, listener: (payload: T) => void): () => void {
  const wrapped = (_event: Electron.IpcRendererEvent, payload: T) => listener(payload);
  ipcRenderer.on(channel, wrapped);
  return () => ipcRenderer.off(channel, wrapped);
}

declare global {
  interface Window {
    desktopPet: DesktopPetApi;
  }
}
