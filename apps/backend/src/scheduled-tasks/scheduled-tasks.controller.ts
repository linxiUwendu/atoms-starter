import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CreateScheduledTaskDto } from './dto/create-scheduled-task.dto.js';
import { ScheduledTasksService } from './scheduled-tasks.service.js';

@Controller('scheduled-tasks')
export class ScheduledTasksController {
  constructor(private readonly scheduledTasksService: ScheduledTasksService) {}

  @Get()
  findAll() {
    return this.scheduledTasksService.findAll();
  }

  @Post()
  create(@Body() dto: CreateScheduledTaskDto) {
    return this.scheduledTasksService.create(dto);
  }

  @Patch(':id/enabled')
  setEnabled(@Param('id') id: string, @Body() body: { enabled: boolean }) {
    return this.scheduledTasksService.setEnabled(id, body.enabled);
  }
}