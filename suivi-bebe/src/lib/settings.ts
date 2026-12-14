import { useSyncExternalStore } from 'react'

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

export function saveSettings(patch: Partial<Settings>) {
  cache = { ...cache, ...patch }
  localStorage.setItem(KEY, JSON.stringify(cache))
  listeners.forEach((l) => l())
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
