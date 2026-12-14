/**
 * Stockage des entrées.
 *
 * - Dans Claude (artifact) : base partagée fournie par Claude, synchronisée
 *   entre tous les appareils qui ouvrent la page. Une fiche par mois
 *   (`months/2026-12`) contient les entrées du mois, rangées par identifiant.
 * - Ailleurs (navigateur, PWA) : IndexedDB, sur l'appareil uniquement.
 */
import { useSyncExternalStore } from 'react'
import { liveQuery } from 'dexie'
import { db as local, newId } from './db'
import type { BabyEvent } from './types'

export type Backend = 'loading' | 'cloud' | 'local'

interface State {
  backend: Backend
  events: BabyEvent[]
  /** Message à afficher si la base partagée ne répond pas */
  warning: string
}

let state: State = { backend: 'loading', events: [], warning: '' }
const listeners = new Set<() => void>()
function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export function useStore(): State {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)
}
export function getState() { return state }

// ---------------------------------------------------------------- base Claude

/* Types minimaux de la base fournie par Claude */
interface Snap { id: string; exists: boolean; data(): Record<string, unknown> | undefined; metadata: { fromCache: boolean } }
interface DocRef {
  set(d: Record<string, unknown>): Promise<void>
  update(d: Record<string, unknown>): Promise<void>
  delete(): Promise<void>
  onSnapshot(next: (s: Snap) => void, err?: (e: { code: string }) => void): () => void
}
interface CloudDb {
  doc(p: string): DocRef
  collection(p: string): { onSnapshot(next: (s: { docs: Snap[]; metadata: { fromCache: boolean } }) => void, err?: (e: { code: string; message: string }) => void): () => void }
}

let cloud: CloudDb | null = null
/** Mois existants dans la base (pour savoir s'il faut créer la fiche) */
let cloudMonths = new Map<string, Record<string, BabyEvent | null>>()
const settingsListeners = new Set<(s: Record<string, unknown>) => void>()

export function monthKey(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** Les écritures sur une même fiche se font l'une après l'autre */
const queues = new Map<string, Promise<unknown>>()
function enqueue<T>(key: string, job: () => Promise<T>): Promise<T> {
  const prev = queues.get(key) ?? Promise.resolve()
  const next = prev.catch(() => {}).then(job)
  queues.set(key, next)
  return next
}

const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

/** Ajoute ou remplace des entrées dans la fiche d'un mois, sans toucher aux autres */
function writeMonth(key: string, entries: Record<string, BabyEvent | null>) {
  return enqueue(key, async () => {
    const ref = cloud!.doc(`months/${key}`)
    const body = { events: clean(entries) }
    if (cloudMonths.has(key)) {
      await ref.update(body)
    } else {
      try { await ref.update(body) } catch { await ref.set(body) }
    }
    cloudMonths.set(key, { ...(cloudMonths.get(key) ?? {}), ...entries })
  })
}

function flatten(docs: Snap[]): BabyEvent[] {
  const out: BabyEvent[] = []
  cloudMonths = new Map()
  for (const d of docs) {
    const ev = (d.data()?.events ?? {}) as Record<string, BabyEvent | null>
    cloudMonths.set(d.id, ev)
    for (const e of Object.values(ev)) if (e && typeof e === 'object' && e.id) out.push(e)
  }
  return out
}

function startCloud(db: CloudDb) {
  cloud = db
  set({ backend: 'cloud' })
  const timer = setTimeout(() => set({ warning: 'Connexion lente : les données affichées ne sont peut-être pas à jour.' }), 10_000)
  db.collection('months').onSnapshot(
    (snap) => {
      set({ events: flatten(snap.docs), ...(snap.metadata.fromCache ? {} : { warning: '' }) })
      if (!snap.metadata.fromCache) clearTimeout(timer)
    },
    (e) => { clearTimeout(timer); set({ warning: `Base indisponible (${e.code}). Rouvre la page plus tard.` }) },
  )
  db.doc('meta/settings').onSnapshot((s) => {
    const d = s.exists ? s.data() ?? {} : {}
    settingsListeners.forEach((l) => l(d))
  }, () => {})
}

// ---------------------------------------------------------------- appareil

function startLocal() {
  set({ backend: 'local' })
  liveQuery(() => local.events.toArray()).subscribe({
    next: (events) => set({ events }),
    error: () => set({ warning: "Impossible d'enregistrer sur cet appareil." }),
  })
}

// ---------------------------------------------------------------- démarrage

export async function initStore() {
  const claude = (window as unknown as { claude?: { use(n: string): Promise<unknown> } }).claude
  if (!claude?.use) return startLocal()
  const db = (await Promise.race([
    claude.use('db').catch(() => null),
    new Promise((r) => setTimeout(() => r(null), 20_000)),
  ])) as CloudDb | null
  if (db) startCloud(db)
  else startLocal()
}

export function onCloudSettings(l: (s: Record<string, unknown>) => void) {
  settingsListeners.add(l)
  return () => settingsListeners.delete(l)
}
export async function saveCloudSettings(s: Record<string, unknown>) {
  if (cloud) await enqueue('meta', () => cloud!.doc('meta/settings').set(clean(s)))
}

// ---------------------------------------------------------------- opérations

function find(id: string) { return state.events.find((e) => e.id === id) }

export async function addEvent(e: Omit<BabyEvent, 'id' | 'createdAt' | 'updatedAt'>) {
  const now = Date.now()
  const ev: BabyEvent = { ...e, id: newId(), createdAt: now, updatedAt: now, source: e.source ?? 'app' }
  if (cloud) {
    set({ events: [...state.events, ev] }) // affichage immédiat
    await writeMonth(monthKey(ev.start), { [ev.id]: ev })
  } else await local.events.add(ev)
  return ev
}

export async function updateEvent(id: string, patch: Partial<BabyEvent>) {
  if (!cloud) return void (await local.events.update(id, { ...patch, updatedAt: Date.now() }))
  const cur = find(id)
  if (!cur) return
  const next: BabyEvent = { ...cur, ...patch, updatedAt: Date.now() }
  set({ events: state.events.map((e) => (e.id === id ? next : e)) })
  const from = monthKey(cur.start)
  const to = monthKey(next.start)
  await writeMonth(to, { [id]: next })
  if (from !== to) await writeMonth(from, { [id]: null })
}

export const deleteEvent = (id: string) => updateEvent(id, { deleted: true })
export const restoreEvent = (id: string) => updateEvent(id, { deleted: false })

/** Importe des entrées en ignorant celles déjà présentes. */
export async function importEvents(list: BabyEvent[]): Promise<{ added: number; existing: number }> {
  const known = new Set(state.events.map((e) => e.id))
  if (!cloud) {
    const found = await local.events.bulkGet(list.map((e) => e.id))
    found.forEach((e) => e && known.add(e.id))
  }
  const fresh = list.filter((e) => !known.has(e.id))
  if (cloud) {
    const byMonth = new Map<string, Record<string, BabyEvent>>()
    for (const e of fresh) {
      const k = monthKey(e.start)
      if (!byMonth.has(k)) byMonth.set(k, {})
      byMonth.get(k)![e.id] = e
    }
    for (const [k, entries] of byMonth) await writeMonth(k, entries)
  } else await local.events.bulkPut(fresh)
  return { added: fresh.length, existing: list.length - fresh.length }
}

export async function clearAll() {
  if (cloud) {
    for (const k of [...cloudMonths.keys()]) await enqueue(k, () => cloud!.doc(`months/${k}`).delete())
    cloudMonths = new Map()
    set({ events: [] })
  } else await local.events.clear()
}
