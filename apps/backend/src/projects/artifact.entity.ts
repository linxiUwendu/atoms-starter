import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Project } from './project.entity.js';

@Entity('artifacts')
export class ArtifactEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text')
  projectId!: string;

  @Column('integer')
  version!: number;

  @Column('text')
  filesJson!: string;

  @Column('text', { nullable: true })
  dependenciesJson!: string | null;

  @Column('text', { default: 'react' })
  template!: 'react' | 'vanilla';

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne('Project', 'artifacts', {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'projectId' })
  project!: Project;
}