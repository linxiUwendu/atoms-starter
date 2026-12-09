import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { GenerationService } from './generation.service.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

describe('ProjectsController', () => {
  it('parses favorite and folderId list filters', async () => {
    const findAll = vi.fn(async () => []);
    const moduleRef = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        { provide: ProjectsService, useValue: { findAll } },
        { provide: GenerationService, useValue: {} },
      ],
    }).compile();

    const controller = moduleRef.get(ProjectsController);
    await controller.findAll('true', 'folder-xyz');

    expect(findAll).toHaveBeenCalledWith({
      favorite: true,
      folderId: 'folder-xyz',
    });
  });

  it('delegates favorite and folder updates', async () => {
    const setFavorite = vi.fn(async () => ({}));
    const setFolder = vi.fn(async () => ({}));
    const moduleRef = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        {
          provide: ProjectsService,
          useValue: { setFavorite, setFolder },
        },
        { provide: GenerationService, useValue: {} },
      ],
    }).compile();

    const controller = moduleRef.get(ProjectsController);
    await controller.setFavorite('p1', { favorite: true });
    await controller.setFolder('p1', { folderId: 'f1' });

    expect(setFavorite).toHaveBeenCalledWith('p1', true);
    expect(setFolder).toHaveBeenCalledWith('p1', 'f1');
  });
});