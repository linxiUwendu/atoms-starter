export type MessageRole = 'user' | 'assistant' | 'system'

export interface Message {
  id: string
  projectId: string
  role: MessageRole
  content: string
  createdAt: string
}

export interface Project {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: Message[]
}

export interface CreateProjectPayload {
  title?: string
  initialMessage?: string
}