import { Injectable, Logger } from '@nestjs/common';
import type { LlmClient, LlmMessage } from './llm.types.js';

interface OpenAiResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

@Injectable()
export class OpenAiLlmClient implements LlmClient {
  private readonly logger = new Logger(OpenAiLlmClient.name);

  constructor(
    private readonly apiKey: string,
    private readonly model: string,
    private readonly baseUrl: string,
  ) {}

  async complete(systemPrompt: string, messages: LlmMessage[]): Promise<string> {
    const url = `${this.baseUrl.replace(/\/$/, '')}/chat/completions`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        ],
      }),
    });

    const body = (await response.json()) as OpenAiResponse;
    if (!response.ok) {
      const message = body.error?.message ?? response.statusText;
      this.logger.error(`OpenAI error: ${message}`);
      throw new Error(`OpenAI request failed: ${message}`);
    }

    const text = body.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('OpenAI returned empty content');
    return text;
  }
}