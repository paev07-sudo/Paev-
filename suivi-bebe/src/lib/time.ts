const MIN = 60_000
const HOUR = 60 * MIN

/** « à l'instant », « il y a 12 min », « il y a 2 h 05 », « il y a 3 j » */
export function formatAgo(ts: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - ts)
  if (diff < MIN) return "à l'instant"
  if (diff < HOUR) return `il y a ${Math.floor(diff / MIN)} min`
  if (diff < 48 * HOUR) {
    const h = Math.floor(diff / HOUR)
    const m = Math.floor((diff % HOUR) / MIN)
    return `il y a ${h} h ${String(m).padStart(2, '0')}`
  }
  return `il y a ${Math.floor(diff / (24 * HOUR))} j`
}

/** « 1 h 35 », « 42 min » */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / MIN))
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  return `${h} h ${String(m).padStart(2, '0')}`
}

export function formatClock(ts: number): string {
  return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export function startOfDay(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function formatDayLabel(ts: number, now: number = Date.now()): string {
  const day = startOfDay(ts)
  const today = startOfDay(now)
  if (day === today) return "Aujourd'hui"
  const y = new Date(today)
  y.setDate(y.getDate() - 1)
  if (day === y.getTime()) return 'Hier'
  return new Date(ts).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** Valeur pour <input type="datetime-local"> */
export function toLocalInput(ts: number): string {
  const d = new Date(ts)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export function fromLocalInput(v: string): number {
  return new Date(v).getTime()
}
