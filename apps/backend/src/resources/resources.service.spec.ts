import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { describe, expect, it, vi } from 'vitest';
import { ProjectsService } from '../projects/projects.service.js';
import { ResourceEntity } from './resource.entity.js';
import { ResourcesService } from './resources.service.js';

describe('ResourcesService', () => {
  it('fork delegates project creation with resource metadata', async () => {
    const resourcesRepo = {
      count: vi.fn(async () => 1),
      find: vi.fn(),
      findOne: vi.fn(async () => ({
        id: 'res-todo',
        title: 'Todo',
        description: 'd',
        category: 'productivity',
        thumbnail: '✅',
        seedPrompt: 'make todo',
        createdAt: new Date(),
      })),
      save: vi.fn(),
      create: vi.fn((v) => v),
    };
    const projectsService = {
      create: vi.fn(async () => ({ id: 'p1', title: 'Todo' })),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ResourcesService,
        { provide: getRepositoryToken(ResourceEntity), useValue: resourcesRepo },
        { provide: ProjectsService, useValue: projectsService },
      ],
    }).compile();

    const service = moduleRef.get(ResourcesService);
    await service.fork('res-todo');

    expect(projectsService.create).toHaveBeenCalledWith({
      title: 'Todo',
      initialMessage: 'make todo',
      coverThumbnail: '✅',
      sourceResourceId: 'res-todo',
    });
  });
});