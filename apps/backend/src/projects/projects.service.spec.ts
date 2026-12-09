import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { describe, expect, it, vi } from 'vitest';
import { FoldersService } from '../folders/folders.service.js';
import { ArtifactEntity } from './artifact.entity.js';
import { Message } from './message.entity.js';
import { Project } from './project.entity.js';
import { ProjectsService } from './projects.service.js';

describe('ProjectsService', () => {
  it('throws when project does not exist', async () => {
    const projectsRepo = { findOne: vi.fn(async () => null) };
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project), useValue: projectsRepo },
        { provide: getRepositoryToken(Message), useValue: {} },
        { provide: getRepositoryToken(ArtifactEntity), useValue: {} },
        { provide: FoldersService, useValue: {} },
      ],
    }).compile();

    const service = moduleRef.get(ProjectsService);
    await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('filters favorites when listing projects', async () => {
    const projectsRepo = {
      find: vi.fn(async () => [
        {
          id: 'p1',
          title: 'A',
          favorite: true,
          coverThumbnail: '⭐',
          sourceResourceId: null,
          folderId: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project), useValue: projectsRepo },
        { provide: getRepositoryToken(Message), useValue: {} },
        { provide: getRepositoryToken(ArtifactEntity), useValue: {} },
        { provide: FoldersService, useValue: {} },
      ],
    }).compile();

    const service = moduleRef.get(ProjectsService);
    await service.findAll({ favorite: true });

    expect(projectsRepo.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { favorite: true },
      }),
    );
  });

  it('toggles favorite flag', async () => {
    const project = {
      id: 'p1',
      title: 'A',
      favorite: false,
      coverThumbnail: '📦',
      sourceResourceId: null,
      folderId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [],
    };

    const projectsRepo = {
      findOne: vi.fn(async () => ({ ...project })),
      save: vi.fn(async (value) => value),
    };
    const artifactsRepo = { findOne: vi.fn(async () => null) };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project), useValue: projectsRepo },
        { provide: getRepositoryToken(Message), useValue: {} },
        { provide: getRepositoryToken(ArtifactEntity), useValue: artifactsRepo },
        { provide: FoldersService, useValue: {} },
      ],
    }).compile();

    const service = moduleRef.get(ProjectsService);
    await service.setFavorite('p1', true);
    expect(projectsRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ favorite: true }),
    );
  });

  it('filters by folder when listing projects', async () => {
    const projectsRepo = {
      find: vi.fn(async () => []),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project), useValue: projectsRepo },
        { provide: getRepositoryToken(Message), useValue: {} },
        { provide: getRepositoryToken(ArtifactEntity), useValue: {} },
        { provide: FoldersService, useValue: {} },
      ],
    }).compile();

    const service = moduleRef.get(ProjectsService);
    await service.findAll({ folderId: 'folder-1' });

    expect(projectsRepo.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { folderId: 'folder-1' },
      }),
    );
  });

  it('assigns project to folder', async () => {
    const project = {
      id: 'p1',
      title: 'A',
      favorite: false,
      coverThumbnail: '📦',
      sourceResourceId: null,
      folderId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [],
    };

    const projectsRepo = {
      findOne: vi.fn(async () => ({ ...project })),
      save: vi.fn(async (value) => value),
    };
    const artifactsRepo = { findOne: vi.fn(async () => null) };
    const foldersService = {
      findOne: vi.fn(async () => ({ id: 'f1', name: 'Work' })),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project), useValue: projectsRepo },
        { provide: getRepositoryToken(Message), useValue: {} },
        { provide: getRepositoryToken(ArtifactEntity), useValue: artifactsRepo },
        { provide: FoldersService, useValue: foldersService },
      ],
    }).compile();

    const service = moduleRef.get(ProjectsService);
    await service.setFolder('p1', 'f1');

    expect(foldersService.findOne).toHaveBeenCalledWith('f1');
    expect(projectsRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ folderId: 'f1' }),
    );
  });
});