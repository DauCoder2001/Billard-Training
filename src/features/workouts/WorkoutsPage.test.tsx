/**
 * Die Seite Workouts: die mitgelieferten Workouts in ihren Gruppen, darunter
 * die eigenen. Mitgelieferte lassen sich nur starten - geaendert werden sie
 * im Code (seed/workouts.ts).
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import { db } from '@/data/db'
import type { Workout } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import { WorkoutsPage } from './WorkoutsPage'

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
})

describe('Die Seite Workouts', () => {
  it('zeigt die SFA-Teile, die weiteren und die eigenen Workouts in eigenen Abschnitten', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    const eigene = screen.getByRole('region', { name: 'Eigene Workouts' })
    expect(karten(sfa)).toEqual(['SFA-Teil 0', 'SFA-Teil 1', 'SFA-Teil 2', 'SFA-Teil 3'])
    expect(karten(weitere)).toEqual(['Referenz-Linien', 'Banden-Systeme'])
    expect(karten(eigene)).toEqual(['Aufwärmen'])
    expect(within(eigene).getByRole('button', { name: 'Neues Workout' })).toBeTruthy()
  })

  it('laesst mitgelieferte Workouts nur starten und sperrt sie, solange sie leer sind', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const sfa = screen.getByRole('region', { name: 'SFA – Spieler-Fähigkeits-Aufbau' })
    const weitere = screen.getByRole('region', { name: 'Weitere Workouts' })
    for (const abschnitt of [sfa, weitere]) {
      expect(within(abschnitt).queryByRole('button', { name: 'Bearbeiten' })).toBeNull()
      expect(within(abschnitt).queryByRole('button', { name: 'Löschen' })).toBeNull()
      for (const start of within(abschnitt).getAllByRole('button', { name: 'Starten' })) {
        expect((start as HTMLButtonElement).disabled).toBe(true)
      }
    }
    expect(within(sfa).getAllByText('Übungen folgen.')).toHaveLength(4)
  })

  it('zeigt eigene Workouts mit Bearbeiten und Loeschen, Absaetzen und fehlenden Uebungen', async () => {
    zeige(<WorkoutsPage />, ORT)
    await screen.findByText('Aufwärmen')

    const eigene = screen.getByRole('region', { name: 'Eigene Workouts' })
    expect(within(eigene).getByRole('button', { name: 'Bearbeiten' })).toBeTruthy()
    expect(within(eigene).getByRole('button', { name: 'Löschen' })).toBeTruthy()
    expect(within(eigene).getByText(/Erst locker\.\s+Dann schneller\./)).toBeTruthy()
    expect(await within(eigene).findByText('nicht mehr in deiner Sammlung · 5')).toBeTruthy()
  })
})
