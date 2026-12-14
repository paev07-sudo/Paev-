import { describe, it, expect } from 'vitest'
import { importBabyTracker, parseBtDate, parseCsv } from './importBabyTracker'

describe('parseBtDate', () => {
  it('lit le format jj.mm.aa hh:mm en heure locale', () => {
    const t = parseBtDate('13.12.26 19:50')!
    const d = new Date(t)
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 13, 19, 50])
  })
  it('refuse une date invalide', () => expect(parseBtDate('hier')).toBeNull())
})

describe('parseCsv', () => {
  it('gère BOM, guillemets et virgules dans les notes', () => {
    expect(parseCsv('﻿a,b\r\n1,"x, y"\n')).toEqual([['a', 'b'], ['1', 'x, y']])
  })
})

describe('importBabyTracker', () => {
  const files = [
    { name: 'Bebe_formula.csv', text: '﻿Bébé,Heure,Quantité (ml),Note\nBebe,13.12.26 19:50,200\nBebe,13.12.26 16:35,110,petit\n' },
    { name: 'Bebe_diaper.csv', text: 'Bébé,Heure,État,Note\nBebe,13.12.26 22:20,Mouillée\nBebe,13.12.26 09:30,Mixte,note\nBebe,12.12.26 09:30,Sale\n' },
    { name: 'Bebe_sleep.csv', text: 'Bébé,Heure,Durée(minutes),Note\nBebe,13.12.26 22:30,0\nBebe,13.12.26 14:14,135\n' },
    { name: 'Bebe_growth.csv', text: 'Bébé,Heure,Taille (cm),Poids (kg),Périmètre crânien (cm),Note\nBebe,06.10.26 23:01,60,6.4,\n' },
    { name: 'Bebe_supplement.csv', text: 'Bébé,Heure,Autres aliments,Quantité,Unité,Note\nBebe,01.12.26 11:45,Légumes,1,4,note\n' },
    { name: 'Bebe_other_activity.csv', text: 'Bébé,Heure,Autres activités,Durée(minutes),Note\nBebe,23.10.26 01:30,Colique,40\n' },
    { name: 'notes.txt', text: '' },
  ]
  const r = importBabyTracker(files, 0)
  const by = (t: string) => r.events.filter((e) => e.type === t)

  it('importe les biberons en ml avec la note', () => {
    expect(by('bottle').map((e) => e.amount)).toEqual([200, 110])
    expect(by('bottle')[1].note).toBe('petit')
  })
  it('convertit les 3 états de couche', () => {
    expect(by('diaper').map((e) => e.diaper)).toEqual(['wet', 'mixed', 'dirty'])
  })
  it('le sommeil le plus récent à 0 min est en cours, les autres ont une fin', () => {
    const [ongoing, done] = by('sleep')
    expect(ongoing.end).toBeNull()
    expect(done.end! - done.start).toBe(135 * 60_000)
  })
  it('croissance avec tour de tête manquant', () => {
    expect(by('growth')[0]).toMatchObject({ heightCm: 60, weightKg: 6.4, headCm: undefined })
  })
  it('solides en cuillères, colique en pleurs de 40 min', () => {
    expect(by('solid')[0]).toMatchObject({ food: 'Légumes', amount: 4 })
    const c = by('crying')[0]
    expect(c.end! - c.start).toBe(40 * 60_000)
  })
  it('identifiants stables pour éviter les doublons', () => {
    const again = importBabyTracker(files, 999)
    expect(again.events.map((e) => e.id)).toEqual(r.events.map((e) => e.id))
    expect(new Set(r.events.map((e) => e.id)).size).toBe(r.events.length)
  })
  it('fusionne deux entrées du même type à la même minute', () => {
    const d = importBabyTracker([{ name: 'x_sleep.csv', text: 'B,H,D\nI,10.11.26 18:35,114\nI,10.11.26 18:35,115\nI,11.11.26 18:35,50\n' }])
    expect(d.events).toHaveLength(2)
    expect(d.duplicates).toBe(1)
  })
  it('signale les fichiers inconnus', () => expect(r.unknownFiles).toEqual(['notes.txt']))
})
