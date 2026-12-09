import { IsOptional, IsUUID, ValidateIf } from 'class-validator';

export class UpdateFolderDto {
  @ValidateIf((dto: UpdateFolderDto) => dto.folderId !== null)
  @IsOptional()
  @IsUUID()
  folderId!: string | null;
}