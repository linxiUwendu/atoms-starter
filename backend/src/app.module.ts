import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { Message } from './projects/message.entity.js';
import { Project } from './projects/project.entity.js';
import { ProjectsModule } from './projects/projects.module.js';

const moduleDir = dirname(fileURLToPath(import.meta.url));
const defaultDbPath = join(moduleDir, '..', 'data', 'atoms.sqlite');
const databasePath = process.env.DATABASE_PATH ?? defaultDbPath;

mkdirSync(dirname(databasePath), { recursive: true });

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: databasePath,
      entities: [Project, Message],
      synchronize: true,
    }),
    ProjectsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}