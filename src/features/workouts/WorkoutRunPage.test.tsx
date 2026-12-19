/**
 * Ein Workout ablaufen lassen, das kein SFA-Teil ist: ganz oder nur eine
 * Uebung daraus (?uebung=2), so wie die Karte auf der Seite Workouts sie
 * startet.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useApp } from '@/app/store'
import { db } from '@/data/db'
import { DEFAULT_SETTINGS } from '@/data/repositories/settings'
import { seedShots } from '@/data/seed/drills'
import type { Workout } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import { WorkoutRunPage } from './WorkoutRunPage'

const ZWEI: Workout = {
  id: 'w-zwei',
  name: 'Zwei Übungen',
  description: '',
  entries: [
    { shotId: 'builtin-winkel-staffel', attempts: 3 },
    { shotId: 'builtin-taschen-ansage', attempts: 2 },
  ],
  createdAt: 0,
  updatedAt: 0,
}

beforeEach(async () => {
  await frischeDatenbank()
  await db.players.add({ id: 'p1', name: 'Spieler', color: '#e8b530', skillRatings: {}, createdAt: 0 })
  await db.shots.bulkAdd(seedShots().filter((s) => ZWEI.entries.some((e) => e.shotId === s.id)))
  await db.workouts.add(ZWEI)
  useApp.setState({ settings: { ...DEFAULT_SETTINGS, activePlayerId: 'p1' }, ready: true, error: null })
})

describe('Eine einzelne Uebung aus einem Workout', () => {
  it('spielt nur die gewaehlte Uebung und sagt, welche es ist', async () => {
    zeige(<WorkoutRunPage />, { pfad: '/workout/w-zwei/run?uebung=2', muster: '/workout/:id/run' })
    expect(await screen.findByText('Übung 2 von 2')).toBeTruthy()
    expect(screen.getByText('Reihenfolge und Taschen-Ansage')).toBeTruthy()

    for (let i = 0; i < 2; i++) {
      await userEvent.click(screen.getByRole('button', { name: '3 Punkte eintragen' }))
    }
    expect(await screen.findByText('Workout beendet')).toBeTruthy()

    const gespeichert = await db.sessions.toArray()
    expect(gespeichert.map((s) => s.shotId)).toEqual(['builtin-taschen-ansage'])
    expect(gespeichert[0]!.results.map((r) => r.hits)).toEqual([3, 3])
  })

  it('spielt ohne Auswahl alle Uebungen der Reihe nach', async () => {
    zeige(<WorkoutRunPage />, { pfad: '/workout/w-zwei/run', muster: '/workout/:id/run' })
    expect(await screen.findByText('Winkel-Staffel')).toBeTruthy()
    expect(screen.getByText('Workout 1 von 2')).toBeTruthy()
  })
})

describe('Zurueck aus einem laufenden Workout (0.133.0)', () => {
  it('fuehrt ohne erfassten Durchgang ohne Rueckfrage in die Uebersicht', async () => {
    const seite = zeige(<WorkoutRunPage />, { pfad: '/workout/w-zwei/run?uebung=2', muster: '/workout/:id/run' })
    await userEvent.click(await screen.findByRole('button', { name: '← Zurück' }))
    expect(await screen.findByText('woanders')).toBeTruthy()
    expect(seite.adresse()).toBe('/workouts')
    expect(screen.queryByText('Workout abbrechen?')).toBeNull()
  })

  it('fragt nach, sobald ein Durchgang erfasst ist', async () => {
    const seite = zeige(<WorkoutRunPage />, { pfad: '/workout/w-zwei/run?uebung=2', muster: '/workout/:id/run' })
    await userEvent.click(await screen.findByRole('button', { name: '3 Punkte eintragen' }))
    await userEvent.click(screen.getByRole('button', { name: '← Zurück' }))
    expect(await screen.findByText('Workout abbrechen?')).toBeTruthy()
    expect(screen.getByText(/1 erfasster Durchgang dieser Übung wird verworfen/)).toBeTruthy()
    expect(seite.adresse()).toBe('/workout/w-zwei/run')

    await userEvent.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(await screen.findByText('woanders')).toBeTruthy()
    expect(seite.adresse()).toBe('/workouts')
  })
})
