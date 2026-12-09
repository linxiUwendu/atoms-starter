import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateFavoriteDto } from './dto/update-favorite.dto.js';
import { UpdateFolderDto } from './dto/update-folder.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { GenerationService } from './generation.service.js';
import { toMessageDto } from './project.mapper.js';
import { ProjectsService } from './projects.service.js';

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly generationService: GenerationService,
  ) {}

  @Get()
  findAll(
    @Query('favorite') favorite?: string,
    @Query('folderId') folderId?: string,
  ) {
    return this.projectsService.findAll({
      favorite:
        favorite === 'true' ? true : favorite === 'false' ? false : undefined,
      folderId: folderId || undefined,
    });
  }

  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.projectsService.create(dto);
  }

  @Patch(':id/favorite')
  setFavorite(@Param('id') id: string, @Body() dto: UpdateFavoriteDto) {
    return this.projectsService.setFavorite(id, dto.favorite);
  }

  @Patch(':id/folder')
  setFolder(@Param('id') id: string, @Body() dto: UpdateFolderDto) {
    return this.projectsService.setFolder(id, dto.folderId ?? null);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(id, dto);
  }

  @Post(':id/messages')
  async addMessage(@Param('id') id: string, @Body() dto: CreateMessageDto) {
    const message = await this.projectsService.addMessage(id, dto);
    return toMessageDto(message);
  }

  @Post(':id/generate')
  generate(@Param('id') id: string, @Res() res: Response) {
    return this.generationService.streamGenerate(id, res);
  }
}