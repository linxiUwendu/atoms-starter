import { API_ROUTES, type GenerateSseEvent } from '@atoms-demo/shared'
import { API_BASE } from './http'

export async function streamProjectGenerate(
  projectId: string,
  onEvent: (event: GenerateSseEvent) => void,
): Promise<void> {
  const response = await fetch(`${API_BASE}${API_ROUTES.projectGenerate(projectId)}`, {
    method: 'POST',
    headers: { Accept: 'text/event-stream' },
  })

  if (!response.ok || !response.body) {
    throw new Error(`Generate failed (${response.status})`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const parts = buffer.split('\n\n')
    buffer = parts.pop() ?? ''
    for (const part of parts) {
      const line = part
        .split('\n')
        .find((row) => row.startsWith('data:'))
        ?.slice(5)
        .trim()
      if (!line) continue
      onEvent(JSON.parse(line) as GenerateSseEvent)
    }
  }
}