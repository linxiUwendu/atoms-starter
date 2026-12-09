import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { describe, expect, it, vi } from 'vitest';
import { FolderEntity } from './folder.entity.js';
import { FoldersService } from './folders.service.js';

describe('FoldersService', () => {
  it('creates folder with trimmed name', async () => {
    const foldersRepo = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => ({
        ...value,
        id: 'folder-1',
        createdAt: new Date('2026-01-01'),
      })),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        FoldersService,
        { provide: getRepositoryToken(FolderEntity), useValue: foldersRepo },
      ],
    }).compile();

    const service = moduleRef.get(FoldersService);
    const folder = await service.create({ name: ' 营销站  ' });

    expect(folder.name).toBe('营销站');
    expect(foldersRepo.save).toHaveBeenCalled();
  });
});