import { SCHEDULE_KINDS, type ScheduleKind } from '@atoms-demo/shared';
import { IsIn, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateScheduledTaskDto {
  @IsUUID()
  projectId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsIn([...SCHEDULE_KINDS])
  scheduleKind!: ScheduleKind;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  scheduleValue!: string;
}