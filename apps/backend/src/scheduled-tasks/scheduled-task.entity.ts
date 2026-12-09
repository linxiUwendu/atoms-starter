import type { ScheduleKind } from '@atoms-demo/shared';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Project } from '../projects/project.entity.js';

@Entity('scheduled_tasks')
export class ScheduledTaskEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text')
  projectId!: string;

  @Column('text')
  title!: string;

  @Column('text')
  description!: string;

  @Column('text')
  scheduleKind!: ScheduleKind;

  @Column('text')
  scheduleValue!: string;

  @Column('boolean', { default: true })
  enabled!: boolean;

  @Column('datetime', { nullable: true })
  lastRunAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne('Project', 'scheduledTasks', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'projectId' })
  project!: Project;
}