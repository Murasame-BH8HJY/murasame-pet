import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, transitionState } from '../main/behavior/stateMachine';

test('state machine enters conversational mode on ai request start', () => {
  const state = createInitialState();
  const next = transitionState(state, { type: 'ai_request_started' });
  assert.equal(next.mode, 'conversational');
  assert.equal(next.expression, 'thinking');
  assert.equal(next.canChat, false);
});

test('state machine cooldown then reset', () => {
  const started = transitionState(createInitialState(), { type: 'ai_request_started' });
  const finished = transitionState(started, { type: 'ai_request_finished' });
  assert.equal(finished.mode, 'cooldown');

  const reset = transitionState(finished, { type: 'cooldown_elapsed' });
  assert.equal(reset.mode, 'passive');
  assert.equal(reset.expression, 'idle');
  assert.equal(reset.canChat, true);
});
