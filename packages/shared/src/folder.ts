export interface Folder {
  id: string
  name: string
  createdAt: string
}

export interface CreateFolderPayload {
  name: string
}