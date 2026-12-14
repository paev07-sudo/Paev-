import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Home as HomeIcon, ListOrdered, Settings as SettingsIcon } from 'lucide-react'
import { addEvent, updateEvent, deleteEvent, useStore } from './lib/store'
import type { EventType } from './lib/types'
import { CAT } from './lib/categories'
import { latestByType } from './lib/summary'
import { formatDuration } from './lib/time'
import { useNow } from './lib/useNow'
import { Home } from './components/Home'
import { Journal } from './components/Journal'
import { Settings } from './components/Settings'
import { Sheet } from './components/Sheet'
import { EventSheet, type SheetTarget } from './components/EventSheet'
import { ToastProvider, useToast } from './components/Toast'

type Tab = 'home' | 'journal' | 'settings'

export default function App() {
  return <ToastProvider><Shell /></ToastProvider>
}

function Shell() {
  const [tab, setTab] = useState<Tab>('home')
  const [sheet, setSheet] = useState<SheetTarget | null>(null)
  const { events, backend, warning } = useStore()
  const now = useNow()
  const toast = useToast()

  /** Sommeil et pleurs : un tap démarre, un tap arrête. */
  async function toggle(type: EventType) {
    const cur = latestByType(events)[type]
    const label = CAT[type].label
    navigator.vibrate?.(12)
    if (cur && cur.end === null) {
      const end = Date.now()
      await updateEvent(cur.id, { end })
      toast({
        text: type === 'sleep' ? `Réveil noté · ${formatDuration(end - cur.start)} de sommeil` : `${label} terminés · ${formatDuration(end - cur.start)}`,
        action: { label: 'Annuler', run: () => updateEvent(cur.id, { end: null }) },
      })
    } else {
      const ev = await addEvent({ type, start: Date.now(), end: null })
      toast({
        text: type === 'sleep' ? 'Bonne nuit 🌙 sommeil démarré' : `${label} : chrono démarré`,
        action: { label: 'Annuler', run: () => deleteEvent(ev.id) },
      })
    }
  }

  return (
    <div className="bg-app flex h-full flex-col">
      <main className="pt-safe flex-1 overflow-y-auto">
        {warning && <p className="mx-4 mb-2 rounded-2xl bg-amber-400/15 px-4 py-2 text-sm text-amber-200 ring-1 ring-amber-300/30">{warning}</p>}
        {backend === 'loading' ? (
          <div className="grid h-[60dvh] place-items-center text-white/40">Chargement…</div>
        ) : (
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            {tab === 'home' && <Home events={events} now={now} onOpen={(type) => setSheet({ type })} onToggle={toggle} />}
            {tab === 'journal' && <Journal events={events} now={now} onEdit={(e) => setSheet({ type: e.type, existing: e })} />}
            {tab === 'settings' && <Settings events={events} backend={backend} />}
          </motion.div>
        </AnimatePresence>
        )}
      </main>

      <nav className="pb-safe border-t border-white/8 bg-[#0b0d17]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md">
          <NavBtn active={tab === 'home'} onClick={() => setTab('home')} icon={<HomeIcon size={24} />} label="Accueil" />
          <NavBtn active={tab === 'journal'} onClick={() => setTab('journal')} icon={<ListOrdered size={24} />} label="Journal" />
          <NavBtn active={tab === 'settings'} onClick={() => setTab('settings')} icon={<SettingsIcon size={24} />} label="Réglages" />
        </div>
      </nav>

      <Sheet open={!!sheet} onClose={() => setSheet(null)}>
        {sheet && <EventSheet key={sheet.existing?.id ?? sheet.type} target={sheet} events={events} onClose={() => setSheet(null)} />}
      </Sheet>
    </div>
  )
}

function NavBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className={`flex flex-1 flex-col items-center gap-0.5 pt-2 pb-1 text-[11px] transition-colors ${active ? 'text-indigo-300' : 'text-white/40'}`}>
      {icon}{label}
    </button>
  )
}
