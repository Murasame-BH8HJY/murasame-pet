import { PetEvent, PetState } from './types';

export function createInitialState(): PetState {
  return {
    mode: 'passive',
    expression: 'idle',
    muted: false,
    canChat: true,
    lastInteractionAt: Date.now(),
    lastAiReplyAt: 0,
  };
}

export function transitionState(current: PetState, event: PetEvent): PetState {
  const now = Date.now();

  if (event.type === 'user_interaction') {
    return {
      ...current,
      mode: current.mode === 'cooldown' ? 'cooldown' : 'interactive',
      expression: event.kind === 'hover' ? 'happy' : event.kind === 'drag' ? 'thinking' : 'happy',
      lastInteractionAt: now,
    };
  }

  if (event.type === 'ai_request_started') {
    return {
      ...current,
      mode: 'conversational',
      expression: 'thinking',
      canChat: false,
    };
  }

  if (event.type === 'ai_request_finished') {
    return {
      ...current,
      mode: 'cooldown',
      expression: 'happy',
      canChat: false,
      lastAiReplyAt: now,
    };
  }

  if (event.type === 'ai_request_failed') {
    return {
      ...current,
      mode: 'cooldown',
      expression: 'sleepy',
      canChat: false,
      lastAiReplyAt: now,
    };
  }

  if (event.type === 'cooldown_elapsed') {
    return {
      ...current,
      mode: 'passive',
      expression: 'idle',
      canChat: true,
    };
  }

  if (event.type === 'idle_timeout') {
    return {
      ...current,
      mode: 'passive',
      expression: 'sleepy',
    };
  }

  return current;
}
