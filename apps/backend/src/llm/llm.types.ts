export const LLM_CLIENT = Symbol('LLM_CLIENT');

export interface LlmMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface LlmClient {
  complete(systemPrompt: string, messages: LlmMessage[]): Promise<string>;
}