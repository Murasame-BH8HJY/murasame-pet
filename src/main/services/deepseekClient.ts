import { AppConfig } from '../config/types';
import { validateApiKey } from '../config/loadConfig';
import { buildMessages, normalizeOutput } from './chatPolicy';

interface DeepSeekSuccessResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export interface ChatResult {
  text: string;
  source: 'deepseek' | 'fallback';
}

export class DeepSeekChatService {
  private lastRequestAt = 0;

  constructor(private readonly getConfig: () => AppConfig) {}

  async send(text: string): Promise<ChatResult> {
    const config = this.getConfig();
    const now = Date.now();
    const elapsed = now - this.lastRequestAt;
    if (elapsed < config.deepseek.minRequestIntervalMs) {
      await this.sleep(config.deepseek.minRequestIntervalMs - elapsed);
    }

    const apiKey = validateApiKey();
    if (!apiKey) {
      return {
        text: '未检测到可用的 DeepSeek API Key（请设置 DEEPSEEK_API_KEY）。',
        source: 'fallback',
      };
    }

    const body = {
      model: config.deepseek.model,
      messages: buildMessages(config, text),
      temperature: 0.7,
      stream: false,
    };

    const responseText = await this.requestWithRetry(apiKey, body);
    this.lastRequestAt = Date.now();
    return {
      text: normalizeOutput(responseText, config),
      source: 'deepseek',
    };
  }

  private async requestWithRetry(apiKey: string, body: unknown): Promise<string> {
    const config = this.getConfig();
    let attempt = 0;
    let lastError: unknown;

    while (attempt <= config.deepseek.maxRetries) {
      try {
        return await this.requestOnce(apiKey, body);
      } catch (error) {
        lastError = error;
        if (attempt === config.deepseek.maxRetries) {
          break;
        }
        const delay = config.deepseek.retryBackoffMs * (attempt + 1);
        await this.sleep(delay);
      }
      attempt += 1;
    }

    throw lastError instanceof Error ? lastError : new Error('DeepSeek request failed');
  }

  private async requestOnce(apiKey: string, body: unknown): Promise<string> {
    const config = this.getConfig();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.deepseek.requestTimeoutMs);
    try {
      const endpoint = `${config.deepseek.baseUrl}${config.deepseek.endpointPath}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`DeepSeek HTTP ${response.status}`);
      }

      const json = (await response.json()) as DeepSeekSuccessResponse;
      const content = json.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new Error('DeepSeek empty response');
      }

      return content;
    } finally {
      clearTimeout(timer);
    }
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}
