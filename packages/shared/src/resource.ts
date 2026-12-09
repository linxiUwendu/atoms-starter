export const RESOURCE_CATEGORIES = [
  'all',
  'website',
  'productivity',
  'game',
  'data',
] as const

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number]

export interface Resource {
  id: string
  title: string
  description: string
  category: string
  thumbnail: string
  seedPrompt: string
  createdAt: string
}