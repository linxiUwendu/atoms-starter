import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ResourcesService } from './resources.service.js';

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get()
  findAll(@Query('category') category?: string) {
    return this.resourcesService.findAll(category);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.resourcesService.findOne(id);
  }

  @Post(':id/fork')
  fork(@Param('id') id: string) {
    return this.resourcesService.fork(id);
  }
}