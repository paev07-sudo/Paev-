import type { BabyEvent, DiaperKind } from './types'

/** Découpe un CSV simple (gère les guillemets, le BOM et les fins de ligne Windows). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  const t = text.replace(/^﻿/, '')
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (inQuotes) {
      if (c === '"') {
        if (t[i + 1] === '"') { field += '"'; i++ } else inQuotes = false
      } else field += c
    } else if (c === '"') inQuotes = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++
      row.push(field); field = ''
      if (row.some((f) => f.trim() !== '')) rows.push(row)
      row = []
    } else field += c
  }
  row.push(field)
  if (row.some((f) => f.trim() !== '')) rows.push(row)
  return rows
}

/** « 13.12.26 19:50 » -> timestamp (heure locale) */
export function parseBtDate(s: string): number | null {
  const m = s.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})\s+(\d{1,2}):(\d{2})$/)
  if (!m) return null
  const [, d, mo, y, h, mi] = m
  const year = y.length === 2 ? 2000 + Number(y) : Number(y)
  return new Date(year, Number(mo) - 1, Number(d), Number(h), Number(mi)).getTime()
}

function num(s: string | undefined): number | undefined {
  if (s == null || s.trim() === '') return undefined
  const n = Number(s.trim().replace(',', '.'))
  return Number.isFinite(n) ? n : undefined
}

function note(s: string | undefined): string | undefined {
  const v = s?.trim()
  return v ? v : undefined
}

const DIAPER: Record<string, DiaperKind> = { 'Mouillée': 'wet', 'Sale': 'dirty', 'Mixte': 'mixed' }

export type FileKind = 'formula' | 'diaper' | 'sleep' | 'growth' | 'supplement' | 'other_activity' | 'pump'

export function detectKind(filename: string): FileKind | null {
  const n = filename.toLowerCase()
  if (n.includes('formula')) return 'formula'
  if (n.includes('diaper')) return 'diaper'
  if (n.includes('sleep')) return 'sleep'
  if (n.includes('growth')) return 'growth'
  if (n.includes('supplement')) return 'supplement'
  if (n.includes('other_activity')) return 'other_activity'
  if (n.includes('pump')) return 'pump'
  return null
}

export interface ImportResult {
  events: BabyEvent[]
  skipped: number
  /** Lignes en double dans l'export, fusionnées */
  duplicates: number
  unknownFiles: string[]
}

/**
 * Transforme les fichiers CSV exportés par Baby Tracker en entrées.
 * Les identifiants sont déterministes : réimporter le même fichier ne crée pas de doublons.
 */
export function importBabyTracker(files: { name: string; text: string }[], now: number = Date.now()): ImportResult {
  const events: BabyEvent[] = []
  const unknownFiles: string[] = []
  let skipped = 0

  for (const f of files) {
    const kind = detectKind(f.name)
    if (!kind) { unknownFiles.push(f.name); continue }
    const rows = parseCsv(f.text).slice(1) // en-tête
    // Pour le sommeil : l'entrée la plus récente avec une durée de 0 est un sommeil en cours
    let latestSleepStart = -Infinity
    if (kind === 'sleep') {
      for (const r of rows) { const t = parseBtDate(r[1] ?? ''); if (t != null && t > latestSleepStart) latestSleepStart = t }
    }

    for (const r of rows) {
      const start = parseBtDate(r[1] ?? '')
      if (start == null) { skipped++; continue }
      const base = { start, createdAt: now, updatedAt: now, source: 'import' as const }
      const id = (t: string) => `bt-${t}-${start}`

      switch (kind) {
        case 'formula': {
          const amount = num(r[2])
          if (amount == null) { skipped++; break }
          events.push({ ...base, id: id('bottle'), type: 'bottle', amount, note: note(r[3]) })
          break
        }
        case 'diaper': {
          const d = DIAPER[(r[2] ?? '').trim()]
          if (!d) { skipped++; break }
          events.push({ ...base, id: id('diaper'), type: 'diaper', diaper: d, note: note(r[3]) })
          break
        }
        case 'sleep': {
          const minutes = num(r[2]) ?? 0
          const ongoing = minutes === 0 && start === latestSleepStart
          events.push({
            ...base, id: id('sleep'), type: 'sleep',
            end: ongoing ? null : start + minutes * 60_000,
            note: note(r[3]),
          })
          break
        }
        case 'growth': {
          events.push({
            ...base, id: id('growth'), type: 'growth',
            heightCm: num(r[2]), weightKg: num(r[3]), headCm: num(r[4]), note: note(r[5]),
          })
          break
        }
        case 'supplement': {
          // Colonnes : Autres aliments, Quantité, Unité, Note. Dans l'export, « Unité » contient
          // le nombre de cuillères (ex. 4 pour « 4 cuillère »).
          events.push({
            ...base, id: id('solid'), type: 'solid',
            food: note(r[2]) ?? 'Aliment', amount: num(r[4]) ?? num(r[3]), note: note(r[5]),
          })
          break
        }
        case 'other_activity': {
          const label = (r[2] ?? '').trim()
          const minutes = num(r[3]) ?? 0
          if (/colique|pleur/i.test(label)) {
            events.push({ ...base, id: id('crying'), type: 'crying', end: start + minutes * 60_000, note: note(r[4]) ?? label })
          } else skipped++
          break
        }
        case 'pump': {
          const amount = num(r[2])
          events.push({ ...base, id: id('pump'), type: 'pump', amount, note: note(r[3]) })
          break
        }
      }
    }
  }
  // Deux entrées identiques (même type, même minute) : on n'en garde qu'une
  const unique = new Map<string, BabyEvent>()
  let duplicates = 0
  for (const e of events) { if (unique.has(e.id)) duplicates++; unique.set(e.id, e) }
  return { events: [...unique.values()], skipped, duplicates, unknownFiles }
}
