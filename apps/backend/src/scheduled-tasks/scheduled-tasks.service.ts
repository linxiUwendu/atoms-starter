import type { ScheduledTask } from '@atoms-demo/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectsService } from '../projects/projects.service.js';
import { CreateScheduledTaskDto } from './dto/create-scheduled-task.dto.js';
import { ScheduledTaskEntity } from './scheduled-task.entity.js';

@Injectable()
export class ScheduledTasksService {
  constructor(
    @InjectRepository(ScheduledTaskEntity)
    private readonly tasksRepo: Repository<ScheduledTaskEntity>,
    private readonly projectsService: ProjectsService,
  ) {}

  async findAll(): Promise<ScheduledTask[]> {
    const rows = await this.tasksRepo.find({
      order: { createdAt: 'DESC' },
      relations: { project: true },
    });
    return rows.map((row) => this.toDto(row));
  }

  async create(dto: CreateScheduledTaskDto): Promise<ScheduledTask> {
    const project = await this.projectsService.findOne(dto.projectId);
    const task = this.tasksRepo.create({
      projectId: project.id,
      title: dto.title.trim(),
      description: dto.description?.trim() || '',
      scheduleKind: dto.scheduleKind,
      scheduleValue: dto.scheduleValue.trim(),
      enabled: true,
      lastRunAt: null,
    });
    const saved = await this.tasksRepo.save(task);
    saved.project = { title: project.title } as ScheduledTaskEntity['project'];
    return this.toDto(saved);
  }

  async setEnabled(id: string, enabled: boolean): Promise<ScheduledTask> {
    const row = await this.tasksRepo.findOne({
      where: { id },
      relations: { project: true },
    });
    if (!row) throw new NotFoundException(`Task ${id} not found`);
    row.enabled = enabled;
    const saved = await this.tasksRepo.save(row);
    return this.toDto(saved);
  }

  private toDto(row: ScheduledTaskEntity): ScheduledTask {
    return {
      id: row.id,
      projectId: row.projectId,
      projectTitle: row.project?.title,
      title: row.title,
      description: row.description,
      scheduleKind: row.scheduleKind,
      scheduleValue: row.scheduleValue,
      enabled: row.enabled,
      lastRunAt: row.lastRunAt ? row.lastRunAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}