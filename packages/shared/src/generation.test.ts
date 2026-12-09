import { describe, expect, it } from 'vitest'
import {
  AppGenerationParseError,
  parseAppGenerationJson,
  withGenerationFallback,
} from './generation.js'

const SAMPLE = JSON.stringify({
  template: 'react',
  dependencies: { react: '^18.2.0', 'react-dom': '^18.2.0' },
  files: {
    '/App.js': 'export default function App(){return <h1>Hi</h1>}',
  },
})

describe('parseAppGenerationJson', () => {
  it('parses plain JSON', () => {
    const result = parseAppGenerationJson(SAMPLE)
    expect(result.files['/App.js']).toContain('Hi')
    expect(result.template).toBe('react')
  })

  it('parses fenced JSON', () => {
    const result = parseAppGenerationJson('```json\n' + SAMPLE + '\n```')
    expect(result.files['/App.js']).toBeTruthy()
  })

  it('rejects missing App entry', () => {
    expect(() =>
      parseAppGenerationJson(JSON.stringify({ files: { '/index.js': 'x' } })),
    ).toThrow(AppGenerationParseError)
  })
})

describe('withGenerationFallback', () => {
  it('returns fallback when enabled', () => {
    const result = withGenerationFallback('not-json', true)
    expect(result.files['/App.js']).toContain('Atoms Demo App')
  })

  it('throws when fallback disabled', () => {
    expect(() => withGenerationFallback('not-json', false)).toThrow(
      AppGenerationParseError,
    )
  })
})