import { AppConfig } from '../config/types';

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export function clampText(input: string, maxChars: number): string {
  return input.trim().slice(0, Math.max(0, maxChars));
}

export function applyBlockedTerms(input: string, blockedTerms: string[]): string {
  return blockedTerms.reduce((text, term) => {
    if (!term.trim()) {
      return text;
    }
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(escaped, 'gi'), '***');
  }, input);
}

export function buildMessages(config: AppConfig, userText: string): Message[] {
  const safeInput = clampText(
    applyBlockedTerms(userText, config.safety.blockedTerms),
    config.safety.maxInputChars,
  );
  const system = `${config.persona.systemPrompt}\n请始终使用中文回复，语气${config.persona.style}，并控制在${config.deepseek.maxResponseChars}字以内。`;

  return [
    { role: 'system', content: system },
    { role: 'user', content: safeInput },
  ];
}

export function normalizeOutput(text: string, config: AppConfig): string {
  const maxChars = Math.min(config.safety.maxOutputChars, config.deepseek.maxResponseChars);
  return clampText(applyBlockedTerms(text, config.safety.blockedTerms), maxChars);
}
