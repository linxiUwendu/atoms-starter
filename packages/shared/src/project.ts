import type { Artifact } from './artifact.js';

export const MESSAGE_ROLES = ['user', 'assistant', 'system'] as const;

export type MessageRole = (typeof MESSAGE_ROLES)[number];

export interface Message {
  id: string;
  projectId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  favorite: boolean;
  coverThumbnail: string;
  sourceResourceId: string | null;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  title: string;
  favorite: boolean;
  coverThumbnail: string;
  sourceResourceId: string | null;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  latestArtifact?: Artifact | null;
}

export interface CreateProjectPayload {
  title?: string;
  initialMessage?: string;
  coverThumbnail?: string;
  sourceResourceId?: string;
  folderId?: string;
}

export interface UpdateProjectTitlePayload {
  title: string;
}

export interface UpdateProjectFavoritePayload {
  favorite: boolean;
}

export interface UpdateProjectFolderPayload {
  folderId: string | null;
}

export interface CreateMessagePayload {
  role: MessageRole;
  content: string;
}

export interface HealthResponse {
  status: 'ok';
  service: string;
}