import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import type { MessageRole } from '../message.entity.js';

export class CreateMessageDto {
  @IsIn(['user', 'assistant', 'system'])
  role!: MessageRole;

  @IsString()
  @MinLength(1)
  @MaxLength(16000)
  content!: string;
}