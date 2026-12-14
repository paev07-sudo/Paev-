import { describe, it, expect } from 'vitest'
import { predictAll, wquantile, backtest } from './predict'
import type { BabyEvent } from './types'

const MIN = 60_000, H = 60 * MIN, DAY = 24 * H
let n = 0
const ev = (p: Partial<BabyEvent>): BabyEvent => ({ id: String(n++), type: 'sleep', start: 0, createdAt: 0, updatedAt: 0, ...p })
const day0 = new Date(2026, 11, 1).getTime()

/** Un bébé très régulier : sieste 13 h–14 h 30, sieste 17 h–17 h 45, nuit 21 h–3 h, biberons toutes les 3 h 30 */
function regularBaby(days: number) {
  const out: BabyEvent[] = []
  for (let d = 0; d < days; d++) {
    const b = day0 + d * DAY
    out.push(ev({ start: b + 13 * H, end: b + 14.5 * H }))
    out.push(ev({ start: b + 17 * H, end: b + 17.75 * H }))
    out.push(ev({ start: b + 21 * H, end: b + 27 * H }))
    out.push(ev({ start: b + 27.25 * H, end: b + 31 * H })) // 3 h 15 - 7 h
    for (const h of [7.5, 11, 14.5, 18, 21.5]) out.push(ev({ type: 'bottle', start: b + h * H, amount: 180 }))
    for (const h of [7.6, 11.1, 14.6, 18.1, 21.6]) out.push(ev({ type: 'diaper', start: b + h * H, diaper: 'wet' }))
  }
  return out
}

describe('wquantile', () => {
  it('médiane pondérée', () => {
    expect(wquantile([1, 2, 3], [1, 1, 1], 0.5)).toBe(2)
    expect(wquantile([1, 2, 3], [0.1, 0.1, 5], 0.5)).toBe(3)
  })
})

describe('predictAll', () => {
  const data = regularBaby(10)
  const today = day0 + 10 * DAY

  it("éveillé à 15 h : sieste prévue vers 17 h, moment d'apaiser juste avant", () => {
    const evs = [...data, ev({ start: today + 13 * H, end: today + 14.5 * H })]
    const p = predictAll(evs, today + 15 * H)
    const sleep = p.find((x) => x.kind === 'sleep')!
    expect(new Date(sleep.likely).getHours()).toBe(17)
    expect(sleep.title).toBe('Sieste probable')
    const soothe = p.find((x) => x.kind === 'soothe')!
    expect(soothe.from).toBeLessThan(sleep.likely)
    expect(sleep.confidence).toBe('haute')
  })

  it('endormi à 21 h : réveil vers 3 h, biberon et couche repoussés au réveil', () => {
    const evs = [...data, ev({ type: 'bottle', start: today + 21.5 * H, amount: 180 }), ev({ start: today + 21 * H, end: null })]
    const now = today + 22 * H
    const p = predictAll(evs, now)
    const wake = p.find((x) => x.kind === 'wake')!
    expect(Math.round((wake.likely - (today + 21 * H)) / H)).toBe(6)
    const feed = p.find((x) => x.kind === 'feed')!
    expect(feed.from).toBeGreaterThanOrEqual(wake.from)
    expect(feed.explain).toMatch(/réveil/)
    expect(feed.extra).toBe('≈ 180 ml')
    expect(p.find((x) => x.kind === 'sleep')).toBeUndefined()
  })

  it('sommeil plus long que d’habitude : « d’un moment à l’autre », confiance faible', () => {
    const evs = [...data, ev({ start: today + 13 * H, end: null })]
    const p = predictAll(evs, today + 16 * H)
    const wake = p.find((x) => x.kind === 'wake')!
    expect(wake.from).toBe(today + 16 * H)
    expect(wake.confidence).toBe('faible')
  })

  it('il dort et le biberon est en retard : prévu au réveil, pas maintenant', () => {
    const evs = [...data, ev({ type: 'bottle', start: today + 14.5 * H, amount: 180 }), ev({ start: today + 21 * H, end: null })]
    const now = today + 23 * H
    const feed = predictAll(evs, now).find((x) => x.kind === 'feed')!
    expect(feed.from).toBeGreaterThan(now + H)
  })

  it('réveil en pleine nuit : « Rendormissement probable »', () => {
    const evs = [...data, ev({ start: today + 21 * H, end: today + 27 * H })]
    const p = predictAll(evs, today + 27 * H + 5 * MIN)
    expect(p.find((x) => x.kind === 'sleep')!.title).toBe('Rendormissement probable')
  })

  it('pas assez de données : aucune prévision inventée', () => {
    expect(predictAll([ev({ start: day0, end: day0 + H })], day0 + 2 * H)).toEqual([])
  })

  it('précision mesurée élevée pour un bébé régulier', () => {
    const r = backtest(data, day0 + 10 * DAY)
    expect(r.wake![1]).toBeGreaterThan(10)
    expect(r.wake![0] / r.wake![1]).toBeGreaterThan(0.8)
    expect(r.feed![0] / r.feed![1]).toBeGreaterThan(0.8)
  })
})
