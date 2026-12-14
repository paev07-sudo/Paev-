import { Baby, Droplets, Moon, Milk, Utensils, Ruler, Waves } from 'lucide-react'
import type { EventType, DiaperKind, PumpSide } from './types'

export interface Category {
  type: EventType
  label: string
  icon: typeof Baby
  /** Couleur d'accent (classes Tailwind complètes, pour qu'elles soient incluses au build) */
  text: string
  bg: string
  ring: string
  glow: string
  /** Se démarre / s'arrête d'un tap (sommeil, pleurs) */
  toggle?: boolean
}

export const CATEGORIES: Category[] = [
  { type: 'bottle', label: 'Biberon', icon: Milk, text: 'text-amber-300', bg: 'bg-amber-400/12', ring: 'ring-amber-300/30', glow: 'shadow-amber-500/20' },
  { type: 'sleep', label: 'Sommeil', icon: Moon, text: 'text-indigo-300', bg: 'bg-indigo-400/12', ring: 'ring-indigo-300/30', glow: 'shadow-indigo-500/25', toggle: true },
  { type: 'diaper', label: 'Couche', icon: Baby, text: 'text-teal-300', bg: 'bg-teal-400/12', ring: 'ring-teal-300/30', glow: 'shadow-teal-500/20' },
  { type: 'crying', label: 'Pleurs', icon: Waves, text: 'text-rose-300', bg: 'bg-rose-400/12', ring: 'ring-rose-300/30', glow: 'shadow-rose-500/25', toggle: true },
  { type: 'pump', label: 'Tirage', icon: Droplets, text: 'text-sky-300', bg: 'bg-sky-400/12', ring: 'ring-sky-300/30', glow: 'shadow-sky-500/20' },
  { type: 'solid', label: 'Solides', icon: Utensils, text: 'text-lime-300', bg: 'bg-lime-400/12', ring: 'ring-lime-300/30', glow: 'shadow-lime-500/20' },
  { type: 'growth', label: 'Croissance', icon: Ruler, text: 'text-fuchsia-300', bg: 'bg-fuchsia-400/12', ring: 'ring-fuchsia-300/30', glow: 'shadow-fuchsia-500/20' },
]

export const CAT: Record<EventType, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.type, c])) as Record<EventType, Category>

export const DIAPER_LABEL: Record<DiaperKind, string> = { wet: 'Mouillée', dirty: 'Selle', mixed: 'Mixte' }
export const SIDE_LABEL: Record<PumpSide, string> = { left: 'Gauche', right: 'Droit', both: 'Les deux' }
