import { describe, it, expect } from 'vitest'
import { daySummary, latestByType, refTime, frequentAmounts } from './summary'
import type { BabyEvent } from './types'

const H = 3_600_000
const midnight = new Date(2026, 11, 14).getTime()
const now = midnight + 10 * H
const ev = (p: Partial<BabyEvent>): BabyEvent => ({ id: Math.random().toString(), type: 'bottle', start: now, createdAt: 0, updatedAt: 0, ...p })

describe('summary', () => {
  it('ignore les entrées supprimées pour la dernière entrée', () => {
    const l = latestByType([ev({ start: now - H }), ev({ start: now, deleted: true })], now)
    expect(l.bottle!.start).toBe(now - H)
  })
  it('ignore une entrée saisie dans le futur', () => {
    expect(latestByType([ev({ start: now - H }), ev({ start: now + 2 * H })], now).bottle!.start).toBe(now - H)
  })
  it('le sommeil se mesure depuis le réveil', () => {
    expect(refTime(ev({ type: 'sleep', start: now - 2 * H, end: now - H }))).toBe(now - H)
    expect(refTime(ev({ type: 'sleep', start: now - 2 * H, end: null }))).toBe(now - 2 * H)
  })
  it('totaux du jour, sommeil coupé à minuit et sommeil en cours', () => {
    const s = daySummary([
      ev({ amount: 150, start: midnight + H }),
      ev({ amount: 200, start: midnight - H }), // hier
      ev({ type: 'diaper', diaper: 'wet', start: midnight + 2 * H }),
      ev({ type: 'sleep', start: midnight - 2 * H, end: midnight + 3 * H }), // 3 h aujourd'hui
      ev({ type: 'sleep', start: now - H, end: null }), // 1 h en cours
    ], now)
    expect(s).toEqual({ bottleMl: 150, bottles: 1, diapers: 1, sleepMs: 4 * H })
  })
  it("pour un jour passé, le sommeil qui déborde après minuit n'est pas compté", () => {
    const endOfYesterday = midnight - 1
    const s = daySummary([ev({ type: 'sleep', start: midnight - H, end: midnight + 2 * H })], endOfYesterday)
    expect(Math.round(s.sleepMs / 60_000)).toBe(60)
  })
  it('quantités fréquentes triées', () => {
    const list = [150, 150, 180, 180, 180, 120, 90].map((a, i) => ev({ amount: a, start: i }))
    expect(frequentAmounts(list, 'bottle', 2)).toEqual([150, 180])
  })
})
