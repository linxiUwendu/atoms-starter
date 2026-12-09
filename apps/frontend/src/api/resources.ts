import { API_ROUTES } from '@atoms-demo/shared'
import type { Project, Resource } from '@atoms-demo/shared'
import { apiFetch } from './http'

export function listResources(category?: string) {
  const query = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''
  return apiFetch<Resource[]>(`${API_ROUTES.resources}${query}`)
}

export function forkResource(id: string) {
  return apiFetch<Project>(API_ROUTES.resourceFork(id), { method: 'POST' })
}