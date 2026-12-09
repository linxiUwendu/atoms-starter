import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoldersModule } from '../folders/folders.module.js';
import { LlmModule } from '../llm/llm.module.js';
import { ArtifactEntity } from './artifact.entity.js';
import { GenerationService } from './generation.service.js';
import { Message } from './message.entity.js';
import { Project } from './project.entity.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, Message, ArtifactEntity]),
    FoldersModule,
    LlmModule,
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService, GenerationService],
  exports: [ProjectsService],
})
export class ProjectsModule {}