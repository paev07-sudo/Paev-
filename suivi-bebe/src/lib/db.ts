import Dexie, { type EntityTable } from 'dexie'
import type { BabyEvent } from './types'

export const db = new Dexie('suivi-bebe') as Dexie & {
  events: EntityTable<BabyEvent, 'id'>
}

db.version(1).stores({
  events: 'id, type, start, [type+start], updatedAt',
})

export function newId(): string {
  return crypto.randomUUID()
}

export async function addEvent(e: Omit<BabyEvent, 'id' | 'createdAt' | 'updatedAt'>) {
  const now = Date.now()
  const ev: BabyEvent = { ...e, id: newId(), createdAt: now, updatedAt: now, source: e.source ?? 'app' }
  await db.events.add(ev)
  return ev
}

export async function updateEvent(id: string, patch: Partial<BabyEvent>) {
  await db.events.update(id, { ...patch, updatedAt: Date.now() })
}

export async function deleteEvent(id: string) {
  await db.events.update(id, { deleted: true, updatedAt: Date.now() })
}

export async function restoreEvent(id: string) {
  await db.events.update(id, { deleted: false, updatedAt: Date.now() })
}
