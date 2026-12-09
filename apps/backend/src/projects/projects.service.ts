import type { Project as ProjectDto, ProjectSummary } from '@atoms-demo/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { FindOptionsWhere } from 'typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { FoldersService } from '../folders/folders.service.js';
import { ArtifactEntity } from './artifact.entity.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { Message } from './message.entity.js';
import { toProjectDto, toProjectSummary } from './project.mapper.js';
import { Project } from './project.entity.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepo: Repository<Project>,
    @InjectRepository(Message)
    private readonly messagesRepo: Repository<Message>,
    @InjectRepository(ArtifactEntity)
    private readonly artifactsRepo: Repository<ArtifactEntity>,
    private readonly foldersService: FoldersService,
  ) {}

  async create(dto: CreateProjectDto): Promise<ProjectDto> {
    const folderId = dto.folderId?.trim() || null;
    if (folderId) await this.foldersService.findOne(folderId);

    const project = this.projectsRepo.create({
      id: randomUUID(),
      title: dto.title?.trim() || '未命名应用',
      favorite: false,
      coverThumbnail: dto.coverThumbnail?.trim() || '📦',
      sourceResourceId: dto.sourceResourceId?.trim() || null,
      folderId,
    });
    await this.projectsRepo.save(project);

    const seed = dto.initialMessage?.trim();
    if (seed) {
      await this.addMessage(project.id, { role: 'user', content: seed });
    }

    return this.findOne(project.id);
  }

  async findAll(filters?: {
    favorite?: boolean;
    folderId?: string;
  }): Promise<ProjectSummary[]> {
    const where: FindOptionsWhere<Project> = {};
    if (filters?.favorite !== undefined) where.favorite = filters.favorite;
    if (filters?.folderId) where.folderId = filters.folderId;

    const rows = await this.projectsRepo.find({
      where,
      order: { updatedAt: 'DESC' },
      take: 100,
    });
    return rows.map(toProjectSummary);
  }

  async findEntity(id: string): Promise<Project> {
    const project = await this.projectsRepo.findOne({
      where: { id },
      relations: { messages: true },
    });
    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }
    project.messages.sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
    );
    return project;
  }

  async findOne(id: string): Promise<ProjectDto> {
    const project = await this.findEntity(id);
    const latestArtifact = await this.getLatestArtifact(id);
    return toProjectDto(project, latestArtifact);
  }

  async update(id: string, dto: UpdateProjectDto): Promise<ProjectDto> {
    const project = await this.findEntity(id);
    project.title = dto.title.trim();
    await this.projectsRepo.save(project);
    return this.findOne(id);
  }

  async setFavorite(id: string, favorite: boolean): Promise<ProjectDto> {
    const project = await this.findEntity(id);
    project.favorite = favorite;
    await this.projectsRepo.save(project);
    return this.findOne(id);
  }

  async setFolder(id: string, folderId: string | null): Promise<ProjectDto> {
    const project = await this.findEntity(id);
    if (folderId) await this.foldersService.findOne(folderId);
    project.folderId = folderId;
    await this.projectsRepo.save(project);
    return this.findOne(id);
  }

  async addMessage(projectId: string, dto: CreateMessageDto): Promise<Message> {
    await this.findEntity(projectId);
    const message = this.messagesRepo.create({
      projectId,
      role: dto.role,
      content: dto.content.trim(),
    });
    return this.messagesRepo.save(message);
  }

  private async getLatestArtifact(
    projectId: string,
  ): Promise<ArtifactEntity | null> {
    return this.artifactsRepo.findOne({
      where: { projectId },
      order: { version: 'DESC' },
    });
  }
}