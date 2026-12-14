import { useMemo, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import type { BabyEvent, DiaperKind, EventType, PumpSide } from '../lib/types'
import { CAT, DIAPER_LABEL, SIDE_LABEL } from '../lib/categories'
import { addEvent, deleteEvent, restoreEvent, updateEvent } from '../lib/store'
import { fromLocalInput, toLocalInput } from '../lib/time'
import { frequentAmounts } from '../lib/summary'
import { useToast } from './Toast'

export interface SheetTarget { type: EventType; existing?: BabyEvent }

const DEFAULT_AMOUNT: Partial<Record<EventType, number>> = { bottle: 150, pump: 100, solid: 3 }
const STEP: Partial<Record<EventType, number>> = { bottle: 10, pump: 10, solid: 1 }

export function EventSheet({ target, events, onClose }: { target: SheetTarget; events: BabyEvent[]; onClose: () => void }) {
  const { type, existing } = target
  const cat = CAT[type]
  const toast = useToast()
  const isEdit = !!existing

  const last = useMemo(
    () => events.filter((e) => e.type === type && !e.deleted).sort((a, b) => b.start - a.start)[0],
    [events, type],
  )
  const chips = useMemo(() => frequentAmounts(events, type), [events, type])
  const recentFoods = useMemo(() => {
    const s = new Set<string>()
    for (const e of [...events].sort((a, b) => b.start - a.start)) if (e.type === 'solid' && e.food && !e.deleted) s.add(e.food)
    return [...s].slice(0, 6)
  }, [events])

  const [start, setStart] = useState(toLocalInput(existing?.start ?? Date.now()))
  const [end, setEnd] = useState(existing?.end ? toLocalInput(existing.end) : '')
  const [amount, setAmount] = useState<number>(existing?.amount ?? last?.amount ?? DEFAULT_AMOUNT[type] ?? 0)
  const [diaper, setDiaper] = useState<DiaperKind | undefined>(existing?.diaper)
  const [side, setSide] = useState<PumpSide | undefined>(existing?.side ?? last?.side)
  const [food, setFood] = useState(existing?.food ?? '')
  const [height, setHeight] = useState(existing?.heightCm?.toString() ?? '')
  const [weight, setWeight] = useState(existing?.weightKg?.toString() ?? '')
  const [head, setHead] = useState(existing?.headCm?.toString() ?? '')
  const [note, setNote] = useState(existing?.note ?? '')
  const [showNote, setShowNote] = useState(!!existing?.note)
  const [error, setError] = useState('')

  const parseNum = (s: string) => { const n = Number(s.replace(',', '.')); return s.trim() && Number.isFinite(n) ? n : undefined }

  async function save(override?: Partial<BabyEvent>) {
    const startTs = fromLocalInput(start)
    if (!Number.isFinite(startTs)) return setError("L'heure n'est pas valide.")
    const data: Partial<BabyEvent> = { start: startTs, note: note.trim() || undefined }
    if (type === 'bottle' || type === 'pump' || type === 'solid') {
      if (!(amount > 0) && type !== 'solid') return setError('Indique une quantité.')
      data.amount = amount || undefined
    }
    if (type === 'pump') data.side = side
    if (type === 'solid') {
      if (!food.trim()) return setError("Indique l'aliment.")
      data.food = food.trim()
    }
    if (type === 'diaper') data.diaper = override?.diaper ?? diaper
    if (type === 'diaper' && !data.diaper) return setError('Choisis le type de couche.')
    if (type === 'sleep' || type === 'crying') {
      const endTs = end ? fromLocalInput(end) : null
      if (endTs != null && endTs < startTs) return setError('La fin doit être après le début.')
      data.end = endTs
    }
    if (type === 'growth') {
      data.heightCm = parseNum(height); data.weightKg = parseNum(weight); data.headCm = parseNum(head)
      if (data.heightCm == null && data.weightKg == null && data.headCm == null) return setError('Indique au moins une mesure.')
    }
    if (isEdit) {
      await updateEvent(existing!.id, data)
      toast({ text: 'Modifié' })
    } else {
      const ev = await addEvent({ type, ...data } as BabyEvent)
      toast({ text: `${cat.label} noté`, action: { label: 'Annuler', run: () => deleteEvent(ev.id) } })
    }
    navigator.vibrate?.(10)
    onClose()
  }

  async function remove() {
    await deleteEvent(existing!.id)
    toast({ text: 'Supprimé', action: { label: 'Annuler', run: () => restoreEvent(existing!.id) } })
    onClose()
  }

  const step = STEP[type] ?? 1
  const unit = type === 'solid' ? 'cuill.' : 'ml'
  const Icon = cat.icon

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 pt-1">
        <div className={`grid size-11 place-items-center rounded-2xl ${cat.bg} ${cat.text}`}><Icon size={22} /></div>
        <h2 className="text-xl font-semibold">{isEdit ? `Modifier · ${cat.label}` : cat.label}</h2>
      </div>

      {(type === 'bottle' || type === 'pump' || type === 'solid') && (
        <div className="space-y-4">
          {type === 'solid' && (
            <Field label="Aliment">
              <input value={food} onChange={(e) => setFood(e.target.value)} placeholder="ex. Carotte, pomme de terre"
                className="w-full rounded-2xl bg-white/6 px-4 py-3.5 text-lg outline-none ring-1 ring-white/10 focus:ring-lime-300/50" />
              {recentFoods.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentFoods.map((f) => <Chip key={f} active={food === f} onClick={() => setFood(f)}>{f}</Chip>)}
                </div>
              )}
            </Field>
          )}
          <div className="flex items-center justify-between rounded-3xl bg-white/5 p-3 ring-1 ring-white/8">
            <RoundBtn onClick={() => setAmount((a) => Math.max(0, a - step))} label="Moins"><Minus /></RoundBtn>
            <motion.div key={amount} initial={{ scale: 0.92, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
              <span className={`tabular text-5xl font-bold ${cat.text}`}>{amount}</span>
              <span className="ml-1.5 text-lg text-white/50">{unit}</span>
            </motion.div>
            <RoundBtn onClick={() => setAmount((a) => a + step)} label="Plus"><Plus /></RoundBtn>
          </div>
          {chips.length > 0 && type !== 'solid' && (
            <div className="flex flex-wrap justify-center gap-2">
              {chips.map((v) => <Chip key={v} active={amount === v} onClick={() => setAmount(v)}>{v} ml</Chip>)}
            </div>
          )}
          {type === 'pump' && (
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(SIDE_LABEL) as PumpSide[]).map((s) => (
                <Chip key={s} big active={side === s} onClick={() => setSide(side === s ? undefined : s)}>{SIDE_LABEL[s]}</Chip>
              ))}
            </div>
          )}
        </div>
      )}

      {type === 'diaper' && (
        <div className="grid grid-cols-3 gap-3">
          {(Object.keys(DIAPER_LABEL) as DiaperKind[]).map((d) => (
            <motion.button whileTap={{ scale: 0.94 }} key={d}
              onClick={() => (isEdit ? setDiaper(d) : save({ diaper: d }))}
              className={`flex h-28 flex-col items-center justify-center gap-2 rounded-3xl text-lg font-semibold ring-1 transition-colors ${
                diaper === d ? 'bg-teal-400/25 ring-teal-300/60 text-teal-100' : 'bg-white/6 ring-white/10'}`}>
              <span className="text-3xl">{d === 'wet' ? '💧' : d === 'dirty' ? '💩' : '💧💩'}</span>
              {DIAPER_LABEL[d]}
            </motion.button>
          ))}
        </div>
      )}

      {type === 'growth' && (
        <div className="grid grid-cols-3 gap-3">
          <NumField label="Taille (cm)" value={height} onChange={setHeight} />
          <NumField label="Poids (kg)" value={weight} onChange={setWeight} />
          <NumField label="Tête (cm)" value={head} onChange={setHead} />
        </div>
      )}

      <div className="space-y-3">
        <Field label={type === 'sleep' ? 'Endormi à' : type === 'crying' ? 'Début' : 'Heure'}>
          <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)}
            className="w-full rounded-2xl bg-white/6 px-4 text-lg outline-none ring-1 ring-white/10" />
        </Field>
        {(type === 'sleep' || type === 'crying') && (
          <Field label={type === 'sleep' ? 'Réveillé à' : 'Fin'}>
            {end ? (
              <div className="flex gap-2">
                <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)}
                  className="min-w-0 flex-1 rounded-2xl bg-white/6 px-4 text-lg outline-none ring-1 ring-white/10" />
                <Chip onClick={() => setEnd('')}>En cours</Chip>
              </div>
            ) : (
              <Chip big onClick={() => setEnd(toLocalInput(Date.now()))}>En cours · indiquer la fin</Chip>
            )}
          </Field>
        )}
        {showNote ? (
          <Field label="Note">
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2}
              className="w-full rounded-2xl bg-white/6 px-4 py-3 text-base outline-none ring-1 ring-white/10" />
          </Field>
        ) : (
          <button className="text-sm text-white/50 active:opacity-60" onClick={() => setShowNote(true)}>+ Ajouter une note</button>
        )}
      </div>

      {error && <p className="text-sm text-rose-300">{error}</p>}

      {(type !== 'diaper' || isEdit) && (
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => save()}
          className="h-16 w-full rounded-3xl bg-indigo-500 text-lg font-semibold text-white shadow-lg shadow-indigo-500/30 active:bg-indigo-600">
          Enregistrer
        </motion.button>
      )}
      {isEdit && (
        <button onClick={remove} className="flex w-full items-center justify-center gap-2 py-2 text-rose-300 active:opacity-60">
          <Trash2 size={18} /> Supprimer
        </button>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-sm text-white/50">{label}</span>{children}</label>
}

function NumField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)}
        className="tabular w-full rounded-2xl bg-white/6 px-3 py-3.5 text-center text-xl outline-none ring-1 ring-white/10 focus:ring-fuchsia-300/50" />
    </Field>
  )
}

export function Chip({ children, active, onClick, big }: { children: ReactNode; active?: boolean; onClick: () => void; big?: boolean }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={onClick}
      className={`rounded-full ring-1 transition-colors ${big ? 'h-12 px-4 text-base w-full' : 'px-4 py-2 text-[15px]'} ${
        active ? 'bg-indigo-500/30 ring-indigo-300/60 text-white' : 'bg-white/6 ring-white/10 text-white/80'}`}>
      {children}
    </motion.button>
  )
}

function RoundBtn({ children, onClick, label }: { children: ReactNode; onClick: () => void; label: string }) {
  return (
    <motion.button whileTap={{ scale: 0.88 }} onClick={onClick} aria-label={label}
      className="grid size-16 place-items-center rounded-full bg-white/8 ring-1 ring-white/10 active:bg-white/15">
      {children}
    </motion.button>
  )
}
