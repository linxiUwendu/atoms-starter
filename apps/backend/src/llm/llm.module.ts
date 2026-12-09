import { Module } from '@nestjs/common';
import { AtomsRouterLlmClient } from './atoms-router.llm.js';
import { LLM_CLIENT } from './llm.types.js';
import { MockLlmClient } from './mock.llm.js';
import { OpenAiLlmClient } from './openai.llm.js';

function createLlmClient() {
  const provider = (process.env.LLM_PROVIDER ?? 'auto').toLowerCase();

  if (provider === 'mock') return new MockLlmClient();

  const openAiKey = process.env.OPENAI_API_KEY;
  if (provider === 'openai' || (provider === 'auto' && openAiKey)) {
    if (!openAiKey) throw new Error('OPENAI_API_KEY is required for LLM_PROVIDER=openai');
    return new OpenAiLlmClient(
      openAiKey,
      process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
    );
  }

  const atomsKey = process.env.ATOMS_ROUTER_API_KEY;
  if (provider === 'atoms' || (provider === 'auto' && atomsKey)) {
    if (!atomsKey) {
      throw new Error('ATOMS_ROUTER_API_KEY is required for LLM_PROVIDER=atoms');
    }
    return new AtomsRouterLlmClient(
      atomsKey,
      process.env.ATOMS_ROUTER_BASE_URL ?? 'https://router.atoms.dev',
      process.env.ATOMS_MODEL ?? 'claude-sonnet-5-5',
    );
  }

  return new MockLlmClient();
}

@Module({
  providers: [
    {
      provide: LLM_CLIENT,
      useFactory: createLlmClient,
    },
  ],
  exports: [LLM_CLIENT],
})
export class LlmModule {}