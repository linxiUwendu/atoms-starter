import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateProjectDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(8000)
  initialMessage?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  coverThumbnail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  sourceResourceId?: string;

  @IsOptional()
  @IsString()
  folderId?: string;
}