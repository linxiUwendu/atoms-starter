import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('resources')
export class ResourceEntity {
  @PrimaryColumn('text')
  id!: string;

  @Column('text')
  title!: string;

  @Column('text')
  description!: string;

  @Column('text')
  category!: string;

  @Column('text')
  thumbnail!: string;

  @Column('text')
  seedPrompt!: string;

  @CreateDateColumn()
  createdAt!: Date;
}