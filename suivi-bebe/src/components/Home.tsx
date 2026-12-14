import { motion } from 'motion/react'
import { MoreHorizontal } from 'lucide-react'
import type { BabyEvent, EventType } from '../lib/types'
import { CATEGORIES, CAT, type Category } from '../lib/categories'
import { daySummary, latestByType, refTime } from '../lib/summary'
import { describeDetail } from '../lib/describe'
import { formatAgo, formatClock, formatDuration } from '../lib/time'
import { formatAge, useSettings } from '../lib/settings'
import { Forecast } from './Forecast'
import { NextUp } from './NextUp'

interface Props {
  events: BabyEvent[]
  now: number
  onOpen: (type: EventType) => void
  onToggle: (type: EventType) => void
}

export function Home({ events, now, onOpen, onToggle }: Props) {
  const { babyName, birthDate } = useSettings()
  const latest = latestByType(events, now)
  const today = daySummary(events, now)
  const sleeping = latest.sleep?.end === null
  const hour = new Date(now).getHours()
  const greeting = hour < 6 ? 'Bonne nuit' : hour < 18 ? 'Bonjour' : 'Bonsoir'

  return (
    <div className="space-y-5 px-4 pb-6">
      <header className="pt-2">
        <p className="text-sm text-white/45">{greeting}</p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight">
          {babyName || 'Mon bébé'}
          {birthDate && <span className="ml-2 text-base font-medium text-white/40">{formatAge(birthDate, new Date(now))}</span>}
        </h1>
      </header>

      <NextUp events={events} now={now} onTap={() => document.getElementById('forecast')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />


      <SleepHero cat={CAT.sleep} ev={latest.sleep} sleeping={sleeping} now={now} onToggle={() => onToggle('sleep')} onMore={() => onOpen('sleep')} />

      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.filter((c) => c.type !== 'sleep').map((c, i) => (
          <Tile key={c.type} cat={c} ev={latest[c.type]} now={now} index={i}
            onTap={() => (c.toggle ? onToggle(c.type) : onOpen(c.type))}
            onMore={c.toggle ? () => onOpen(c.type) : undefined} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-3xl bg-white/[0.04] p-3 ring-1 ring-white/8">
        <Stat label="Lait" value={`${today.bottleMl}`} unit="ml" sub={`${today.bottles} biberon${today.bottles > 1 ? 's' : ''}`} />
        <Stat label="Sommeil" value={formatDuration(today.sleepMs)} sub="depuis minuit" />
        <Stat label="Couches" value={`${today.diapers}`} sub="aujourd'hui" />
      </div>

      <div id="forecast" className="scroll-mt-4"><Forecast events={events} now={now} babyName={babyName} /></div>

      <p className="px-2 text-center text-xs leading-relaxed text-white/30">
        Cette appli sert à noter et à repérer des habitudes. Elle ne remplace pas l'avis d'un pédiatre ou d'une sage-femme.
      </p>
    </div>
  )
}

function Stat({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub?: string }) {
  return (
    <div className="text-center">
      <p className="text-[11px] uppercase tracking-wide text-white/40">{label}</p>
      <p className="tabular mt-0.5 text-xl font-semibold">{value}{unit && <span className="ml-0.5 text-sm text-white/50">{unit}</span>}</p>
      {sub && <p className="text-[11px] text-white/35">{sub}</p>}
    </div>
  )
}

function SleepHero({ cat, ev, sleeping, now, onToggle, onMore }: {
  cat: Category; ev?: BabyEvent; sleeping: boolean; now: number; onToggle: () => void; onMore: () => void
}) {
  const Icon = cat.icon
  return (
    <motion.div whileTap={{ scale: 0.98 }} onClick={onToggle} role="button"
      className={`relative overflow-hidden rounded-[28px] p-5 ring-1 transition-colors duration-500 ${
        sleeping ? 'bg-gradient-to-br from-indigo-600/40 to-violet-700/30 ring-indigo-300/40 shadow-2xl shadow-indigo-600/30' : 'bg-white/[0.05] ring-white/10'}`}>
      {sleeping && (
        <motion.div className="absolute -right-10 -top-10 size-40 rounded-full bg-indigo-400/20 blur-2xl"
          animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />
      )}
      <MoreBtn onClick={onMore} />
      <div className="relative flex items-center gap-4">
        <div className={`grid size-14 place-items-center rounded-2xl ${cat.bg} ${cat.text}`}><Icon size={28} /></div>
        <div className="min-w-0">
          <p className="text-sm text-white/55">{sleeping ? 'Dort depuis' : ev ? 'Éveillé depuis' : 'Sommeil'}</p>
          <p className="tabular text-3xl font-bold tracking-tight">
            {ev ? formatDuration(now - (sleeping ? ev.start : refTime(ev))) : '—'}
          </p>
          {ev && <p className="text-sm text-white/45">{sleeping ? `Endormi à ${formatClock(ev.start)}` : `Réveillé à ${formatClock(refTime(ev))} · dernier sommeil ${describeDetail(ev, now)}`}</p>}
        </div>
      </div>
      <div className={`relative mt-4 flex h-14 items-center justify-center rounded-2xl text-lg font-semibold ${
        sleeping ? 'bg-amber-300 text-amber-950' : 'bg-indigo-500 text-white'}`}>
        {sleeping ? '☀️  Il se réveille' : '🌙  Il s’endort'}
      </div>
    </motion.div>
  )
}

function Tile({ cat, ev, now, index, onTap, onMore }: {
  cat: Category; ev?: BabyEvent; now: number; index: number; onTap: () => void; onMore?: () => void
}) {
  const Icon = cat.icon
  const ongoing = cat.toggle && ev?.end === null
  return (
    <motion.div role="button" onClick={onTap}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}
      whileTap={{ scale: 0.95 }}
      className={`relative flex min-h-36 flex-col justify-between rounded-[26px] p-4 ring-1 ${
        ongoing ? `${cat.bg} ${cat.ring} shadow-xl ${cat.glow}` : 'bg-white/[0.05] ring-white/10'}`}>
      {onMore && <MoreBtn onClick={onMore} />}
      <div className={`grid size-11 place-items-center rounded-2xl ${cat.bg} ${cat.text}`}>
        {ongoing ? (
          <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }}><Icon size={22} /></motion.span>
        ) : <Icon size={22} />}
      </div>
      <div>
        <p className="text-[15px] font-semibold">{cat.label}</p>
        <p className={`tabular text-sm ${ev ? 'text-white/70' : 'text-white/35'}`}>
          {ongoing ? `en cours · ${formatDuration(now - ev!.start)}` : ev ? formatAgo(refTime(ev), now) : cat.toggle ? 'Tap pour démarrer' : 'Pas encore noté'}
        </p>
        {ev && !ongoing && <p className="truncate text-xs text-white/40">{describeDetail(ev, now)} · {formatClock(ev.start)}</p>}
      </div>
    </motion.div>
  )
}

function MoreBtn({ onClick }: { onClick: () => void }) {
  return (
    <button aria-label="Saisie détaillée" onClick={(e) => { e.stopPropagation(); onClick() }}
      className="absolute right-2 top-2 z-10 grid size-10 place-items-center rounded-full text-white/40 active:bg-white/10">
      <MoreHorizontal size={20} />
    </button>
  )
}
