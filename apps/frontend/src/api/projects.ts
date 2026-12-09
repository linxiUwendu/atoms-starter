import { API_ROUTES } from '@atoms-demo/shared'
import type {
  CreateMessagePayload,
  CreateProjectPayload,
  Message,
  MessageRole,
  Project,
  ProjectSummary,
  UpdateProjectTitlePayload,
} from '@atoms-demo/shared'
import { apiFetch } from './http'

export function listProjects(filters?: { favorite?: boolean; folderId?: string }) {
  const params = new URLSearchParams()
  if (filters?.favorite !== undefined) {
    params.set('favorite', String(filters.favorite))
  }
  if (filters?.folderId) params.set('folderId', filters.folderId)
  const query = params.toString()
  return apiFetch<ProjectSummary[]>(
    `${API_ROUTES.projects}${query ? `?${query}` : ''}`,
  )
}

export function setProjectFavorite(id: string, favorite: boolean) {
  return apiFetch<Project>(API_ROUTES.projectFavorite(id), {
    method: 'PATCH',
    body: JSON.stringify({ favorite }),
  })
}

export function setProjectFolder(id: string, folderId: string | null) {
  return apiFetch<Project>(API_ROUTES.projectFolder(id), {
    method: 'PATCH',
    body: JSON.stringify({ folderId }),
  })
}

export function createProject(payload: CreateProjectPayload) {
  return apiFetch<Project>(API_ROUTES.projects, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getProject(id: string) {
  return apiFetch<Project>(API_ROUTES.project(id))
}

export function updateProjectTitle(id: string, title: string) {
  const body: UpdateProjectTitlePayload = { title }
  return apiFetch<Project>(API_ROUTES.project(id), {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function addProjectMessage(id: string, role: MessageRole, content: string) {
  const body: CreateMessagePayload = { role, content }
  return apiFetch<Message>(API_ROUTES.projectMessages(id), {
    method: 'POST',
    body: JSON.stringify(body),
  })
}