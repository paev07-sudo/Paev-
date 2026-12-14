import { useRef, useState } from 'react'
import { Download, Upload, ShieldAlert, Trash2 } from 'lucide-react'
import type { BabyEvent } from '../lib/types'
import { db } from '../lib/db'
import { importBabyTracker } from '../lib/importBabyTracker'
import { readImportFiles } from '../lib/zip'
import { saveSettings, useSettings } from '../lib/settings'
import { parseCsv } from '../lib/importBabyTracker'

export function Settings({ events }: { events: BabyEvent[] }) {
  const s = useSettings()
  const fileRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState('')
  const count = events.filter((e) => !e.deleted).length

  async function onImport(files: FileList | null) {
    if (!files?.length) return
    setStatus('Import en cours…')
    try {
      const read = await readImportFiles(files)
      const r = importBabyTracker(read)
      // On ne remplace pas une entrée déjà présente (modifiée ou supprimée ici) par la version importée
      const existing = new Set((await db.events.bulkGet(r.events.map((e) => e.id))).filter(Boolean).map((e) => e!.id))
      const fresh = r.events.filter((e) => !existing.has(e.id))
      await db.events.bulkPut(fresh)
      // Prénom du bébé lu dans la première colonne
      if (!s.babyName) {
        const first = read.find((f) => f.name.endsWith('.csv'))
        const name = first && parseCsv(first.text)[1]?.[0]?.trim()
        if (name) saveSettings({ babyName: name })
      }
      setStatus(`${fresh.length} entrées importées${existing.size ? `, ${existing.size} déjà présentes` : ''}${r.duplicates ? `, ${r.duplicates} doublons fusionnés` : ''}${r.skipped ? `, ${r.skipped} lignes ignorées` : ''}.`)
    } catch (err) {
      setStatus(`Import impossible : ${(err as Error).message}`)
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  async function onExport() {
    const all = await db.events.toArray()
    const blob = new Blob([JSON.stringify({ version: 1, settings: s, events: all }, null, 1)], { type: 'application/json' })
    const name = `suivi-bebe-${new Date().toISOString().slice(0, 10)}.json`
    const file = new File([blob], name, { type: 'application/json' })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Sauvegarde suivi bébé' }).catch(() => {})
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click()
    }
  }

  async function onWipe() {
    if (!confirm('Effacer toutes les données de ce téléphone ? Cette action est définitive.')) return
    if (!confirm('Vraiment tout effacer ?')) return
    await db.events.clear()
    setStatus('Données effacées.')
  }

  return (
    <div className="space-y-6 px-4 pb-8">
      <h1 className="pt-2 text-[28px] font-bold tracking-tight">Réglages</h1>

      <Group title="Bébé">
        <Row label="Prénom">
          <input value={s.babyName} onChange={(e) => saveSettings({ babyName: e.target.value })} placeholder="Prénom"
            className="w-40 bg-transparent text-right outline-none placeholder:text-white/30" />
        </Row>
        <Row label="Date de naissance">
          <input type="date" value={s.birthDate} onChange={(e) => saveSettings({ birthDate: e.target.value })}
            className="bg-transparent text-right outline-none" />
        </Row>
      </Group>

      <Group title="Données">
        <button onClick={() => fileRef.current?.click()} className="flex w-full items-center gap-3 px-4 py-4 text-left active:bg-white/5">
          <Upload size={20} className="text-indigo-300" />
          <div><p>Importer depuis Baby Tracker</p><p className="text-xs text-white/40">Fichier .zip ou fichiers .csv de l'export</p></div>
        </button>
        <input ref={fileRef} type="file" multiple accept=".zip,.csv,text/csv,application/zip" className="hidden" onChange={(e) => onImport(e.target.files)} />
        <button onClick={onExport} className="flex w-full items-center gap-3 border-t border-white/5 px-4 py-4 text-left active:bg-white/5">
          <Download size={20} className="text-indigo-300" />
          <div><p>Exporter une sauvegarde</p><p className="text-xs text-white/40">{count} entrées sur ce téléphone</p></div>
        </button>
        {status && <p className="border-t border-white/5 px-4 py-3 text-sm text-indigo-200">{status}</p>}
      </Group>

      <Group title="À savoir">
        <div className="flex gap-3 px-4 py-4 text-sm leading-relaxed text-white/70">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-amber-300" />
          <p>
            Cette appli aide à noter et à repérer les habitudes de votre bébé. Les durées, totaux et futures prévisions sont des
            <strong className="text-white"> repères</strong>, jamais des conseils médicaux. Au moindre doute sur la santé, l'alimentation ou
            le sommeil de votre enfant, demandez l'avis de votre pédiatre, de votre sage-femme ou appelez le 144 en cas d'urgence.
          </p>
        </div>
        <div className="border-t border-white/5 px-4 py-3 text-xs text-white/40">
          Version locale : les données restent pour l'instant uniquement sur ce téléphone.
        </div>
      </Group>

      <Group title="Zone sensible">
        <button onClick={onWipe} className="flex w-full items-center gap-3 px-4 py-4 text-left text-rose-300 active:bg-white/5">
          <Trash2 size={20} /> Effacer toutes les données de ce téléphone
        </button>
      </Group>
    </div>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 px-2 text-xs uppercase tracking-wider text-white/40">{title}</h2>
      <div className="overflow-hidden rounded-3xl bg-white/[0.04] ring-1 ring-white/8">{children}</div>
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-h-14 items-center justify-between gap-4 border-b border-white/5 px-4 last:border-0">
      <span>{label}</span>{children}
    </label>
  )
}
