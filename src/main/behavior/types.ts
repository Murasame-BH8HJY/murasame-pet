export type PetMode = 'passive' | 'interactive' | 'conversational' | 'cooldown';

export type PetExpression = 'idle' | 'happy' | 'thinking' | 'sleepy';

export interface PetState {
  mode: PetMode;
  expression: PetExpression;
  muted: boolean;
  canChat: boolean;
  lastInteractionAt: number;
  lastAiReplyAt: number;
}

export type PetEvent =
  | { type: 'user_interaction'; kind: 'hover' | 'click' | 'drag' }
  | { type: 'idle_timeout' }
  | { type: 'ai_request_started' }
  | { type: 'ai_request_finished' }
  | { type: 'ai_request_failed' }
  | { type: 'cooldown_elapsed' };
