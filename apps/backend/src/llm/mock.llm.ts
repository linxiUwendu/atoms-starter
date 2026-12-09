import { DEFAULT_GENERATED_APP } from '@atoms-demo/shared';
import type { LlmClient, LlmMessage } from './llm.types.js';

export class MockLlmClient implements LlmClient {
  async complete(_systemPrompt: string, messages: LlmMessage[]): Promise<string> {
    const lastUser = [...messages].reverse().find((item) => item.role === 'user');
    return JSON.stringify({
      template: DEFAULT_GENERATED_APP.template,
      dependencies: DEFAULT_GENERATED_APP.dependencies,
      files: {
        '/App.js': `export default function App(){return <main style={{padding:24}}><h1>Mock: ${lastUser?.content?.slice(0, 40) ?? 'App'}</h1></main>}`,
      },
    });
  }
}