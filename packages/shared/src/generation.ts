import { DEFAULT_GENERATED_APP, type AppGenerationFiles } from './artifact.js'

export type GeneratePhase = 'understand' | 'build' | 'ready'

export interface GenerateSseEvent {
  type: 'phase' | 'assistant_delta' | 'artifact' | 'error' | 'done'
  phase?: GeneratePhase
  text?: string
  artifact?: AppGenerationFiles
  message?: string
}

export class AppGenerationParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AppGenerationParseError'
  }
}

function stripCodeFence(raw: string): string {
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)
  return fence?.[1]?.trim() ?? raw.trim()
}

function normalizeFiles(input: unknown): Record<string, string> {
  if (!input || typeof input !== 'object') {
    throw new AppGenerationParseError('files must be an object')
  }
  const entries = Object.entries(input as Record<string, unknown>)
  if (entries.length === 0) {
    throw new AppGenerationParseError('files cannot be empty')
  }
  const files: Record<string, string> = {}
  for (const [path, code] of entries) {
    if (typeof code !== 'string' || !code.trim()) {
      throw new AppGenerationParseError(`invalid file content for ${path}`)
    }
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    files[normalizedPath] = code
  }
  if (!files['/App.js'] && !files['/App.jsx'] && !files['/App.tsx']) {
    throw new AppGenerationParseError('files must include /App.js')
  }
  return files
}

export function parseAppGenerationJson(raw: string): AppGenerationFiles {
  const payload = stripCodeFence(raw)
  let parsed: unknown
  try {
    parsed = JSON.parse(payload)
  } catch {
    throw new AppGenerationParseError('response is not valid JSON')
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new AppGenerationParseError('JSON root must be an object')
  }
  const body = parsed as Record<string, unknown>
  const files = normalizeFiles(body.files)
  const dependencies =
    body.dependencies && typeof body.dependencies === 'object'
      ? Object.fromEntries(
          Object.entries(body.dependencies as Record<string, unknown>).filter(
            (entry): entry is [string, string] => typeof entry[1] === 'string',
          ),
        )
      : DEFAULT_GENERATED_APP.dependencies
  const template = body.template === 'vanilla' ? 'vanilla' : 'react'
  return { files, dependencies, template }
}

export function withGenerationFallback(
  raw: string | undefined,
  useFallback: boolean,
): AppGenerationFiles {
  if (!raw?.trim()) {
    if (useFallback) return DEFAULT_GENERATED_APP
    throw new AppGenerationParseError('empty model response')
  }
  try {
    return parseAppGenerationJson(raw)
  } catch (error) {
    if (useFallback) return DEFAULT_GENERATED_APP
    throw error
  }
}