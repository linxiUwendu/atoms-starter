import type { Resource } from '@atoms-demo/shared';
import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectsService } from '../projects/projects.service.js';
import { ResourceEntity } from './resource.entity.js';

const SEED: Array<Omit<ResourceEntity, 'createdAt'>> = [
  {
    id: 'res-todo',
    title: '极简待办清单',
    description: '支持添加、完成、localStorage 持久化的待办应用',
    category: 'productivity',
    thumbnail: '✅',
    seedPrompt: '创建一个待办清单，支持添加、勾选完成，并用 localStorage 保存',
  },
  {
    id: 'res-landing',
    title: '产品落地页',
    description: '单页营销站，包含标题、特性卡片与 CTA',
    category: 'website',
    thumbnail: '🚀',
    seedPrompt: '创建一个 SaaS 产品落地页，含标题、三段特性介绍和注册按钮',
  },
  {
    id: 'res-dashboard',
    title: '数据看板',
    description: '展示关键指标卡片与简单图表占位',
    category: 'data',
    thumbnail: '📊',
    seedPrompt: '创建一个指标看板页面，展示 4 个 KPI 卡片和一张趋势图占位',
  },
  {
    id: 'res-game',
    title: '点击小游戏',
    description: '轻量互动小游戏模板',
    category: 'game',
    thumbnail: '🎮',
    seedPrompt: '创建一个点击计分小游戏，有开始/重置按钮',
  },
];

@Injectable()
export class ResourcesService implements OnModuleInit {
  constructor(
    @InjectRepository(ResourceEntity)
    private readonly resourcesRepo: Repository<ResourceEntity>,
    private readonly projectsService: ProjectsService,
  ) {}

  async onModuleInit() {
    const count = await this.resourcesRepo.count();
    if (count > 0) return;
    await this.resourcesRepo.save(SEED.map((row) => this.resourcesRepo.create(row)));
  }

  async findAll(category?: string): Promise<Resource[]> {
    const rows = await this.resourcesRepo.find({
      order: { createdAt: 'ASC' },
    });
    const filtered =
      category && category !== 'all'
        ? rows.filter((row) => row.category === category)
        : rows;
    return filtered.map((row) => this.toDto(row));
  }

  async findOne(id: string): Promise<Resource> {
    const row = await this.resourcesRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Resource ${id} not found`);
    return this.toDto(row);
  }

  async fork(id: string) {
    const resource = await this.findOne(id);
    return this.projectsService.create({
      title: resource.title,
      initialMessage: resource.seedPrompt,
      coverThumbnail: resource.thumbnail,
      sourceResourceId: resource.id,
    });
  }

  private toDto(row: ResourceEntity): Resource {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      thumbnail: row.thumbnail,
      seedPrompt: row.seedPrompt,
      createdAt: row.createdAt.toISOString(),
    };
  }
}