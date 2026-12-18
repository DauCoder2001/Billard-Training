/**
 * Die SFA-Wertung in der Oberflaeche: eine Uebung am Tisch zaehlen, und die
 * Ergebnisseite mit Gesamtwertung, Abzeichen und Fieberkurve.
 *
 * Fuer die Pruefung bekommt SFA-Teil 0 hier zwei Uebungen untergeschoben -
 * eine mit einem Teil, eine mit zwei. SFA-Teil 3 wird hier geleert, damit
 * die Meldung fuer einen noch leeren Teil geprueft bleibt.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useApp } from '@/app/store'
import { db } from '@/data/db'
import { DEFAULT_SETTINGS } from '@/data/repositories/settings'
import { createShot } from '@/domain/shot'
import type { SfaLevel } from '@/domain/sfa'
import type { Session, Shot } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import { SfaResultPage } from './SfaResultPage'
import { WorkoutRunPage } from './WorkoutRunPage'

const SFA0 = 'builtin-workout-sfa-0'

vi.mock('@/data/seed/workouts', async (importOriginal) => {
  const echt = await importOriginal<typeof import('@/data/seed/workouts')>()
  const sfa: SfaLevel = {
    level: 0,
    exercises: [
      { nr: 1, name: 'Geschwindigkeits-Kontrolle', target: 3, parts: [{ shotId: 't1', attempts: 5 }] },
      {
        nr: 4,
        name: 'Position',
        target: 2,
        parts: [
          { shotId: 'k1', attempts: 3 },
          { shotId: 'k2', attempts: 3 },
        ],
      },
    ],
  }
  const teil0 = {
    ...echt.builtinWorkout('builtin-workout-sfa-0')!,
    sfa,
    entries: sfa.exercises.flatMap((e) => e.parts),
  }
  const leer: SfaLevel = { level: 3, exercises: [] }
  const teil3 = { ...echt.builtinWorkout('builtin-workout-sfa-3')!, sfa: leer, entries: [] }
  return {
    ...echt,
    builtinWorkout: (id: string) =>
      id === teil0.id ? teil0 : id === teil3.id ? teil3 : echt.builtinWorkout(id),
    sfaOf: (id: string | undefined) =>
      id === teil0.id ? sfa : id === teil3.id ? leer : echt.sfaOf(id),
  }
})

function zaehlen(id: string, name: string): Shot {
  const s = createShot({ id, name })
  return { ...s, scoring: { ...s.scoring, mode: 'count', countMax: 4 } }
}

let n = 0
function einheit(shotId: string, hits: number[], ende: number): Session {
  return {
    id: `e${++n}`,
    shotId,
    playerId: 'p1',
    format: 'custom',
    attempts: hits.length,
    results: hits.map((h, index) => ({
      index,
      pocketed: false,
      scratch: false,
      cueBallEnd: null,
      hits: h,
      points: 0,
    })),
    score: 0,
    proficiency: 'beginning',
    workoutId: SFA0,
    startedAt: ende - 1000,
    finishedAt: ende,
  }
}

const TAG1 = new Date(2026, 10, 3, 12).getTime()
const TAG2 = new Date(2026, 10, 10, 12).getTime()

beforeEach(async () => {
  await frischeDatenbank()
  await db.players.add({ id: 'p1', name: 'Matthias', color: '#e8b530', skillRatings: {}, createdAt: 0 })
  await db.shots.bulkAdd([
    zaehlen('t1', 'Vier Tempi'),
    zaehlen('k1', 'Kleines Feld'),
    zaehlen('k2', 'Großes Feld'),
  ])
  useApp.setState({
    settings: { ...DEFAULT_SETTINGS, activePlayerId: 'p1' },
    ready: true,
    error: null,
  })
})

describe('Die Ergebnisseite eines SFA-Teils', () => {
  it('zeigt Gesamtwertung, Abzeichen, die zehn Zeilen und die Fieberkurve', async () => {
    await db.sessions.bulkAdd([
      einheit('t1', [1, 2, 2, 2, 3], TAG1),
      einheit('t1', [2, 3, 3, 2, 4], TAG2),
      einheit('k1', [2, 2, 2], TAG2),
    ])
    zeige(<SfaResultPage />, { pfad: `/workout/${SFA0}/sfa`, muster: '/workout/:id/sfa' })

    // Uebung 01: Schnitt 2,8 -> 93. Uebung 04: Teil 2 fehlt -> (6 + 0) / 6
    // = 1,0 bei Zielwert 2 -> 50. Summe 143, also noch kein Abzeichen.
    await waitFor(() => expect(document.querySelector('.sfa__sum')?.textContent).toContain('143'))
    expect(screen.getByText('Noch keins')).toBeTruthy()
    // Die Namen der Abzeichen stehen auch unter der Leiter (sichtbar auf schmalen Schirmen).
    expect([...document.querySelectorAll('.sfa__ladder-legend li')].map((li) => li.textContent)).toEqual([
      'Weiß ab 600',
      'Schwarz-Weiß ab 800',
    ])

    const zeilen = [...document.querySelectorAll('.sfa__row')]
    expect(zeilen).toHaveLength(10)
    expect(zeilen[0].textContent).toContain('Übung 01 · Geschwindigkeits-Kontrolle')
    expect(zeilen[0].querySelector('.sfa__points')?.textContent).toBe('93')
    expect(zeilen[0].textContent).toContain('Mittel 2,8 / 3,0')
    expect(zeilen[1].textContent).toContain('Übung 02 · folgt')
    expect(zeilen[3].querySelector('.sfa__points')?.textContent).toBe('50')
    expect(zeilen[3].textContent).toContain('ein Teil fehlt')

    // Die Kurve der zuerst gespielten Uebung: zwei Termine, zuletzt 2,8.
    const tabelle = document.querySelector('.sfa__table') as HTMLElement
    const schnitt = within(tabelle).getByText('Mittel').closest('tr')!
    expect([...schnitt.querySelectorAll('td')].map((td) => td.textContent)).toEqual(['2,0', '2,8'])
    expect(screen.getByText(/Zielwert 3,0 · höchstens 4,0 je Durchgang/)).toBeTruthy()
    // Die hoechsten Punkte: je Zeile, in der Summe und bei der Gesamtwertung.
    expect(screen.getAllByText(/höchstens \d+ Punkte/).length).toBeGreaterThan(0)
    expect(screen.getByText(/von höchstens [\d.]+$/)).toBeTruthy()
    expect(screen.getByText(/höchstens [\d.]+ möglich/)).toBeTruthy()
    // Mittelwert heisst "Mittel", ein Spieltag nicht "Termin" (Begriffsregel).
    expect(document.body.textContent).not.toMatch(/Schnitt|Termin/)
  })

  it('wechselt die Fieberkurve auf die angetippte Uebung', async () => {
    await db.sessions.bulkAdd([
      einheit('t1', [2, 3, 3, 2, 4], TAG1),
      einheit('k1', [1, 1, 1], TAG1),
      einheit('k2', [3, 3, 3], TAG1),
    ])
    zeige(<SfaResultPage />, { pfad: `/workout/${SFA0}/sfa`, muster: '/workout/:id/sfa' })
    await waitFor(() => expect(document.querySelector('.sfa__table')).toBeTruthy())
    await userEvent.click(screen.getByRole('button', { name: /Übung 04 · Position/ }))
    expect(screen.getByRole('heading', { name: /Übung 04 · Position · Fieberkurve/ })).toBeTruthy()
    const tabelle = document.querySelector('.sfa__table') as HTMLElement
    // Sechs Durchgaenge beider Teile, Schnitt 2,0.
    expect(within(tabelle).getAllByRole('row')).toHaveLength(1 + 6 + 1)
    expect(within(tabelle).getByText('2,0')).toBeTruthy()
  })

  it('nennt ohne Spiel 0 Punkte und die Grenze des ersten Abzeichens', async () => {
    // Die Grenzen selbst prueft domain/sfa.test.ts.
    zeige(<SfaResultPage />, { pfad: `/workout/${SFA0}/sfa`, muster: '/workout/:id/sfa' })
    expect(await screen.findByText(/das erste gibt es ab 600 Punkten/)).toBeTruthy()
    expect(document.querySelector('.sfa__sum')?.textContent).toContain('0')
  })

  it('sagt bei einem noch leeren Teil, dass die Uebungen folgen', async () => {
    zeige(<SfaResultPage />, {
      pfad: '/workout/builtin-workout-sfa-3/sfa',
      muster: '/workout/:id/sfa',
    })
    expect(await screen.findByText('Die Übungen folgen')).toBeTruthy()
  })
})

describe('Eine SFA-Uebung am Tisch zaehlen', () => {
  it('traegt je Durchgang die Punkte ein, speichert sie und fuehrt zur Ergebnisseite', async () => {
    const { adresse } = zeige(<WorkoutRunPage />, {
      pfad: `/workout/${SFA0}/run?uebung=1`,
      muster: '/workout/:id/run',
    })
    expect(await screen.findByText('Übung 01')).toBeTruthy()
    expect(screen.getByText('Durchgang 1 von 5')).toBeTruthy()
    // Null bis vier: ein Knopf je moegliche Zahl.
    expect(screen.getAllByRole('button', { name: /Punkte? eintragen/ })).toHaveLength(5)

    for (const h of [2, 3, 3, 2, 4]) {
      await userEvent.click(screen.getByRole('button', { name: `${h} ${h === 1 ? 'Punkt' : 'Punkte'} eintragen` }))
    }
    await waitFor(() => expect(adresse()).toBe(`/workout/${SFA0}/sfa`))

    const gespeichert = await db.sessions.toArray()
    expect(gespeichert).toHaveLength(1)
    expect(gespeichert[0]).toMatchObject({ shotId: 't1', workoutId: SFA0 })
    expect(gespeichert[0].results.map((r) => r.hits)).toEqual([2, 3, 3, 2, 4])
  })

  it('spielt bei zwei Teilen beide nacheinander und sagt, welcher dran ist', async () => {
    zeige(<WorkoutRunPage />, {
      pfad: `/workout/${SFA0}/run?uebung=4`,
      muster: '/workout/:id/run',
    })
    expect(await screen.findByText('Übung 04 · Teil 1 von 2')).toBeTruthy()
    for (let i = 0; i < 3; i++) {
      await userEvent.click(screen.getByRole('button', { name: '1 Punkt eintragen' }))
    }
    expect(await screen.findByText('Übung 04 · Teil 2 von 2')).toBeTruthy()
  })

  it('reicht den Zielwert der Uebung bis an den Tisch durch', async () => {
    // Der Zielwert steht in der SFA-Uebung, nicht im Stoss. Kommt er beim
    // Trainer nicht an, bleibt die Zeile stumm weg - und niemand sieht am
    // Tisch mehr, was 100 Prozent sind.
    zeige(<WorkoutRunPage />, {
      pfad: `/workout/${SFA0}/run?uebung=1`,
      muster: '/workout/:id/run',
    })
    const kasten = await screen.findByRole('complementary', { name: 'Zur Übung' })
    // Uebung 01: Zielwert 3, hoechstens 4 Punkte je Durchgang.
    expect(kasten.textContent).toContain('3,0 von 4 Punkten je Durchgang sind 100\u00A0%')
  })
})
