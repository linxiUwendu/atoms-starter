const STORAGE_KEY = 'atoms-demo:recent-project-ids'
const MAX_RECENT = 12

export function getRecentProjectIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === 'string')
  } catch {
    return []
  }
}

export function rememberProjectId(id: string) {
  const next = [id, ...getRecentProjectIds().filter((item) => item !== id)].slice(
    0,
    MAX_RECENT,
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}