import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsModule } from '../projects/projects.module.js';
import { ScheduledTaskEntity } from './scheduled-task.entity.js';
import { ScheduledTasksController } from './scheduled-tasks.controller.js';
import { ScheduledTasksService } from './scheduled-tasks.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ScheduledTaskEntity]),
    ProjectsModule,
  ],
  controllers: [ScheduledTasksController],
  providers: [ScheduledTasksService],
})
export class ScheduledTasksModule {}