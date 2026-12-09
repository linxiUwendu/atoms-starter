import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { ScheduledTaskEntity } from '../scheduled-tasks/scheduled-task.entity.js';
import { ArtifactEntity } from './artifact.entity.js';
import { Message } from './message.entity.js';

@Entity('projects')
export class Project {
  @PrimaryColumn('text')
  id!: string;

  @Column('text')
  title!: string;

  @Column('boolean', { default: false })
  favorite!: boolean;

  @Column('text', { default: '📦' })
  coverThumbnail!: string;

  @Column('text', { nullable: true })
  sourceResourceId!: string | null;

  @Column('text', { nullable: true })
  folderId!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Message, (message) => message.project)
  messages!: Message[];

  @OneToMany(() => ArtifactEntity, (artifact) => artifact.project)
  artifacts!: ArtifactEntity[];

  @OneToMany('ScheduledTaskEntity', 'project')
  scheduledTasks!: ScheduledTaskEntity[];
}