import type { BabyEvent } from './types'
import { CAT, DIAPER_LABEL, SIDE_LABEL } from './categories'
import { formatClock, formatDuration } from './time'

const fr = (n: number, d = 1) => n.toLocaleString('fr-FR', { maximumFractionDigits: d })

/** Détail court d'une entrée : « 180 ml », « Mixte », « 1 h 35 »… */
export function describeDetail(e: BabyEvent, now = Date.now()): string {
  switch (e.type) {
    case 'bottle': return e.amount ? `${e.amount} ml` : ''
    case 'pump': return [e.amount ? `${e.amount} ml` : '', e.side ? SIDE_LABEL[e.side] : ''].filter(Boolean).join(' · ')
    case 'diaper': return e.diaper ? DIAPER_LABEL[e.diaper] : ''
    case 'sleep':
    case 'crying': return e.end == null ? `en cours · ${formatDuration(now - e.start)}` : formatDuration(e.end - e.start)
    case 'solid': return [e.food, e.amount ? `${fr(e.amount)} cuillère${e.amount > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')
    case 'growth': return [
      e.heightCm != null ? `${fr(e.heightCm)} cm` : '',
      e.weightKg != null ? `${fr(e.weightKg, 2)} kg` : '',
      e.headCm != null ? `tête ${fr(e.headCm)} cm` : '',
    ].filter(Boolean).join(' · ')
  }
}

export function describeTime(e: BabyEvent): string {
  if ((e.type === 'sleep' || e.type === 'crying') && e.end) return `${formatClock(e.start)} → ${formatClock(e.end)}`
  return formatClock(e.start)
}

export function describeTitle(e: BabyEvent): string {
  return CAT[e.type].label
}
