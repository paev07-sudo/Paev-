export type EventType =
  | 'bottle'
  | 'diaper'
  | 'sleep'
  | 'pump'
  | 'solid'
  | 'crying'
  | 'growth'

export type DiaperKind = 'wet' | 'dirty' | 'mixed'
export type PumpSide = 'left' | 'right' | 'both'

/** Une entrée du journal. Les heures sont stockées en millisecondes (Date.now()). */
export interface BabyEvent {
  id: string
  type: EventType
  /** Début (ou heure de l'entrée pour les événements ponctuels) */
  start: number
  /** Fin, pour sommeil et pleurs. null = en cours. */
  end?: number | null
  /** ml pour biberon/tirage, cuillères pour solides */
  amount?: number
  diaper?: DiaperKind
  side?: PumpSide
  food?: string
  heightCm?: number
  weightKg?: number
  headCm?: number
  note?: string
  createdAt: number
  updatedAt: number
  /** Suppression « douce » : on garde la trace pour la future synchro */
  deleted?: boolean
  source?: 'app' | 'import'
}
