import { useMemo } from 'react'
import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import type { BabyEvent } from '../lib/types'
import { predictAll } from '../lib/predict'
import { formatClock, formatDuration } from '../lib/time'

/** Bandeau en haut de l'accueil : la prochaine chose à prévoir */
export function NextUp({ events, now, onTap }: { events: BabyEvent[]; now: number; onTap: () => void }) {
  const minute = Math.floor(now / 60_000)
  const next = useMemo(() => predictAll(events, minute * 60_000)[0], [events, minute])
  if (!next) return null
  const when = next.from <= now ? "dès maintenant" : `dans ${formatDuration(next.from - now)}`
  return (
    <motion.button onClick={onTap} whileTap={{ scale: 0.98 }} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
      className="flex w-full items-center gap-3 rounded-2xl bg-indigo-500/12 px-4 py-3 text-left ring-1 ring-indigo-300/25">
      <Sparkles size={18} className="shrink-0 text-indigo-300" />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] text-indigo-200/80">{next.title} · {when}</span>
        <span className="tabular block text-[17px] font-semibold">{formatClock(next.from)} – {formatClock(next.to)}</span>
      </span>
      <span className="text-xs text-white/40">Voir tout</span>
    </motion.button>
  )
}
