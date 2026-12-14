import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import type { BabyEvent, EventType } from '../lib/types'
import { CAT, CATEGORIES } from '../lib/categories'
import { describeDetail, describeTime } from '../lib/describe'
import { formatDayLabel, startOfDay } from '../lib/time'
import { daySummary } from '../lib/summary'
import { formatDuration } from '../lib/time'
import { Chip } from './EventSheet'

export function Journal({ events, now, onEdit }: { events: BabyEvent[]; now: number; onEdit: (e: BabyEvent) => void }) {
  const [filter, setFilter] = useState<EventType | null>(null)
  const [days, setDays] = useState(7)

  const groups = useMemo(() => {
    const visible = events.filter((e) => !e.deleted && (!filter || e.type === filter)).sort((a, b) => b.start - a.start)
    const map = new Map<number, BabyEvent[]>()
    for (const e of visible) {
      const d = startOfDay(e.start)
      if (!map.has(d)) map.set(d, [])
      map.get(d)!.push(e)
    }
    return [...map.entries()]
  }, [events, filter])

  const shown = groups.slice(0, days)

  return (
    <div className="pb-6">
      <h1 className="px-4 pt-2 text-[28px] font-bold tracking-tight">Journal</h1>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        <div className="shrink-0"><Chip active={!filter} onClick={() => setFilter(null)}>Tout</Chip></div>
        {CATEGORIES.map((c) => (
          <div key={c.type} className="shrink-0"><Chip active={filter === c.type} onClick={() => setFilter(c.type)}>{c.label}</Chip></div>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="mt-16 px-8 text-center text-white/40">Aucune entrée pour l'instant. Note un biberon depuis l'accueil, ou importe ton historique dans Réglages.</p>
      )}

      <div className="mt-2 space-y-6 px-4">
        {shown.map(([day, list]) => {
          const sum = daySummary(events, Math.min(now, day + 86_399_999))
          return (
            <section key={day}>
              <div className="sticky top-0 z-10 -mx-4 bg-[#0b0d17]/85 px-4 py-2 backdrop-blur">
                <h2 className="text-base font-semibold capitalize">{formatDayLabel(day, now)}</h2>
                {!filter && <p className="tabular text-xs text-white/40">{sum.bottleMl} ml · {plural(sum.bottles, 'biberon')} · {plural(sum.diapers, 'couche')} · {formatDuration(sum.sleepMs)} de sommeil</p>}
              </div>
              <ul className="mt-1 overflow-hidden rounded-3xl bg-white/[0.04] ring-1 ring-white/8">
                {list.map((e) => {
                  const c = CAT[e.type]
                  const Icon = c.icon
                  return (
                    <motion.li key={e.id} layout whileTap={{ backgroundColor: 'rgba(255,255,255,0.06)' }} onClick={() => onEdit(e)}
                      className="flex items-center gap-3 border-b border-white/5 px-4 py-3 last:border-0">
                      <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${c.bg} ${c.text}`}><Icon size={19} /></div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px]"><span className="font-medium">{c.label}</span> <span className="text-white/60">{describeDetail(e, now)}</span></p>
                        {e.note && <p className="truncate text-xs text-white/40">{e.note}</p>}
                      </div>
                      <span className="tabular shrink-0 text-sm text-white/50">{describeTime(e)}</span>
                    </motion.li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
      {groups.length > days && (
        <div className="mt-6 px-4"><Chip big onClick={() => setDays((d) => d + 7)}>Voir les jours précédents</Chip></div>
      )}
    </div>
  )
}

const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`
