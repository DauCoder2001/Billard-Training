/**
 * Zurueckgezogene Uebungen gehen den Weg des Loeschens von Hand (Befund 89).
 *
 * Als .test.tsx, weil nur dieses Profil eine Datenbank (fake-indexeddb)
 * mitbringt; JSX braucht der Test nicht.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/data/db'
import { createShot } from '@/domain/shot'
import { frischeDatenbank } from '@/test/zeige'
import { migrateRetired } from './bootstrap'

beforeEach(async () => {
  await frischeDatenbank()
})

describe('migrateRetired', () => {
  it('nimmt die Uebung auch aus eigenen Workouts', async () => {
    await db.shots.add({ ...createShot({ id: 'alt', name: 'Alt' }), builtIn: true })
    await db.workouts.add({
      id: 'w1',
      name: 'Aufwärmen',
      description: '',
      entries: [
        { shotId: 'alt', attempts: 5 },
        { shotId: 'bleibt', attempts: 3 },
      ],
      createdAt: 0,
      updatedAt: 0,
    })

    await migrateRetired(['alt'])

    expect(await db.shots.get('alt')).toBeUndefined()
    expect((await db.workouts.get('w1'))?.entries).toEqual([{ shotId: 'bleibt', attempts: 3 }])
  })

  it('laesst eine uebernommene Fassung samt Workout stehen', async () => {
    await db.shots.add({ ...createShot({ id: 'alt', name: 'Meine' }), builtIn: false })
    await db.workouts.add({
      id: 'w1',
      name: 'Aufwärmen',
      description: '',
      entries: [{ shotId: 'alt', attempts: 5 }],
      createdAt: 0,
      updatedAt: 0,
    })

    await migrateRetired(['alt'])

    expect(await db.shots.get('alt')).toBeTruthy()
    expect((await db.workouts.get('w1'))?.entries).toHaveLength(1)
  })
})
