import { API_ROUTES } from '@atoms-demo/shared'
import type { CreateFolderPayload, Folder } from '@atoms-demo/shared'
import { apiFetch } from './http'

export function listFolders() {
  return apiFetch<Folder[]>(API_ROUTES.folders)
}

export function createFolder(payload: CreateFolderPayload) {
  return apiFetch<Folder>(API_ROUTES.folders, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}