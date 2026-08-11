import { PetVisualState } from '../../shared/ipc';

const fallbackEmojiMap: Record<PetVisualState['expression'], string> = {
  idle: '🗡️',
  happy: '😊',
  thinking: '🤔',
  sleepy: '😴',
};

export class Live2DBridge {
  private readonly root: HTMLElement;
  private isFallback = true;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  async initialize(manifestPath: string): Promise<void> {
    try {
      await fetch(manifestPath, { method: 'HEAD' });
      this.root.textContent = 'Live2D';
      this.root.dataset.runtime = 'placeholder';
      this.isFallback = false;
    } catch {
      this.useFallback();
    }
  }

  applyState(state: PetVisualState): void {
    if (this.isFallback) {
      this.root.textContent = fallbackEmojiMap[state.expression] ?? fallbackEmojiMap.idle;
      return;
    }

    this.root.dataset.mode = state.mode;
    this.root.dataset.expression = state.expression;
  }

  private useFallback(): void {
    this.isFallback = true;
    this.root.dataset.runtime = 'fallback';
    this.root.textContent = fallbackEmojiMap.idle;
  }
}
