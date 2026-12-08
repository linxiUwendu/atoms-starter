import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Message } from './message.entity.js';

@Entity('projects')
export class Project {
  @PrimaryColumn('text')
  id!: string;

  @Column('text')
  title!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Message, (message) => message.project)
  messages!: Message[];
}