import { EventEmitter } from 'node:events';

type EventMap = Record<string, unknown>;

export class TypedEventBus<TEvents extends EventMap> {
  private emitter = new EventEmitter();

  on<TKey extends keyof TEvents>(event: TKey, listener: (payload: TEvents[TKey]) => void): void {
    this.emitter.on(String(event), listener);
  }

  off<TKey extends keyof TEvents>(event: TKey, listener: (payload: TEvents[TKey]) => void): void {
    this.emitter.off(String(event), listener);
  }

  emit<TKey extends keyof TEvents>(event: TKey, payload: TEvents[TKey]): void {
    this.emitter.emit(String(event), payload);
  }
}
