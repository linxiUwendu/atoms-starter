import { DEFAULT_GENERATED_APP } from '@atoms-demo/shared';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { LLM_CLIENT, type LlmClient } from '../llm/llm.types.js';
import { ArtifactEntity } from './artifact.entity.js';
import { GenerationService } from './generation.service.js';
import { ProjectsService } from './projects.service.js';

function createResponseMock() {
  const chunks: string[] = [];
  const res = {
    setHeader: vi.fn(),
    flushHeaders: vi.fn(),
    write: vi.fn((chunk: string) => chunks.push(chunk)),
    end: vi.fn(),
  } as unknown as Response;
  return { res, chunks };
}

describe('GenerationService', () => {
  it('streams phases and persists artifact using LLM output', async () => {
    const llm: LlmClient = {
      complete: vi.fn(async () =>
        JSON.stringify({
          template: 'react',
          dependencies: DEFAULT_GENERATED_APP.dependencies,
          files: { '/App.js': 'export default function App(){return <h1>Hi</h1>}' },
        }),
      ),
    };

    const artifactsRepo = {
      findOne: vi.fn(async () => null),
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => ({ ...value, id: 'artifact-1' })),
    };

    const projectsService = {
      findEntity: vi.fn(async () => ({
        id: 'project-1',
        messages: [{ role: 'user', content: '做一个待办应用' }],
      })),
      addMessage: vi.fn(async () => undefined),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        GenerationService,
        { provide: ProjectsService, useValue: projectsService },
        { provide: getRepositoryToken(ArtifactEntity), useValue: artifactsRepo },
        { provide: LLM_CLIENT, useValue: llm },
      ],
    }).compile();

    const service = moduleRef.get(GenerationService);
    const { res, chunks } = createResponseMock();
    process.env.LLM_USE_FALLBACK = 'false';

    await service.streamGenerate('project-1', res);

    expect(llm.complete).toHaveBeenCalled();
    expect(artifactsRepo.save).toHaveBeenCalled();
    expect(chunks.join('')).toContain('"type":"done"');
    expect(chunks.join('')).toContain('"phase":"ready"');
  });
});