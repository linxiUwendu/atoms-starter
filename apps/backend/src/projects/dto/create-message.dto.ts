import { MESSAGE_ROLES, type MessageRole } from '@atoms-demo/shared';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateMessageDto {
  @IsIn([...MESSAGE_ROLES])
  role!: MessageRole;

  @IsString()
  @MinLength(1)
  @MaxLength(16000)
  content!: string;
}