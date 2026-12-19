/**
 * Die Seite "Stoesse" - Suchen, Filtern, Sortieren.
 *
 * Sie war die einzige Hauptseite ohne eigene Pruefung (Befund 70), obwohl
 * drei Dinge hier zusammenlaufen: die Filter, die Zaehlung "x von y" und die
 * Sortierung. Besonders die Regel "nie geuebte Stoesse ans Ende" bei
 * "Schwaechstes zuerst" ist eine Entscheidung, keine Selbstverstaendlichkeit -
 * ohne sie staenden die ungeuebten mit -1 Punkten ganz vorn.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useApp } from '@/app/store'
import { db } from '@/data/db'
import { DEFAULT_SETTINGS } from '@/data/repositories/settings'
import { createShot } from '@/domain/shot'
import type { Session, Shot } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import { LibraryPage } from './LibraryPage'

const ORT = { pfad: '/library' }

function stoss(partial: Partial<Shot>, attribute: Partial<Shot['attributes']> = {}): Shot {
  const basis = createShot(partial)
  return { ...basis, attributes: { ...basis.attributes, ...attribute } }
}

/**
 * Drei Stoesse, die sich in jedem Filter unterscheiden. "Zentrum halten"
 * bleibt ohne Stufe - selbst gebaute Uebungen haben keine, solange niemand
 * eine gewaehlt hat, und genau die muessen ueber den Filter zu finden sein.
 */
const STOESSE: Shot[] = [
  stoss(
    { id: 's1', name: 'Bandenball lang', level: 'B' },
    { shotType: 'bank', difficulty: 8, skills: ['bank'] },
  ),
  stoss(
    { id: 's2', name: 'Kurzer Stopper', favorite: true, level: 'A' },
    { shotType: 'cut', difficulty: 2, skills: ['stun'] },
  ),
  stoss(
    { id: 's3', name: 'Zentrum halten' },
    { shotType: 'position', difficulty: 5, skills: ['position'] },
  ),
]

function einheit(shotId: string, score: number, finishedAt: number): Session {
  return {
    id: `e-${shotId}`,
    shotId,
    playerId: 'p1',
    format: 'quick',
    attempts: 10,
    results: [],
    score,
    proficiency: 'proficient',
    startedAt: finishedAt - 1,
    finishedAt,
  }
}

/** Die Namen der Karten in der Reihenfolge, in der sie stehen. */
function namen(): string[] {
  return screen
    .getAllByRole('link')
    .map((karte) => karte.querySelector('strong')?.textContent?.replace('★ ', '').trim() ?? '')
}

beforeEach(async () => {
  await frischeDatenbank()
  await db.players.add({ id: 'p1', name: 'Matthias', color: '#e8b530', skillRatings: {}, createdAt: 0 })
  await db.shots.bulkAdd(STOESSE)
  useApp.setState({
    settings: { ...DEFAULT_SETTINGS, activePlayerId: 'p1' },
    ready: true,
    error: null,
  })
})

describe('Die Seite Stoesse', () => {
  it('zeigt alle Stoesse nach Namen sortiert und zaehlt sie', async () => {
    zeige(<LibraryPage />, ORT)

    expect(await screen.findByText('3 von 3')).toBeTruthy()
    expect(namen()).toEqual(['Bandenball lang', 'Kurzer Stopper', 'Zentrum halten'])
  })

  it('zeigt eine Familie als eine Karte mit Knoepfen fuer die Stufen', async () => {
    await db.shots.bulkAdd([
      stoss({ id: 'builtin-rueckzieher-30', name: 'Rückzieher 1 Diamant', level: 'A' }, { difficulty: 2 }),
      stoss({ id: 'builtin-rueckzieher-55', name: 'Rückzieher 2 Diamanten', level: 'A' }, { difficulty: 3 }),
    ])
    zeige(<LibraryPage />, ORT)

    // Gezaehlt werden weiter die Uebungen, nicht die Karten.
    expect(await screen.findByText('5 von 5')).toBeTruthy()
    expect(namen()).toEqual(['Bandenball lang', 'Kurzer Stopper', 'Rückzieher', 'Zentrum halten'])
    const karte = screen.getByRole('link', { name: /Rückzieher/ })
    expect(karte.getAttribute('href')).toContain('builtin-rueckzieher-30')

    const knopf = screen.getByRole('button', { name: '2 Diamanten' })
    expect(knopf.getAttribute('aria-pressed')).toBe('false')
    await userEvent.click(knopf)

    expect(knopf.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('link', { name: /Rückzieher/ }).getAttribute('href')).toContain(
      'builtin-rueckzieher-55',
    )
  })

  it('laesst den Nachlauf in die Ecke weg, der nur noch in SFA-Teil 1 steht', async () => {
    await db.shots.add(stoss({ id: 'builtin-nachlauf-ecke', name: 'Nachlauf in die Ecke', level: 'B' }))
    zeige(<LibraryPage />, ORT)

    expect(await screen.findByText('3 von 3')).toBeTruthy()
    expect(namen()).not.toContain('Nachlauf in die Ecke')
  })

  it('sucht im Namen und zaehlt nur noch die Treffer', async () => {
    zeige(<LibraryPage />, ORT)
    await screen.findByText('3 von 3')

    await userEvent.type(screen.getByPlaceholderText('Suchen …'), 'kurz')

    expect(await screen.findByText('1 von 3')).toBeTruthy()
    expect(namen()).toEqual(['Kurzer Stopper'])
  })

  it('sagt es, wenn kein Stoss passt', async () => {
    zeige(<LibraryPage />, ORT)
    await screen.findByText('3 von 3')

    await userEvent.type(screen.getByPlaceholderText('Suchen …'), 'Querschlaeger')

    expect(await screen.findByText('Keine Übung passt zu den Filtern')).toBeTruthy()
    expect(screen.queryAllByRole('link')).toEqual([])
  })

  it('klappt die Filter auf und zu und meldet den Zustand', async () => {
    zeige(<LibraryPage />, ORT)

    const knopf = await screen.findByRole('button', { name: 'Filter' })
    expect(knopf.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('button', { name: '★ Favoriten' })).toBeNull()

    await userEvent.click(knopf)

    expect(knopf.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('button', { name: '★ Favoriten' })).toBeTruthy()

    await userEvent.click(knopf)

    expect(knopf.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('button', { name: '★ Favoriten' })).toBeNull()
  })

  it('filtert auf Favoriten, zaehlt die Filter im Knopf und setzt sie zurueck', async () => {
    zeige(<LibraryPage />, ORT)
    await userEvent.click(await screen.findByRole('button', { name: 'Filter' }))

    await userEvent.click(screen.getByRole('button', { name: '★ Favoriten' }))

    expect(await screen.findByText('1 von 3')).toBeTruthy()
    expect(namen()).toEqual(['Kurzer Stopper'])
    // Die Zahl im Knopf sagt, wie viele Filter gerade greifen.
    expect(screen.getByRole('button', { name: 'Filter (1)' })).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }))

    expect(await screen.findByText('3 von 3')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Filter' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Filter zurücksetzen' })).toBeNull()
  })

  it('stellt bei "Schwaechstes zuerst" die nie geuebten Stoesse ans Ende', async () => {
    await db.sessions.bulkAdd([einheit('s1', 30, 100), einheit('s3', 80, 200)])
    zeige(<LibraryPage />, ORT)
    await screen.findByText('3 von 3')

    await userEvent.selectOptions(screen.getByRole('combobox'), 'weakest')

    // s1 mit 30 %, dann s3 mit 80 %, und der nie geuebte s2 ganz hinten.
    expect(namen()).toEqual(['Bandenball lang', 'Zentrum halten', 'Kurzer Stopper'])
  })

  it('sortiert auf Wunsch nach Schwierigkeit', async () => {
    zeige(<LibraryPage />, ORT)
    await screen.findByText('3 von 3')

    await userEvent.selectOptions(screen.getByRole('combobox'), 'difficulty')

    expect(namen()).toEqual(['Kurzer Stopper', 'Zentrum halten', 'Bandenball lang'])
  })
})

describe('Der Workout-Filter in der Sammlung', () => {
  /** Oeffnet die Filter und gibt das Auswahlfeld fuer das Workout. */
  async function workoutfeld(): Promise<HTMLElement> {
    await userEvent.click(await screen.findByRole('button', { name: 'Filter' }))
    return screen.getByRole('combobox', { name: 'Workout' })
  }

  beforeEach(async () => {
    await db.workouts.add({
      id: 'w1',
      name: 'Mein Training',
      description: '',
      entries: [
        { shotId: 's1', attempts: 5 },
        { shotId: 's3', attempts: 3 },
      ],
      createdAt: 0,
      updatedAt: 0,
    })
  })

  it('bietet die mitgelieferten Workouts, die eigenen und "In keinem Workout" an', async () => {
    zeige(<LibraryPage />, ORT)

    const feld = await workoutfeld()
    await screen.findByRole('option', { name: 'Mein Training' })

    const texte = [...feld.querySelectorAll('option')].map((o) => o.textContent)
    expect(texte[0]).toBe('Alle Workouts')
    expect(texte[1]).toBe('SFA-Teil 0')
    expect(texte).toContain('Banden-Systeme')
    expect(texte).toContain('Technik-Level 3')
    expect(texte.at(-2)).toBe('Mein Training')
    expect(texte.at(-1)).toBe('In keinem Workout')
    expect([...feld.querySelectorAll('optgroup')].map((g) => g.label)).toEqual(['Mitgeliefert', 'Eigene'])
  })

  it('zeigt nur die Uebungen des gewaehlten Workouts und zaehlt ihn als Filter', async () => {
    zeige(<LibraryPage />, ORT)

    const feld = await workoutfeld()
    await screen.findByRole('option', { name: 'Mein Training' })
    await userEvent.selectOptions(feld, 'w1')

    expect(await screen.findByText('2 von 3')).toBeTruthy()
    expect(namen()).toEqual(['Bandenball lang', 'Zentrum halten'])
    expect(screen.getByRole('button', { name: 'Filter (1)' })).toBeTruthy()
  })

  it('findet die Uebungen, die in keinem Workout stehen', async () => {
    zeige(<LibraryPage />, ORT)

    await userEvent.selectOptions(await workoutfeld(), 'none')

    expect(await screen.findByText('1 von 3')).toBeTruthy()
    expect(namen()).toEqual(['Kurzer Stopper'])
  })

  it('nimmt den Workout-Filter beim Zuruecksetzen mit', async () => {
    zeige(<LibraryPage />, ORT)

    await userEvent.selectOptions(await workoutfeld(), 'none')
    await screen.findByText('1 von 3')

    await userEvent.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }))

    expect(await screen.findByText('3 von 3')).toBeTruthy()
    expect((screen.getByRole('combobox', { name: 'Workout' }) as HTMLSelectElement).value).toBe('all')
  })
})

describe('Die Stufen in der Sammlung', () => {
  /** Oeffnet die Filter und gibt das Auswahlfeld fuer die Stufe. */
  async function stufenfeld(): Promise<HTMLElement> {
    await userEvent.click(await screen.findByRole('button', { name: 'Filter' }))
    return screen.getByRole('combobox', { name: 'Stufe' })
  }

  it('filtert auf eine Stufe und zaehlt sie als Filter', async () => {
    zeige(<LibraryPage />, ORT)

    await userEvent.selectOptions(await stufenfeld(), 'A')

    expect(await screen.findByText('1 von 3')).toBeTruthy()
    expect(namen()).toEqual(['Kurzer Stopper'])
    expect(screen.getByRole('button', { name: 'Filter (1)' })).toBeTruthy()
  })

  it('findet die Uebungen ohne Stufe', async () => {
    // Ohne diesen Wert waeren selbst gebaute Uebungen ueber den Filter nicht
    // zu erreichen.
    zeige(<LibraryPage />, ORT)

    await userEvent.selectOptions(await stufenfeld(), 'none')

    expect(await screen.findByText('1 von 3')).toBeTruthy()
    expect(namen()).toEqual(['Zentrum halten'])
  })

  it('nimmt den Stufenfilter beim Zuruecksetzen mit', async () => {
    zeige(<LibraryPage />, ORT)

    await userEvent.selectOptions(await stufenfeld(), 'B')
    await screen.findByText('1 von 3')

    await userEvent.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }))

    expect(await screen.findByText('3 von 3')).toBeTruthy()
  })

  it('sortiert nach Stufe und stellt die ohne Stufe ans Ende', async () => {
    // A, dann B, dann der Rest: so entsteht ein Weg durch die Sammlung,
    // statt einer Liste nach Alphabet.
    zeige(<LibraryPage />, ORT)
    await screen.findByText('3 von 3')

    await userEvent.selectOptions(screen.getByRole('combobox'), 'level')

    expect(namen()).toEqual(['Kurzer Stopper', 'Bandenball lang', 'Zentrum halten'])
  })

  it('zeigt die Stufe auf der Karte', async () => {
    // Sonst waere nicht zu sehen, wonach die Sortierung "Stufe" ordnet.
    zeige(<LibraryPage />, ORT)
    await screen.findByText('3 von 3')

    expect(screen.getByText('· Stufe A')).toBeTruthy()
    expect(screen.getByText('· Stufe B')).toBeTruthy()
  })
})
