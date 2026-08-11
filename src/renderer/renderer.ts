import { ChatResponse, PetVisualState, TtsSpeakPayload } from '../shared/ipc';
import { Live2DBridge } from './live2d/bridge';

const bubble = must<HTMLDivElement>('bubble');
const diagnostics = must<HTMLPreElement>('diagnostics');
const chatForm = must<HTMLFormElement>('chat-form');
const chatInput = must<HTMLTextAreaElement>('chat-input');
const sendBtn = must<HTMLButtonElement>('send-btn');
const muteToggle = must<HTMLButtonElement>('mute-toggle');
const languageSelect = must<HTMLSelectElement>('language');
const live2dRoot = must<HTMLDivElement>('live2d-root');

const live2d = new Live2DBridge(live2dRoot);
let isComposing = false;
let muted = false;

void initialize();

async function initialize(): Promise<void> {
  const settings = await window.desktopPet.getSettings();
  muted = settings.muted;
  languageSelect.value = settings.language;
  muteToggle.textContent = muted ? '取消静音' : '静音';
  await live2d.initialize('assets/live2d/murasame/model3.json');

  window.desktopPet.onStateUpdate((state) => {
    live2d.applyState(state);
    log(`state=${state.mode}/${state.expression}`);
  });

  window.desktopPet.onSpeechBubble((payload) => {
    renderBubble(payload);
  });

  window.desktopPet.onTtsSpeak((payload) => {
    void speakJapanese(payload);
  });

  setupDragMove();
}

chatInput.addEventListener('compositionstart', () => {
  isComposing = true;
});

chatInput.addEventListener('compositionend', () => {
  isComposing = false;
});

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (isComposing) {
    return;
  }

  const text = chatInput.value.trim();
  if (!text) {
    return;
  }

  sendBtn.disabled = true;
  try {
    const response = await window.desktopPet.sendChat({ text });
    renderBubble(response);
    chatInput.value = '';
  } finally {
    sendBtn.disabled = false;
  }
});

languageSelect.addEventListener('change', async () => {
  const next = languageSelect.value;
  await window.desktopPet.updateSettings({ language: next });
  log(`language=${next}`);
});

muteToggle.addEventListener('click', async () => {
  const result = await window.desktopPet.toggleMute();
  muted = result.muted;
  muteToggle.textContent = muted ? '取消静音' : '静音';
});

function renderBubble(payload: ChatResponse): void {
  const text = payload.text.trim().slice(0, 360);
  bubble.hidden = text.length === 0;
  bubble.textContent = text;
  log(`reply(${payload.source})=${text}`);
}

async function speakJapanese(payload: TtsSpeakPayload): Promise<void> {
  const synth = (window as Window & { speechSynthesis?: SpeechSynthesis }).speechSynthesis;
  if (!synth) {
    await window.desktopPet.notifyTtsState('error', 'speechSynthesis unavailable');
    return;
  }

  if (!payload.text) {
    synth.cancel();
    await window.desktopPet.notifyTtsState('ended');
    return;
  }

  const utter = new SpeechSynthesisUtterance(payload.text);
  utter.lang = payload.language;
  utter.rate = payload.rate;
  utter.pitch = payload.pitch;
  utter.volume = payload.volume;

  utter.onstart = () => {
    void window.desktopPet.notifyTtsState('started');
  };
  utter.onend = () => {
    void window.desktopPet.notifyTtsState('ended');
  };
  utter.onerror = () => {
    void window.desktopPet.notifyTtsState('error', 'speech synthesis error');
  };

  synth.cancel();
  synth.speak(utter);
}

function setupDragMove(): void {
  let dragging = false;
  let offset = { x: 0, y: 0 };

  window.addEventListener('mousedown', (event) => {
    if (event.button !== 0) {
      return;
    }
    dragging = true;
    offset = { x: event.clientX, y: event.clientY };
  });

  window.addEventListener('mousemove', (event) => {
    if (!dragging) {
      return;
    }
    const x = event.screenX - offset.x;
    const y = event.screenY - offset.y;
    void window.desktopPet.movePet(x, y);
  });

  window.addEventListener('mouseup', () => {
    dragging = false;
  });
}

function log(message: string): void {
  diagnostics.textContent = `${new Date().toISOString()} ${message}\n${diagnostics.textContent}`.slice(0, 4000);
}

function must<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing element #${id}`);
  }
  return element as T;
}

live2d.applyState({ mode: 'passive', expression: 'idle' } satisfies PetVisualState);
