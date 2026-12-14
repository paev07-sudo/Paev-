import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Baby, ChevronDown, HandHeart, Milk, Moon, Sparkles, Sun } from 'lucide-react'
import type { BabyEvent } from '../lib/types'
import { backtest, predictAll, type PredKind, type Prediction } from '../lib/predict'
import { formatClock, formatDuration } from '../lib/time'
import { daySummary } from '../lib/summary'

const STYLE: Record<PredKind, { icon: typeof Sun; text: string; band: string; dot: string; bg: string }> = {
  wake: { icon: Sun, text: 'text-sky-300', band: 'bg-sky-400/35', dot: 'bg-sky-300', bg: 'bg-sky-400/12' },
  soothe: { icon: HandHeart, text: 'text-rose-300', band: 'bg-rose-400/35', dot: 'bg-rose-300', bg: 'bg-rose-400/12' },
  sleep: { icon: Moon, text: 'text-indigo-300', band: 'bg-indigo-400/40', dot: 'bg-indigo-300', bg: 'bg-indigo-400/12' },
  feed: { icon: Milk, text: 'text-amber-300', band: 'bg-amber-400/35', dot: 'bg-amber-300', bg: 'bg-amber-400/12' },
  diaper: { icon: Baby, text: 'text-teal-300', band: 'bg-teal-400/35', dot: 'bg-teal-300', bg: 'bg-teal-400/12' },
}

const CONF: Record<Prediction['confidence'], string> = {
  haute: 'bg-emerald-400/15 text-emerald-300',
  moyenne: 'bg-white/8 text-white/60',
  faible: 'bg-amber-400/12 text-amber-300/90',
}

function inLabel(ts: number, now: number) {
  const d = ts - now
  return d <= 60_000 ? 'maintenant' : `dans ${formatDuration(d)}`
}

export function Forecast({ events, now, babyName }: { events: BabyEvent[]; now: number; babyName: string }) {
  const minute = Math.floor(now / 60_000)
  const preds = useMemo(() => predictAll(events, minute * 60_000), [events, minute])
  const hour = Math.floor(now / 3_600_000)
  const accuracy = useMemo(() => backtest(events, hour * 3_600_000), [events, hour])
  const [open, setOpen] = useState<PredKind | null>(null)

  if (preds.length === 0) {
    return (
      <section className="rounded-[28px] bg-white/[0.05] p-5 ring-1 ring-white/10">
        <Header />
        <p className="mt-3 text-sm text-white/50">
          Pas encore assez de données. Après quelques jours de saisies (ou un import Baby Tracker), les prévisions apparaîtront ici.
        </p>
      </section>
    )
  }

  // Fenêtre de la frise
  const start = now - 20 * 60_000
  const end = Math.min(now + 10 * 3_600_000, Math.max(now + 3 * 3_600_000, ...preds.map((p) => p.to + 20 * 60_000)))
  const pct = (t: number) => `${Math.min(100, Math.max(0, ((t - start) / (end - start)) * 100))}%`
  const ticks: number[] = []
  const step = end - start > 6 * 3_600_000 ? 2 : 1
  const first = new Date(start); first.setMinutes(0, 0, 0); first.setHours(first.getHours() + 1)
  for (let t = first.getTime(); t < end; t += step * 3_600_000) ticks.push(t)

  const rate = (r?: [number, number]) => (r && r[1] >= 5 ? `${Math.round((r[0] / r[1]) * 100)} %` : null)
  const acc = [
    rate(accuracy.wake) && `réveils ${rate(accuracy.wake)}`,
    rate(accuracy.sleep) && `endormissements ${rate(accuracy.sleep)}`,
    rate(accuracy.feed) && `biberons ${rate(accuracy.feed)}`,
  ].filter(Boolean)

  return (
    <section className="overflow-hidden rounded-[28px] bg-gradient-to-b from-white/[0.07] to-white/[0.03] p-5 ring-1 ring-white/10">
      <Header />

      {/* Frise des prochaines heures */}
      <div className="relative mt-4 pb-6">
        <div className="space-y-2.5">
          {preds.map((p) => {
            const s = STYLE[p.kind]
            return (
              <div key={p.kind} className="relative h-3 rounded-full bg-white/[0.05]">
                <motion.div
                  className={`absolute inset-y-0 rounded-full ${s.band}`}
                  style={{ left: pct(p.from), width: `calc(${pct(p.to)} - ${pct(p.from)})` }}
                  initial={{ opacity: 0, scaleX: 0.6 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ duration: 0.5 }}
                />
                <div className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${s.dot} ring-2 ring-[#151829]`} style={{ left: pct(p.likely) }} />
              </div>
            )
          })}
        </div>
        {/* Maintenant */}
        <div className="absolute -top-2 bottom-4 w-0.5 rounded-full bg-white/70" style={{ left: pct(now) }}>
          <motion.span className="absolute -left-[3px] -top-1 size-2 rounded-full bg-white" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        </div>
        {ticks.map((t) => (
          <span key={t} className="tabular absolute bottom-0 -translate-x-1/2 text-[11px] text-white/35" style={{ left: pct(t) }}>
            {new Date(t).getHours()} h
          </span>
        ))}
      </div>

      {/* Détail de chaque prévision */}
      <ul className="mt-2 space-y-2">
        {preds.map((p) => {
          const s = STYLE[p.kind]
          const Icon = s.icon
          const isOpen = open === p.kind
          return (
            <li key={p.kind}>
              <button onClick={() => setOpen(isOpen ? null : p.kind)} className="flex w-full items-start gap-3 rounded-2xl p-2 text-left active:bg-white/5">
                <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${s.bg} ${s.text}`}><Icon size={19} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] text-white/55">{p.title}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] ${CONF[p.confidence]}`}>fiabilité {p.confidence}</span>
                  </div>
                  <p className="tabular text-xl font-semibold leading-tight">
                    {formatClock(p.from)} – {formatClock(p.to)}
                    {p.extra && <span className={`ml-2 text-sm font-medium ${s.text}`}>{p.extra}</span>}
                  </p>
                  <p className="tabular text-xs text-white/45">
                    {p.from <= now ? 'à partir de maintenant' : inLabel(p.from, now)} · plutôt vers {formatClock(p.likely)}
                  </p>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pt-1.5 text-[13px] leading-snug text-white/70">
                        {p.explain} <span className="text-white/40">Basé sur {p.n} situations comparables.</span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
                <ChevronDown size={16} className={`mt-3 shrink-0 text-white/30 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
            </li>
          )
        })}
      </ul>

      <ClaudeSummary preds={preds} events={events} now={now} babyName={babyName} />

      <p className="mt-3 text-[11px] leading-relaxed text-white/35">
        {acc.length > 0 && <>Fiabilité mesurée sur 7 jours (part des fois où la réalité est tombée dans la plage) : {acc.join(' · ')}. </>}
        Repères calculés à partir de ses habitudes, pas un avis médical.
      </p>
    </section>
  )
}

function Header() {
  return (
    <div className="flex items-center gap-2">
      <Sparkles size={18} className="text-indigo-300" />
      <h2 className="text-lg font-semibold">À venir</h2>
      <span className="text-xs text-white/40">appris de ses 14 derniers jours</span>
    </div>
  )
}

type Sampler = ((input: string, opts?: { onText?: (t: { text: string }) => void; modelTier?: string }) => Promise<{ text: string }>) | null

let samplerPromise: Promise<Sampler> | null = null
function getSampler(): Promise<Sampler> {
  const claude = (window as unknown as { claude?: { use(n: string): Promise<unknown> } }).claude
  if (!claude?.use) return Promise.resolve(null)
  samplerPromise ??= claude.use('sample').then((s) => (s as Sampler) ?? null).catch(() => null)
  return samplerPromise
}

/** Résumé en langage naturel rédigé par Claude, à partir des chiffres calculés */
function ClaudeSummary({ preds, events, now, babyName }: { preds: Prediction[]; events: BabyEvent[]; now: number; babyName: string }) {
  const [text, setText] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const available = typeof window !== 'undefined' && !!(window as unknown as { claude?: unknown }).claude
  const busy = useRef(false)
  if (!available) return null

  async function ask() {
    if (busy.current) return
    busy.current = true
    setState('loading'); setText('')
    try {
      const sample = await getSampler()
      if (!sample) throw new Error('indisponible')
      const today = daySummary(events, now)
      const last24 = events
        .filter((e) => !e.deleted && now - e.start <= 24 * 3_600_000)
        .sort((a, b) => a.start - b.start)
        .map((e) => `${formatClock(e.start)} ${e.type}${e.amount ? ' ' + e.amount : ''}${e.diaper ? ' ' + e.diaper : ''}${e.end ? ' → ' + formatClock(e.end) : e.end === null ? ' (en cours)' : ''}`)
        .join('\n')
      const prompt = `Tu aides deux parents qui suivent leur bébé${babyName ? ` (${babyName})` : ''} dans une appli. Il est ${formatClock(now)}.
Voici les prévisions calculées par l'appli (plages probables) :
${preds.map((p) => `- ${p.title} : ${formatClock(p.from)}–${formatClock(p.to)}, plutôt vers ${formatClock(p.likely)} (fiabilité ${p.confidence}). ${p.explain}`).join('\n')}
Aujourd'hui depuis minuit : ${today.bottleMl} ml en ${today.bottles} biberons, ${today.diapers} couches, ${formatDuration(today.sleepMs)} de sommeil.
Entrées des dernières 24 h :
${last24}

Écris en français, en tutoyant, 2 à 3 phrases courtes et chaleureuses : ce qu'il faut anticiper dans les prochaines heures et dans quel ordre, avec un conseil pratique simple (préparer le biberon, calmer l'ambiance…). Utilise uniquement les chiffres ci-dessus, n'en invente aucun. Pas de conseil médical : si quelque chose semble inhabituel, propose seulement d'en parler au pédiatre. Pas de titre, pas de liste.`
      const r = await sample(prompt, { modelTier: 'quick', onText: (t) => setText(t.text) })
      setText(r.text)
      setState('done')
    } catch {
      setState('error')
    } finally {
      busy.current = false
    }
  }

  return (
    <div className="mt-3">
      {state === 'idle' && (
        <motion.button whileTap={{ scale: 0.97 }} onClick={ask}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500/20 text-[15px] font-medium text-indigo-200 ring-1 ring-indigo-300/30">
          <Sparkles size={17} /> Résumé par Claude
        </motion.button>
      )}
      {(state === 'loading' || state === 'done') && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-indigo-500/10 p-4 text-[15px] leading-relaxed text-white/85 ring-1 ring-indigo-300/20">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-indigo-300"><Sparkles size={13} /> Claude</p>
          <p className="whitespace-pre-line">{text || 'Réflexion…'}</p>
          {state === 'done' && (
            <button onClick={ask} className="mt-2 text-xs text-indigo-300 active:opacity-60">Actualiser</button>
          )}
        </motion.div>
      )}
      {state === 'error' && (
        <p className="rounded-2xl bg-white/5 p-3 text-sm text-white/55">
          Claude n'a pas pu répondre pour l'instant. <button onClick={ask} className="text-indigo-300">Réessayer</button>
        </p>
      )}
    </div>
  )
}
