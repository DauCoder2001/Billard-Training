/**
 * Die Seite Workouts: die mitgelieferten Workouts in ihren Gruppen, darunter
 * die eigenen. Mitgelieferte lassen sich nur starten - geaendert werden sie
 * im Code (seed/workouts.ts).
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useApp } from '@/app/store'
import { db } from '@/data/db'
import { DEFAULT_SETTINGS } from '@/data/repositories/settings'
import type { Workout } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import { WorkoutsPage, naechsterSfaTeil } from './WorkoutsPage'
import { BUILTIN_WORKOUTS } from '@/data/seed/workouts'
import { SFA_BADGES, type SfaLevelResult } from '@/domain/sfa'
import { seedShots } from '@/data/seed/drills'

const ORT = { pfad: '/workouts' }

const EIGENES: Workout = {
  id: 'w1',
  name: 'Aufwärmen',
  description: 'Erst locker.\n\nDann schneller.',
  entries: [{ shotId: 'gibt-es-nicht', attempts: 5 }],
  createdAt: 0,
  updatedAt: 0,
}

/** Die Namen der Karten eines Abschnitts, in ihrer Reihenfolge. */
function karten(abschnitt: HTMLElement): string[] {
  return [...abschnitt.querySelectorAll('.card > strong')].map((s) => s.textContent ?? '')
}

beforeEach(async () => {
  await frischeDatenbank()
  await db.workouts.add(EIGENES)
  await db.players.add({ id: 'p1', name: 'Spieler', color: '#e8b530', skillRatings: {}, createdAt: 0 })
  useApp.setState({ settings: { ...DEFAULT_SETTINGS, activePlayerId: 'p1' }, ready: true, error: null })
})

describe('Die Seite Workouts', () => {
  it('zeigt die SFA-Teile, die weiteren und die eigenen Workouts in eigenen Abschnitten', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    const eigene = screen.getByRole('region', { name: 'Eigene Workouts' })
    expect(karten(sfa)).toEqual(['SFA-Teil 0', 'SFA-Teil 1', 'SFA-Teil 2', 'SFA-Teil 3'])
    expect(karten(weitere)).toEqual([
      'Referenz-Linien',
      'Banden-Systeme',
      'Safe-Sicherheitsspiel',
      'Technik-Level 0',
      'Technik-Level 1',
      'Technik-Level 2',
      'Technik-Level 3',
    ])
    expect(karten(eigene)).toEqual(['Aufwärmen'])
    expect(within(eigene).getByRole('button', { name: 'Neues Workout' })).toBeTruthy()
  })

  it('nennt auf den Karten nur die Zahl der Uebungen, ohne Versuche und Durchgaenge', async () => {
    await db.shots.bulkAdd(
      seedShots().filter((s) => ['builtin-winkel-staffel', 'builtin-taschen-ansage'].includes(s.id)),
    )
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    // Banden-Systeme: fuenf Uebungen, Technik-Level 0 und Level 3: je zehn.
    expect(await within(weitere).findByText('5 Übungen')).toBeTruthy()
    expect(within(weitere).getAllByText('10 Übungen')).toHaveLength(2)
    // Das eigene Workout: eine Uebung mit fuenf Versuchen.
    const eigene = screen.getByRole('region', { name: 'Eigene Workouts' })
    expect(within(eigene).getByText('1 Übung')).toBeTruthy()
    expect(screen.queryByText(/Durchgang|Durchgänge|Versuch/)).toBeNull()
  })

  it('startet mit einem Klick auf eine Uebung nur diese', async () => {
    await db.shots.bulkAdd(
      seedShots().filter((s) => ['builtin-winkel-staffel', 'builtin-taschen-ansage'].includes(s.id)),
    )
    const { adresseMitSuche } = zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    const zweite = await within(weitere).findByRole('button', { name: 'Reihenfolge und Taschen-Ansage' })
    expect(zweite.title).toBe('Nur diese Übung spielen')
    await userEvent.click(zweite)
    expect(adresseMitSuche()).toBe('/workout/builtin-workout-technik-level-0/run?uebung=2')
  })

  it('zeigt alle Uebungen eines langen Workouts, auch die fuenfte und folgende', async () => {
    await db.shots.bulkAdd(seedShots().filter((s) => s.id.startsWith('builtin-standard-position-')))
    const { adresseMitSuche } = zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    const achte = await within(weitere).findByRole('button', { name: 'Standard-Position 8' })
    expect(within(weitere).queryByText('…')).toBeNull()
    await userEvent.click(achte)
    expect(adresseMitSuche()).toBe('/workout/builtin-workout-technik-level-1/run?uebung=12')
  })

  it('zeigt auch beim SFA-Teil alle Uebungen, jede anklickbar ueber ihre Nummer', async () => {
    // Ohne Stoesse ist nichts spielbar: die Uebungen stehen nur als Text da.
    const erst = zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')
    let sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    expect(within(sfa).queryByRole('button', { name: 'Übung 10 · 8-Ball-Situation' })).toBeNull()
    erst.unmount()

    await db.shots.bulkAdd(seedShots())
    const { adresseMitSuche } = zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')
    sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    const zehnte = await within(sfa).findByRole('button', { name: 'Übung 10 · 8-Ball-Situation' })
    expect(zehnte.closest('ul')?.className).toContain('workout-liste')
    await userEvent.click(zehnte)
    expect(adresseMitSuche()).toBe('/workout/builtin-workout-sfa-0/run?uebung=10')
  })

  it('macht eine fehlende Uebung nicht anklickbar', async () => {
    zeige(<WorkoutsPage />, ORT)
    const eigene = screen.getByRole('region', { name: 'Eigene Workouts' })
    const zeile = await within(eigene).findByText('nicht mehr in deiner Sammlung')
    expect(zeile.closest('button')).toBeNull()
  })

  it('stellt die Technik-Level in eine eigene Reihe unter den weiteren Workouts', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    const reihen = [...weitere.querySelectorAll(':scope > .grid')] as HTMLElement[]
    expect(reihen.map(karten)).toEqual([
      ['Referenz-Linien', 'Banden-Systeme', 'Safe-Sicherheitsspiel'],
      ['Technik-Level 0', 'Technik-Level 1', 'Technik-Level 2', 'Technik-Level 3'],
    ])
  })

  it('laesst mitgelieferte Workouts nur starten und sperrt die leeren', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    for (const abschnitt of [sfa, weitere]) {
      expect(within(abschnitt).queryByRole('button', { name: 'Bearbeiten' })).toBeNull()
      expect(within(abschnitt).queryByRole('button', { name: 'Löschen' })).toBeNull()
    }
    // Alle vier SFA-Teile haben Uebungen.
    const gesperrt = (abschnitt: HTMLElement) =>
      within(abschnitt)
        .getAllByRole('button', { name: 'Starten' })
        .map((b) => (b as HTMLButtonElement).disabled)
    expect(gesperrt(sfa)).toEqual([false, false, false, false])
    // Seit 0.127.0 haben auch die Referenz-Linien Uebungen: kein Workout ist
    // mehr leer, keins gesperrt.
    expect(gesperrt(weitere)).toEqual([false, false, false, false, false, false, false])
    expect(within(weitere).queryAllByText('Übungen folgen.')).toHaveLength(0)
    expect(within(sfa).queryAllByText('Übungen folgen.')).toHaveLength(0)
    expect(within(sfa).getByText('Übung 01 · Stoß-Geradlinigkeit Speed 4')).toBeTruthy()
    expect(within(sfa).getAllByText('Übung 01 · Stoß-Geschwindigkeit 1–4')).toHaveLength(2)
    expect(within(sfa).getByText('Übung 01 · Geschwindigkeits-Kontrolle')).toBeTruthy()
    expect(
      within(sfa).getByText('Übung 02 · Geschwindigkeits-Kontrolle vom Kopffeld'),
    ).toBeTruthy()
    expect(within(sfa).getByText('Übung 03 · Winkel-Bälle')).toBeTruthy()
    expect(within(sfa).getByText('Übung 04 · Nachlauf-Wirkung')).toBeTruthy()
    // Die Liste zeigt alle Uebungen (sie rollt), ohne drei Punkte.
    expect(within(sfa).getAllByText('Übung 05 · Rücklauf-Wirkung').length).toBeGreaterThan(0)
    expect(within(sfa).getAllByText('Übung 06 · Kleiner Positionsbereich').length).toBeGreaterThan(0)
    expect(within(sfa).queryByText('…')).toBeNull()
    // Alle vier Teile sind vollstaendig, jede Karte nennt nur die Uebungen.
    expect(within(sfa).getAllByText('10 von 10 Übungen')).toHaveLength(4)
  })

  it('hebt je Abschnitt hoechstens einen Knopf in Bernstein hervor, nie einen gesperrten', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const hervorgehoben = (name: string) =>
      [...screen.getByRole('region', { name }).querySelectorAll('.btn--primary')].map(
        (b) => b.textContent,
      )
    // SFA: nur der erste Teil, der sich starten laesst.
    const sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    const starten = within(sfa).getAllByRole('button', { name: 'Starten' })
    expect(starten.map((b) => b.classList.contains('btn--primary'))).toEqual([true, false, false, false])
    // Weitere: nur Referenz-Linien, das erste, das sich starten laesst.
    expect(hervorgehoben('Weitere Workouts')).toEqual(['Starten'])
    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    expect(weitere.querySelector('.btn--primary')?.closest('.card')?.querySelector('strong')?.textContent).toBe(
      'Referenz-Linien',
    )
    // Bei den eigenen ist Neues Workout die Hauptaktion, nicht Starten.
    expect(hervorgehoben('Eigene Workouts')).toEqual(['Neues Workout'])
  })

  it('zeigt eigene Workouts mit Bearbeiten und Loeschen, Absaetzen und fehlenden Uebungen', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const eigene = screen.getByRole('region', { name: 'Eigene Workouts' })
    expect(within(eigene).getByRole('button', { name: 'Bearbeiten' })).toBeTruthy()
    expect(within(eigene).getByRole('button', { name: 'Löschen' })).toBeTruthy()
    expect(within(eigene).getByText(/Erst locker\.\s+Dann schneller\./)).toBeTruthy()
    expect(await within(eigene).findByText('nicht mehr in deiner Sammlung')).toBeTruthy()
  })
})

describe('Der naechste SFA-Teil', () => {
  const teile = BUILTIN_WORKOUTS.filter((w) => w.group === 'sfa')
  const mitAbzeichen = (...ids: number[]) => (id: string) =>
    ids.some((n) => id.endsWith(`sfa-${n}`))
      ? ({ badge: SFA_BADGES[0][0], total: 640, exercises: [], played: 10 } as SfaLevelResult)
      : undefined

  it('ist Teil 0, solange dort kein Abzeichen steht', () => {
    expect(naechsterSfaTeil(teile, () => undefined)).toBe(0)
  })

  it('ist Teil 1, sobald Teil 0 ein Abzeichen hat', () => {
    expect(naechsterSfaTeil(teile, mitAbzeichen(0))).toBe(1)
  })

  it('ist Teil 2, sobald Teil 0 und 1 ein Abzeichen haben', () => {
    expect(naechsterSfaTeil(teile, mitAbzeichen(0, 1))).toBe(2)
  })

  it('ist Teil 3, sobald Teil 0 bis 2 ein Abzeichen haben', () => {
    expect(naechsterSfaTeil(teile, mitAbzeichen(0, 1, 2))).toBe(3)
  })

  it('ist keiner, wenn alle spielbaren Teile ein Abzeichen haben', () => {
    expect(naechsterSfaTeil(teile, mitAbzeichen(0, 1, 2, 3))).toBe(-1)
  })

  it('ueberspringt einen Teil ohne Uebungen', () => {
    // Teil 3 hier ohne Uebungen: er laesst sich nicht spielen, ist also nie dran.
    const ohne3 = teile.map((w) => (w.id.endsWith('sfa-3') ? { ...w, entries: [] } : w))
    expect(naechsterSfaTeil(ohne3, mitAbzeichen(0, 1, 2))).toBe(-1)
  })

  it('steht nirgends, solange kein Spieler geladen ist (Befund 87)', async () => {
    await db.players.clear()
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')
    expect(screen.queryByText('Als Nächstes')).toBeNull()
  })

  it('steht auf der Karte von Teil 0, wenn noch nichts gespielt ist', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')
    const sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    const vermerk = within(sfa).getAllByText('Als Nächstes')
    expect(vermerk).toHaveLength(1)
    expect(vermerk[0].closest('.card')?.querySelector('strong')?.textContent).toBe('SFA-Teil 0')
    // Der Name steht zuerst, der Vermerk rechts daneben: so bleiben die
    // Namen aller Karten in einer Flucht.
    expect(vermerk[0].closest('.card')?.firstElementChild?.tagName).toBe('STRONG')
    expect(vermerk[0].className).toContain('workout-vermerk')
  })
})
