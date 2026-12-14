import type { BabyEvent, EventType } from './types'
import { startOfDay } from './time'

/** Dernière entrée de chaque catégorie (hors supprimées). */
export function latestByType(events: BabyEvent[], now: number = Date.now()): Partial<Record<EventType, BabyEvent>> {
  const out: Partial<Record<EventType, BabyEvent>> = {}
  for (const e of events) {
    // Une entrée saisie dans le futur (erreur d'heure) n'est pas « la dernière »
    if (e.deleted || e.start > now + 60_000) continue
    const cur = out[e.type]
    if (!cur || e.start > cur.start) out[e.type] = e
  }
  return out
}

/** Moment de référence pour « il y a X » : fin du dernier sommeil (le réveil), sinon début. */
export function refTime(e: BabyEvent): number {
  return (e.type === 'sleep' || e.type === 'crying') && e.end ? e.end : e.start
}

export interface DaySummary { bottleMl: number; bottles: number; diapers: number; sleepMs: number }

/** Totaux du jour ; le sommeil à cheval sur minuit est compté pour la partie du jour. */
export function daySummary(events: BabyEvent[], now: number): DaySummary {
  const from = startOfDay(now)
  const s: DaySummary = { bottleMl: 0, bottles: 0, diapers: 0, sleepMs: 0 }
  for (const e of events) {
    if (e.deleted) continue
    if (e.type === 'sleep') {
      const end = Math.min(e.end ?? now, now)
      const a = Math.max(e.start, from)
      if (end > a) s.sleepMs += end - a
      continue
    }
    if (e.start < from || e.start > now) continue
    if (e.type === 'bottle') { s.bottles++; s.bottleMl += e.amount ?? 0 }
    if (e.type === 'diaper') s.diapers++
  }
  return s
}

/** Les quantités les plus fréquentes des 30 derniers biberons, pour les raccourcis. */
export function frequentAmounts(events: BabyEvent[], type: EventType, n = 4): number[] {
  const recent = events.filter((e) => e.type === type && !e.deleted && e.amount).sort((a, b) => b.start - a.start).slice(0, 30)
  const count = new Map<number, number>()
  for (const e of recent) count.set(e.amount!, (count.get(e.amount!) ?? 0) + 1)
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v]) => v).sort((a, b) => a - b)
}
