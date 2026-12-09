import type { Folder } from '@atoms-demo/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import { CreateFolderDto } from './dto/create-folder.dto.js';
import { FolderEntity } from './folder.entity.js';

@Injectable()
export class FoldersService {
  constructor(
    @InjectRepository(FolderEntity)
    private readonly foldersRepo: Repository<FolderEntity>,
  ) {}

  async findAll(): Promise<Folder[]> {
    const rows = await this.foldersRepo.find({ order: { createdAt: 'ASC' } });
    return rows.map((row) => this.toDto(row));
  }

  async create(dto: CreateFolderDto): Promise<Folder> {
    const folder = this.foldersRepo.create({
      id: randomUUID(),
      name: dto.name.trim(),
    });
    const saved = await this.foldersRepo.save(folder);
    return this.toDto(saved);
  }

  async findOne(id: string): Promise<FolderEntity> {
    const folder = await this.foldersRepo.findOne({ where: { id } });
    if (!folder) throw new NotFoundException(`Folder ${id} not found`);
    return folder;
  }

  private toDto(row: FolderEntity): Folder {
    return {
      id: row.id,
      name: row.name,
      createdAt: row.createdAt.toISOString(),
    };
  }
}