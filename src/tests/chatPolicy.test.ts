import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultConfig } from '../main/config/defaults';
import { applyBlockedTerms, buildMessages, clampText, normalizeOutput } from '../main/services/chatPolicy';

test('clampText trims and caps length', () => {
  assert.equal(clampText('  你好世界  ', 3), '你好世');
});

test('applyBlockedTerms masks configured terms', () => {
  assert.equal(applyBlockedTerms('Alpha beta gamma', ['beta']), 'Alpha *** gamma');
});

test('buildMessages enforces chinese instruction', () => {
  const messages = buildMessages(defaultConfig, '请介绍一下你');
  assert.equal(messages[0].role, 'system');
  assert.match(messages[0].content, /中文回复/);
  assert.equal(messages[1].content, '请介绍一下你');
});

test('normalizeOutput respects max length and blocked terms', () => {
  const config = {
    ...defaultConfig,
    safety: {
      ...defaultConfig.safety,
      maxOutputChars: 10,
      blockedTerms: ['秘密'],
    },
    deepseek: {
      ...defaultConfig.deepseek,
      maxResponseChars: 10,
    },
  };
  const output = normalizeOutput('这是秘密信息并且很长', config);
  assert.ok(output.length <= 10);
  assert.match(output, /\*\*\*/);
});
