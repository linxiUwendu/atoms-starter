import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { Message } from './message.entity.js';
import { Project } from './project.entity.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepo: Repository<Project>,
    @InjectRepository(Message)
    private readonly messagesRepo: Repository<Message>,
  ) {}

  async create(dto: CreateProjectDto): Promise<Project> {
    const project = this.projectsRepo.create({
      id: randomUUID(),
      title: dto.title?.trim() || '未命名应用',
    });
    await this.projectsRepo.save(project);

    const seed = dto.initialMessage?.trim();
    if (seed) {
      await this.addMessage(project.id, { role: 'user', content: seed });
    }

    return this.findOne(project.id);
  }

  async findOne(id: string): Promise<Project> {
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

  async update(id: string, dto: UpdateProjectDto): Promise<Project> {
    const project = await this.findOne(id);
    project.title = dto.title.trim();
    await this.projectsRepo.save(project);
    return this.findOne(id);
  }

  async addMessage(
    projectId: string,
    dto: CreateMessageDto,
  ): Promise<Message> {
    await this.findOne(projectId);
    const message = this.messagesRepo.create({
      projectId,
      role: dto.role,
      content: dto.content.trim(),
    });
    return this.messagesRepo.save(message);
  }
}