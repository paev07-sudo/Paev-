import { describe, it, expect } from 'vitest'
import { formatAgo, formatDuration } from './time'

describe('formatAgo', () => {
  const now = 10 * 86_400_000
  it.each([
    [now - 20_000, "à l'instant"],
    [now - 12 * 60_000, 'il y a 12 min'],
    [now - (2 * 60 + 5) * 60_000, 'il y a 2 h 05'],
    [now - 3 * 86_400_000, 'il y a 3 j'],
  ])('%s -> %s', (ts, out) => expect(formatAgo(ts, now)).toBe(out))
})

describe('formatDuration', () => {
  it('formate heures et minutes', () => {
    expect(formatDuration(42 * 60_000)).toBe('42 min')
    expect(formatDuration(95 * 60_000)).toBe('1 h 35')
  })
})
