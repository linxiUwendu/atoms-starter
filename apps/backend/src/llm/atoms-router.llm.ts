import { Injectable, Logger } from '@nestjs/common';
import type { LlmClient, LlmMessage } from './llm.types.js';

interface AnthropicMessageResponse {
  content?: Array<{ type: string; text?: string }>;
  error?: { message?: string };
}

@Injectable()
export class AtomsRouterLlmClient implements LlmClient {
  private readonly logger = new Logger(AtomsRouterLlmClient.name);

  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    private readonly model: string,
  ) {}

  async complete(systemPrompt: string, messages: LlmMessage[]): Promise<string> {
    const url = `${this.baseUrl.replace(/\/$/, '')}/api/v1/messages`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages: messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      }),
    });

    const body = (await response.json()) as AnthropicMessageResponse;
    if (!response.ok) {
      const message = body.error?.message ?? response.statusText;
      this.logger.error(`Atoms Router error: ${message}`);
      throw new Error(`Atoms Router request failed: ${message}`);
    }

    const text = (body.content ?? [])
      .filter((block) => block.type === 'text' && block.text)
      .map((block) => block.text)
      .join('\n')
      .trim();

    if (!text) {
      throw new Error('Atoms Router returned empty content');
    }
    return text;
  }
}