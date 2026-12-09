import type { Artifact, Message, Project, ProjectSummary } from '@atoms-demo/shared';
import { DEFAULT_REACT_DEPS } from '@atoms-demo/shared';
import type { ArtifactEntity } from './artifact.entity.js';
import type { Message as MessageEntity } from './message.entity.js';
import type { Project as ProjectEntity } from './project.entity.js';

export function toMessageDto(entity: MessageEntity): Message {
  return {
    id: entity.id,
    projectId: entity.projectId,
    role: entity.role,
    content: entity.content,
    createdAt: entity.createdAt.toISOString(),
  };
}

export function toArtifactDto(entity: ArtifactEntity): Artifact {
  return {
    id: entity.id,
    projectId: entity.projectId,
    version: entity.version,
    files: JSON.parse(entity.filesJson) as Record<string, string>,
    dependencies: entity.dependenciesJson
      ? (JSON.parse(entity.dependenciesJson) as Record<string, string>)
      : { ...DEFAULT_REACT_DEPS },
    template: entity.template,
    createdAt: entity.createdAt.toISOString(),
  };
}

export function toProjectSummary(entity: ProjectEntity): ProjectSummary {
  return {
    id: entity.id,
    title: entity.title,
    favorite: entity.favorite,
    coverThumbnail: entity.coverThumbnail,
    sourceResourceId: entity.sourceResourceId,
    folderId: entity.folderId,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  };
}

export function toProjectDto(
  entity: ProjectEntity,
  latestArtifact: ArtifactEntity | null,
): Project {
  return {
    ...toProjectSummary(entity),
    messages: (entity.messages ?? []).map(toMessageDto),
    latestArtifact: latestArtifact ? toArtifactDto(latestArtifact) : null,
  };
}