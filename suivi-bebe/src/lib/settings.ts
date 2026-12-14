import { useSyncExternalStore } from 'react'
import { onCloudSettings, saveCloudSettings } from './store'

export interface Settings {
  babyName: string
  /** AAAA-MM-JJ */
  birthDate: string
}

const KEY = 'suivi-bebe:settings'
const DEFAULTS: Settings = { babyName: '', birthDate: '' }
const listeners = new Set<() => void>()
let cache: Settings = load()

function load(): Settings {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return DEFAULTS }
}

function apply(next: Settings) {
  cache = next
  try { localStorage.setItem(KEY, JSON.stringify(cache)) } catch { /* stockage indisponible */ }
  listeners.forEach((l) => l())
}

// Réglages partagés entre les deux téléphones quand la base Claude est active
onCloudSettings((d) => {
  const next = { ...cache }
  if (typeof d.babyName === 'string') next.babyName = d.babyName
  if (typeof d.birthDate === 'string') next.birthDate = d.birthDate
  apply(next)
})

let saveTimer: ReturnType<typeof setTimeout> | undefined
export function saveSettings(patch: Partial<Settings>) {
  apply({ ...cache, ...patch })
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => saveCloudSettings({ ...cache }), 800)
}

export function useSettings(): Settings {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => cache)
}

/** « 4 mois et 2 sem. » */
export function formatAge(birthDate: string, now = new Date()): string {
  if (!birthDate) return ''
  const b = new Date(birthDate + 'T00:00:00')
  if (isNaN(b.getTime()) || b > now) return ''
  let months = (now.getFullYear() - b.getFullYear()) * 12 + now.getMonth() - b.getMonth()
  if (now.getDate() < b.getDate()) months--
  const anchor = new Date(b); anchor.setMonth(b.getMonth() + months)
  const days = Math.floor((now.getTime() - anchor.getTime()) / 86_400_000)
  const weeks = Math.floor(days / 7)
  if (months <= 0) return weeks > 0 ? `${weeks} sem.` : `${days} j`
  return weeks > 0 ? `${months} mois et ${weeks} sem.` : `${months} mois`
}
