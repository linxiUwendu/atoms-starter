import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ArtifactEntity } from './projects/artifact.entity.js';
import { Message } from './projects/message.entity.js';
import { Project } from './projects/project.entity.js';
import { ProjectsModule } from './projects/projects.module.js';
import { FolderEntity } from './folders/folder.entity.js';
import { FoldersModule } from './folders/folders.module.js';
import { ResourceEntity } from './resources/resource.entity.js';
import { ResourcesModule } from './resources/resources.module.js';
import { ScheduledTaskEntity } from './scheduled-tasks/scheduled-task.entity.js';
import { ScheduledTasksModule } from './scheduled-tasks/scheduled-tasks.module.js';

const moduleDir = dirname(fileURLToPath(import.meta.url));
const defaultDbPath = join(moduleDir, '..', 'data', 'atoms.sqlite');
const databasePath = process.env.DATABASE_PATH ?? defaultDbPath;

mkdirSync(dirname(databasePath), { recursive: true });

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: databasePath,
      entities: [
        Project,
        Message,
        ArtifactEntity,
        ResourceEntity,
        ScheduledTaskEntity,
        FolderEntity,
      ],
      synchronize: true,
    }),
    ProjectsModule,
    FoldersModule,
    ResourcesModule,
    ScheduledTasksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}