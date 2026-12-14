/**
 * Prévisions à partir des habitudes du bébé.
 *
 * Tout est calculé ici, de façon reproductible : pas d'IA pour les chiffres.
 * Principe : pour chaque question (« quand va-t-il se réveiller ? »), on regarde
 * les situations passées les plus proches (même moment de la journée, jours récents
 * comptés davantage) et on en tire une plage probable (20e à 80e centile).
 */
import type { BabyEvent } from './types'
import { formatClock, formatDuration } from './time'

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

export type PredKind = 'wake' | 'sleep' | 'soothe' | 'feed' | 'diaper'
export type Confidence = 'haute' | 'moyenne' | 'faible'

export interface Prediction {
  kind: PredKind
  title: string
  from: number
  to: number
  likely: number
  explain: string
  confidence: Confidence
  /** Nombre de situations passées utilisées */
  n: number
  extra?: string
}

interface Sample { at: number; value: number }

const hourOf = (ts: number) => { const d = new Date(ts); return d.getHours() + d.getMinutes() / 60 }
const circ = (a: number, b: number) => { const d = Math.abs(a - b) % 24; return Math.min(d, 24 - d) }
const isNightHour = (h: number) => h >= 19 || h < 6

/** Situations passées comparables : même heure (± fenêtre élargie si trop peu), 14 derniers jours */
export function similar(samples: Sample[], refTs: number, now: number, minN = 6): { values: number[]; weights: number[]; window: number } {
  const recent = samples.filter((s) => s.at < now && now - s.at <= 14 * DAY)
  const h = hourOf(refTs)
  for (const window of [1.5, 3, 6, 12]) {
    const pick = recent.filter((s) => circ(hourOf(s.at), h) <= window)
    if (pick.length >= minN || window === 12) {
      return {
        values: pick.map((s) => s.value),
        // Les jours récents comptent davantage (un jour d'écart = poids x 0,85)
        weights: pick.map((s) => Math.pow(0.85, (now - s.at) / DAY)),
        window,
      }
    }
  }
  return { values: [], weights: [], window: 12 }
}

export function wquantile(values: number[], weights: number[], q: number): number {
  const idx = values.map((_, i) => i).sort((a, b) => values[a] - values[b])
  const total = weights.reduce((a, b) => a + b, 0)
  let acc = 0
  for (const i of idx) {
    acc += weights[i]
    if (acc >= q * total) return values[i]
  }
  return values[idx[idx.length - 1]]
}

function confidence(n: number, q20: number, q50: number, q80: number): Confidence {
  const spread = q50 > 0 ? (q80 - q20) / q50 : 9
  if (n >= 8 && spread < 0.7) return 'haute'
  if (n >= 4 && spread < 1.4) return 'moyenne'
  return 'faible'
}

const around = (ts: number) => {
  const h = new Date(ts).getHours()
  return `${h} h`
}

/** Plage à partir de l'instant `base` + durées typiques */
function range(base: number, s: { values: number[]; weights: number[] }) {
  const q20 = wquantile(s.values, s.weights, 0.2)
  const q50 = wquantile(s.values, s.weights, 0.5)
  const q80 = wquantile(s.values, s.weights, 0.8)
  return { q20, q50, q80, from: base + q20, likely: base + q50, to: base + q80 }
}

/** Ramène une plage dépassée à « d'un moment à l'autre » */
function clampToNow(r: { from: number; likely: number; to: number }, now: number) {
  if (r.to < now) return { from: now, likely: now + 10 * MIN, to: now + 30 * MIN, overdue: true }
  return { from: Math.max(r.from, now), likely: Math.max(r.likely, now), to: r.to, overdue: false }
}

export interface Data {
  sleeps: BabyEvent[] // terminés, triés
  ongoing?: BabyEvent
  bottles: BabyEvent[]
  diapers: BabyEvent[]
  crying: BabyEvent[]
}

export function prepare(events: BabyEvent[], now: number): Data {
  const live = events.filter((e) => !e.deleted && e.start <= now).sort((a, b) => a.start - b.start)
  const sleepsAll = live.filter((e) => e.type === 'sleep')
  const ongoing = [...sleepsAll].reverse().find((e) => e.end == null)
  return {
    sleeps: sleepsAll.filter((e) => e.end != null && e.end <= now && e.end - e.start >= 10 * MIN),
    ongoing: ongoing && ongoing === sleepsAll[sleepsAll.length - 1] ? ongoing : undefined,
    bottles: live.filter((e) => e.type === 'bottle'),
    diapers: live.filter((e) => e.type === 'diaper'),
    crying: live.filter((e) => e.type === 'crying'),
  }
}

/** Intervalles entre entrées successives (bornés pour ignorer les oublis de saisie) */
function intervals(list: BabyEvent[], minGap: number, maxGap: number): Sample[] {
  const out: Sample[] = []
  for (let i = 1; i < list.length; i++) {
    const gap = list[i].start - list[i - 1].start
    if (gap >= minGap && gap <= maxGap) out.push({ at: list[i - 1].start, value: gap })
  }
  return out
}

function wakeWindows(sleeps: BabyEvent[]): Sample[] {
  const out: Sample[] = []
  for (let i = 1; i < sleeps.length; i++) {
    const gap = sleeps[i].start - sleeps[i - 1].end!
    if (gap >= 10 * MIN && gap <= 6 * HOUR) out.push({ at: sleeps[i - 1].end!, value: gap })
  }
  return out
}

export function predictWake(d: Data, now: number): Prediction | null {
  const s = d.ongoing
  if (!s) return null
  const samples = d.sleeps.map((x) => ({ at: x.start, value: x.end! - x.start }))
  const sim = similar(samples, s.start, now)
  if (sim.values.length < 3) return null
  const r = range(s.start, sim)
  const c = clampToNow(r, now)
  const night = isNightHour(hourOf(s.start))
  return {
    kind: 'wake', title: 'Réveil probable', ...c, n: sim.values.length,
    confidence: c.overdue ? 'faible' : confidence(sim.values.length, r.q20, r.q50, r.q80),
    explain: c.overdue
      ? `Il dort déjà plus longtemps que d'habitude (${formatDuration(now - s.start)}) : réveil possible d'un moment à l'autre.`
      : `Quand il s'endort vers ${around(s.start)}, ${night ? 'sa nuit dure' : 'sa sieste dure'} en général ${formatDuration(r.q50)} (souvent entre ${formatDuration(r.q20)} et ${formatDuration(r.q80)}).`,
  }
}

export function predictSleep(d: Data, now: number): Prediction | null {
  if (d.ongoing) return null
  const last = d.sleeps[d.sleeps.length - 1]
  if (!last || now - last.end! > 8 * HOUR) return null
  const sim = similar(wakeWindows(d.sleeps), last.end!, now)
  if (sim.values.length < 3) return null
  const r = range(last.end!, sim)
  const c = clampToNow(r, now)
  const h = hourOf(c.likely)
  const title = h >= 18.5 && h < 23.5 ? 'Coucher probable' : h >= 23.5 || h < 6 ? 'Rendormissement probable' : 'Sieste probable'
  return {
    kind: 'sleep', title, ...c, n: sim.values.length,
    confidence: c.overdue ? 'faible' : confidence(sim.values.length, r.q20, r.q50, r.q80),
    explain: c.overdue
      ? `Il est éveillé depuis ${formatDuration(now - last.end!)}, plus que d'habitude : il devrait bientôt avoir besoin de dormir.`
      : `Après un réveil vers ${around(last.end!)}, il se rendort en général au bout de ${formatDuration(r.q50)} d'éveil (souvent entre ${formatDuration(r.q20)} et ${formatDuration(r.q80)}).`,
  }
}

/** Moment d'apaiser : juste avant la fenêtre de sommeil, quand la fatigue monte */
export function predictSoothe(d: Data, sleep: Prediction | null, now: number): Prediction | null {
  if (!sleep) return null
  const from = Math.max(now, sleep.from - 20 * MIN)
  const to = Math.max(from + 15 * MIN, sleep.likely)
  let explain = `Pour l'aider à s'endormir dans sa fenêtre habituelle, commence à calmer le jeu vers ${formatClock(from)} : lumière douce, moins de bruit, bercement.`
  // Pics de pleurs, si assez de pleurs ont été notés
  const recentCry = d.crying.filter((c) => now - c.start <= 14 * DAY)
  if (recentCry.length >= 5) {
    const byHour = new Array(24).fill(0)
    recentCry.forEach((c) => byHour[new Date(c.start).getHours()]++)
    const peak = byHour.indexOf(Math.max(...byHour))
    explain += ` Ses pleurs sont souvent notés vers ${peak} h.`
  }
  return { kind: 'soothe', title: "Moment d'apaiser", from, to, likely: from, n: sleep.n, confidence: sleep.confidence, explain }
}

function predictInterval(
  kind: 'feed' | 'diaper', list: BabyEvent[], d: Data, wake: Prediction | null, now: number,
  minGap: number, maxGap: number,
): Prediction | null {
  const last = list[list.length - 1]
  if (!last || now - last.start > 12 * HOUR) return null
  const sim = similar(intervals(list, minGap, maxGap), last.start, now)
  if (sim.values.length < 3) return null
  const r = range(last.start, sim)
  let c = clampToNow(r, now)
  const label = kind === 'feed' ? 'biberon' : 'change'
  let explain = c.overdue
    ? `Le dernier ${label} date de ${formatDuration(now - last.start)}, plus que d'habitude.`
    : `En général ${formatDuration(r.q50)} entre deux ${kind === 'feed' ? 'biberons' : 'changes'} à ce moment de la journée (souvent entre ${formatDuration(r.q20)} et ${formatDuration(r.q80)}).`
  // S'il dort, le repas ou la couche viendra plutôt au réveil
  let followsWake = false
  if (wake && (c.overdue || c.likely < wake.likely)) {
    followsWake = true
    c = { from: wake.from, likely: wake.likely + 10 * MIN, to: wake.to + 20 * MIN, overdue: false }
    explain = `Il dort : ${kind === 'feed' ? 'le prochain biberon viendra' : 'la prochaine couche sera'} sûrement à son réveil. ${explain}`
  }
  let extra: string | undefined
  if (kind === 'feed') {
    const week = list.filter((b) => b.amount && now - b.start <= 7 * DAY)
    let amounts = week.filter((b) => circ(hourOf(b.start), hourOf(c.likely)) <= 3)
    if (amounts.length < 3) amounts = week
    if (amounts.length >= 3) {
      const med = wquantile(amounts.map((b) => b.amount!), amounts.map((b) => Math.pow(0.85, (now - b.start) / DAY)), 0.5)
      extra = `≈ ${Math.round(med / 10) * 10} ml`
    }
  }
  return {
    kind, title: kind === 'feed' ? 'Prochain biberon' : 'Prochaine couche', ...c, n: sim.values.length, extra,
    // Calé sur le réveil : pas plus fiable que la prévision du réveil
    confidence: c.overdue ? 'faible' : followsWake ? wake!.confidence : confidence(sim.values.length, r.q20, r.q50, r.q80), explain,
  }
}

export function predictAll(events: BabyEvent[], now: number): Prediction[] {
  const d = prepare(events, now)
  const wake = predictWake(d, now)
  const sleep = predictSleep(d, now)
  const soothe = predictSoothe(d, sleep, now)
  const feed = predictInterval('feed', d.bottles, d, wake, now, 30 * MIN, 8 * HOUR)
  const diaper = predictInterval('diaper', d.diapers, d, wake, now, 30 * MIN, 10 * HOUR)
  return [wake, soothe, sleep, feed, diaper].filter((p): p is Prediction => !!p).sort((a, b) => a.from - b.from)
}

/**
 * Précision mesurée : on rejoue les 7 derniers jours comme si on ne connaissait
 * que le passé, et on regarde si la réalité est tombée dans la plage annoncée.
 */
export function backtest(events: BabyEvent[], now: number): { wake?: [number, number]; sleep?: [number, number]; feed?: [number, number] } {
  const all = events.filter((e) => !e.deleted).sort((a, b) => a.start - b.start)
  const sleeps = all.filter((e) => e.type === 'sleep' && e.end && e.end - e.start >= 10 * MIN && now - e.start <= 7 * DAY && e.end <= now)
  const bottles = all.filter((e) => e.type === 'bottle' && now - e.start <= 7 * DAY)
  const res: { wake?: [number, number]; sleep?: [number, number]; feed?: [number, number] } = {}
  const before = (t: number) => all.filter((e) => e.start < t).map((e) => (e.end && e.end > t ? { ...e, end: null } : e))

  let hit = 0, tot = 0
  for (const s of sleeps) {
    const t = s.start + MIN
    const p = predictWake(prepare(before(t), t), t)
    if (!p) continue
    tot++; if (s.end! >= p.from && s.end! <= p.to) hit++
  }
  if (tot) res.wake = [hit, tot]

  hit = 0; tot = 0
  for (let i = 1; i < sleeps.length; i++) {
    const t = sleeps[i - 1].end! + MIN
    if (sleeps[i].start <= t) continue
    const p = predictSleep(prepare(before(t), t), t)
    if (!p) continue
    tot++; if (sleeps[i].start >= p.from && sleeps[i].start <= p.to) hit++
  }
  if (tot) res.sleep = [hit, tot]

  hit = 0; tot = 0
  for (let i = 1; i < bottles.length; i++) {
    const t = bottles[i - 1].start + MIN
    const d = prepare(before(t), t)
    const p = predictInterval('feed', d.bottles, d, null, t, 30 * MIN, 8 * HOUR)
    if (!p) continue
    tot++; if (bottles[i].start >= p.from && bottles[i].start <= p.to) hit++
  }
  if (tot) res.feed = [hit, tot]
  return res
}
