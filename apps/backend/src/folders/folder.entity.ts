import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('folders')
export class FolderEntity {
  @PrimaryColumn('text')
  id!: string;

  @Column('text')
  name!: string;

  @CreateDateColumn()
  createdAt!: Date;
}