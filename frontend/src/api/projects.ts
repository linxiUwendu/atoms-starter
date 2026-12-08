import { apiFetch } from './http'
import type { CreateProjectPayload, Message, MessageRole, Project } from '@/types/project'

export function createProject(payload: CreateProjectPayload) {
  return apiFetch<Project>('/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getProject(id: string) {
  return apiFetch<Project>(`/projects/${id}`)
}

export function updateProjectTitle(id: string, title: string) {
  return apiFetch<Project>(`/projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ title }),
  })
}

export function addProjectMessage(id: string, role: MessageRole, content: string) {
  return apiFetch<Message>(`/projects/${id}/messages`, {
    method: 'POST',
    body: JSON.stringify({ role, content }),
  })
}