/**
 * Eine Einheit von Hand durchspielen und abschliessen.
 *
 * Der laengste der gepruesften Ablaeufe und der einzige, der etwas Bleibendes
 * schreibt: die erfassten Versuche stehen nirgends, bis die Einheit fertig
 * ist. Danach muss die Einheit in der Datenbank stehen, das Ergebnis stimmen
 * und das Koennen des Spielers fortgeschrieben sein.
 *
 * Geprueft wird mit einem Stoss, der nur das Einlochen bewertet - sonst
 * verlangt die Ansicht vorher einen Tipp auf den Tisch, und dafuer braeuchte
 * es Abmessungen, die es ohne echten Browser nicht gibt.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useApp } from '@/app/store'
import { db } from '@/data/db'
import { DEFAULT_SETTINGS } from '@/data/repositories/settings'
import { createShot } from '@/domain/shot'
import { DEFAULT_MARKINGS, DEFAULT_THRESHOLDS } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import type { Shot } from '@/domain/types'
import { TrainPage } from './TrainPage'
import { seedShotById } from '@/data/seed/drills'

const ORT = { pfad: '/train/s1?format=quick&attempts=2', muster: '/train/:id' }

function stoss(): Shot {
  const basis = createShot({ id: 's1', name: 'Gerade Übung' })
  return {
    ...basis,
    attributes: { ...basis.attributes, skills: ['draw'], difficulty: 10 },
    scoring: {
      mode: 'pocket',
      targetZone: null,
      thresholds: { ...DEFAULT_THRESHOLDS },
      scratchRisk: false,
    },
  }
}

beforeEach(async () => {
  await frischeDatenbank()
  await db.players.add({
    id: 'p1',
    name: 'Matthias',
    color: '#e8b530',
    skillRatings: {},
    createdAt: 0,
  })
  await db.shots.add(stoss())
  useApp.setState({
    settings: { ...DEFAULT_SETTINGS, activePlayerId: 'p1' },
    ready: true,
    error: null,
  })
})

describe('Eine Einheit abschliessen', () => {
  it('speichert das Ergebnis und schreibt das Koennen fort', async () => {
    const { adresse } = zeige(<TrainPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Eingelocht' }))
    await userEvent.click(screen.getByRole('button', { name: 'Eingelocht' }))

    await waitFor(() => expect(adresse()).toMatch(/^\/session\//))
    const einheiten = await db.sessions.toArray()
    expect(einheiten).toHaveLength(1)
    expect(einheiten[0].score).toBe(100)
    expect(einheiten[0].proficiency).toBe('exemplary')
    expect(einheiten[0].finishedAt).not.toBeNull()

    const spieler = await db.players.get('p1')
    expect(spieler?.skillRatings.draw).toBe(100)
  })

  it('zaehlt einen Kratzer als Fehlversuch', async () => {
    zeige(<TrainPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Kratzer' }))
    await userEvent.click(screen.getByRole('button', { name: 'Eingelocht' }))

    await waitFor(async () => expect(await db.sessions.count()).toBe(1))
    const [einheit] = await db.sessions.toArray()
    // Ein Treffer von zwei geplanten Versuchen: die Haelfte der Punkte.
    expect(einheit.score).toBe(50)
    expect(einheit.results.map((r) => r.points)).toEqual([0, 10])
  })

  it('schreibt nichts, solange die Einheit nicht fertig ist', async () => {
    zeige(<TrainPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Eingelocht' }))

    expect(await db.sessions.count()).toBe(0)
  })
})

describe('Markierungen beim Training', () => {
  it('folgt den Einstellungen, nicht einer eigenen Vorgabe', async () => {
    useApp.setState({
      settings: {
        ...DEFAULT_SETTINGS,
        activePlayerId: 'p1',
        markings: { ...DEFAULT_MARKINGS, guides: false, breakBox: true },
      },
    })
    zeige(<TrainPage />, ORT)
    await screen.findByText('Gerade Übung')

    expect(document.querySelector('[data-ebene="hilfslinien"]')).toBeNull()
    expect(document.querySelector('[data-ebene="breakbox"]')).toBeTruthy()
  })
})

describe('Eine Uebung mit Sperrzone', () => {
  it('zeigt sie und verlangt die Lage des Weissen, obwohl nur das Einlochen zaehlt', async () => {
    const mitSperre = stoss()
    await db.shots.put({
      ...mitSperre,
      scoring: { ...mitSperre.scoring, avoidZone: { x: 20, y: 20, r: 6 } },
    })
    zeige(<TrainPage />, ORT)
    await screen.findByText('Gerade Übung')

    expect(document.querySelector('[data-ebene="sperrzone"]')).toBeTruthy()
    // Ohne die Lage des Weissen liesse sich die Sperre nicht pruefen.
    expect(
      screen.getByText('Auf den Tisch tippen, wo die Weiße liegen geblieben ist.'),
    ).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Eingelocht' }) as HTMLButtonElement).disabled).toBe(
      true,
    )
  })

  it('fragt ohne Sperrzone weiterhin nicht nach der Lage', async () => {
    zeige(<TrainPage />, ORT)
    await screen.findByText('Gerade Übung')

    expect(document.querySelector('[data-ebene="sperrzone"]')).toBeNull()
    expect((screen.getByRole('button', { name: 'Eingelocht' }) as HTMLButtonElement).disabled).toBe(
      false,
    )
  })
})

describe('Die Knoepfe, wenn nur die Beruehrung zaehlt', () => {
  // Beim Kick ueber eine Bande ist das Einlochen nicht zu leisten: von 161
  // Stossrichtungen lochen zwei ein. Gewertet wird der saubere Treffer am
  // Ball, und genau das fragen die Knoepfe.
  beforeEach(async () => {
    const basis = stoss()
    await db.shots.put({
      ...basis,
      scoring: { ...basis.scoring, mode: 'contact', targetZone: null },
    })
  })

  it('fragt nach dem Treffer am Ball, nicht nach der Tasche', async () => {
    zeige(<TrainPage />, ORT)
    expect(await screen.findByRole('button', { name: 'Getroffen' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Verfehlt' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Eingelocht' })).toBe(null)
    expect(screen.queryByRole('button', { name: 'Kugel liegt' })).toBe(null)
  })

  it('verlangt keine Lage des Weissen', async () => {
    // Sie geht in keine Punkte ein. Ein Knopf, der erst nach einem Tipp auf
    // den Tisch freigibt, waere hier eine Huerde ohne Zweck.
    zeige(<TrainPage />, ORT)
    const knopf = async (name: string) =>
      ((await screen.findByRole('button', { name })) as HTMLButtonElement).disabled
    expect(await knopf('Getroffen')).toBe(false)
    expect(await knopf('Verfehlt')).toBe(false)
    expect(screen.queryByText(/Auf den Tisch tippen/)).toBe(null)
  })

  it('schreibt beim Verfehlen die fehlende Beruehrung mit', async () => {
    // Ohne sie bliebe `touched` undefined, und das heisst "nicht erfasst" -
    // der verfehlte Stoss braechte dann die volle Punktzahl.
    zeige(<TrainPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Verfehlt' }))
    await userEvent.click(screen.getByRole('button', { name: 'Verfehlt' }))

    await waitFor(async () => expect(await db.sessions.count()).toBe(1))
    const [einheit] = await db.sessions.toArray()
    expect(einheit.score).toBe(0)
    expect(einheit.results.map((r) => r.touched)).toEqual([false, false])
    expect(einheit.results.map((r) => r.points)).toEqual([0, 0])
  })

  it('gibt fuer den getroffenen Ball die volle Punktzahl', async () => {
    zeige(<TrainPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Getroffen' }))
    await userEvent.click(screen.getByRole('button', { name: 'Getroffen' }))

    await waitFor(async () => expect(await db.sessions.count()).toBe(1))
    const [einheit] = await db.sessions.toArray()
    expect(einheit.score).toBe(100)
    expect(einheit.results.map((r) => r.touched)).toEqual([true, true])
    // Eingelocht wird nicht erfasst: die Trefferquote ist bei dieser
    // Wertung kein Mass, und auf der Stossseite steht dafuer ein Strich.
    expect(einheit.results.map((r) => r.pocketed)).toEqual([false, false])
  })
})

describe('Die Knoepfe einer Safe', () => {
  // Bei einer Safe ist der gefallene Objektball der Fehlversuch. "Eingelocht"
  // waere dort die falsche Frage - und bis 0.19.3 der einzige Knopf, der
  // Punkte brachte.
  beforeEach(async () => {
    const basis = stoss()
    await db.shots.put({
      ...basis,
      scoring: {
        ...basis.scoring,
        mode: 'position',
        targetZone: { x: 50, y: 25, r: 6 },
      },
    })
  })

  it('fragt nach dem Ball, nicht nach der Tasche', async () => {
    zeige(<TrainPage />, ORT)
    expect(await screen.findByRole('button', { name: 'Kugel liegt' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Kugel gefallen' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Nicht getroffen' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Eingelocht' })).toBe(null)
    expect(screen.queryByRole('button', { name: 'Verfehlt' })).toBe(null)
  })

  it('verlangt die Lage nur fuer den gelungenen Versuch', async () => {
    // Ein gefallener oder verfehlter Objektball gibt ohnehin null Punkte -
    // dafuer muss niemand erst auf den Tisch tippen.
    zeige(<TrainPage />, ORT)
    const knopf = async (name: string) =>
      ((await screen.findByRole('button', { name })) as HTMLButtonElement).disabled
    expect(await knopf('Kugel liegt')).toBe(true)
    expect(await knopf('Kugel gefallen')).toBe(false)
    expect(await knopf('Nicht getroffen')).toBe(false)
  })
})

/**
 * Die Erfassung eines Laufs.
 *
 * Hier ist ein Versuch kein Ball, sondern eine Serie: Am Tisch wird Ball
 * fuer Ball mitgezaehlt und am Ende der ganze Lauf eingetragen. Geprueft
 * wird der Weg, den jemand am Tisch wirklich geht - samt der Korrektur,
 * wenn er sich verzaehlt hat.
 */
describe('Eine Einheit aus Läufen', () => {
  function laufStoss(): Shot {
    const basis = createShot({ id: 's1', name: 'Der endlose Lauf' })
    return {
      ...basis,
      attributes: { ...basis.attributes, skills: ['position'], difficulty: 7 },
      scoring: {
        mode: 'run',
        targetZone: null,
        runTarget: 6,
        thresholds: { ...DEFAULT_THRESHOLDS },
        scratchRisk: false,
      },
    }
  }

  it('zählt die Bälle mit und trägt den Lauf ein', async () => {
    await db.shots.put(laufStoss())
    const { adresse } = zeige(<TrainPage />, ORT)

    const plus = await screen.findByRole('button', { name: 'Kugel gefallen' })
    // Statt "Eingelocht" und "Kratzer" steht hier der Zaehler: ein Lauf
    // kennt kein Ja oder Nein.
    expect(screen.queryByRole('button', { name: 'Eingelocht' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Kratzer' })).toBeNull()

    await userEvent.click(plus)
    await userEvent.click(plus)
    await userEvent.click(plus)
    await userEvent.click(screen.getByRole('button', { name: 'Lauf mit 3 eintragen' }))

    // Zweiter Lauf: einmal zu viel getippt, dann zurueckgenommen.
    const plus2 = screen.getByRole('button', { name: 'Kugel gefallen' })
    await userEvent.click(plus2)
    await userEvent.click(plus2)
    await userEvent.click(plus2)
    await userEvent.click(plus2)
    await userEvent.click(screen.getByRole('button', { name: 'Einen zurück' }))
    await userEvent.click(screen.getByRole('button', { name: 'Lauf mit 3 eintragen' }))

    await waitFor(() => expect(adresse().startsWith('/session/')).toBe(true))
    const einheiten = await db.sessions.toArray()
    expect(einheiten).toHaveLength(1)
    expect(einheiten[0].results.map((r) => r.balls)).toEqual([3, 3])
    // Drei von sechs Baellen sind die halbe Punktzahl, zweimal.
    expect(einheiten[0].results.map((r) => r.points)).toEqual([5, 5])
    expect(einheiten[0].score).toBe(50)
  })

  it('setzt den Zähler nach jedem Lauf zurück', async () => {
    await db.shots.put(laufStoss())
    zeige(<TrainPage />, ORT)

    const plus = await screen.findByRole('button', { name: 'Kugel gefallen' })
    await userEvent.click(plus)
    await userEvent.click(plus)
    await userEvent.click(screen.getByRole('button', { name: 'Lauf mit 2 eintragen' }))

    // Der naechste Lauf faengt bei null an - sonst zaehlte der vorige weiter.
    expect(screen.getByRole('button', { name: 'Lauf ohne Kugel eintragen' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Einen zurück' })).toHaveProperty('disabled', true)
  })
})

describe('Ohne Angabe der Laenge (Befund 88)', () => {
  it('plant bei einer zaehlenden Uebung 5 Durchgaenge, wie Standard auf der Uebungsseite', async () => {
    const vorlage = seedShotById('builtin-press-bande-2')
    if (!vorlage) throw new Error('Keine Vorlage zu builtin-press-bande-2')
    await db.shots.put({ ...vorlage, id: 's1' })

    zeige(<TrainPage />, { pfad: '/train/s1', muster: '/train/:id' })

    expect(await screen.findByText('Durchgang 1 von 5')).toBeTruthy()
  })

  it('plant bei einer gewoehnlichen Uebung weiter 20 Versuche', async () => {
    zeige(<TrainPage />, { pfad: '/train/s1', muster: '/train/:id' })

    expect(await screen.findByText('Versuch 1 von 20')).toBeTruthy()
  })
})
