/**
 * Was neben dem Tisch steht, waehrend eine Einheit laeuft.
 *
 * Bis 0.31.0 zeigte die Erfassung nur den Tisch: Beschreibung und Regeln
 * standen allein auf der Uebungsseite, also dort, wo man waehrend eines
 * Durchgangs nicht ist. Geprueft wird deshalb beides - dass der Text da
 * ist, und dass der Kasten ganz wegbleibt, wenn es nichts zu lesen gibt.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { useApp } from '@/app/store'
import { DEFAULT_SETTINGS } from '@/data/repositories/settings'
import { createShot } from '@/domain/shot'
import { DEFAULT_THRESHOLDS } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import type { Shot } from '@/domain/types'
import { TrainerView } from './TrainerView'

/** Eine gezaehlte Uebung mit hoechstens drei Punkten je Durchgang. */
function uebung(teile: Partial<Shot> = {}): Shot {
  const basis = createShot({ id: 's1', name: 'Gezählte Übung' })
  return {
    ...basis,
    description: 'Drei Gassen, zwei Kugelbreiten weit.',
    coachNotes: 'Gerade stoßen, ohne jedes Effet.',
    scoring: {
      mode: 'count',
      targetZone: null,
      countMax: 3,
      thresholds: { ...DEFAULT_THRESHOLDS },
      scratchRisk: false,
    },
    ...teile,
  }
}

function zeichne(shot: Shot, target?: number, teile?: number) {
  return zeige(
    <TrainerView
      shot={shot}
      planned={4}
      {...(target === undefined ? {} : { target })}
      {...(teile === undefined ? {} : { teile })}
      onQuit={() => {}}
      onComplete={() => {}}
    />,
  )
}

beforeEach(async () => {
  await frischeDatenbank()
  useApp.setState({ settings: { ...DEFAULT_SETTINGS }, ready: true, error: null })
})

describe('Beschreibung und Ziel neben dem Tisch', () => {
  it('zeigt beides, und als Ziel die Zahl, die 100 Prozent bringt', () => {
    zeichne(uebung(), 2)
    const kasten = screen.getByRole('complementary', { name: 'Zur Übung' })
    expect(kasten.textContent).toContain('Drei Gassen, zwei Kugelbreiten weit.')
    expect(kasten.textContent).toContain('2,0 von 3 Punkten je Durchgang sind 100\u00A0%')
    expect(kasten.textContent).toContain('Gerade stoßen, ohne jedes Effet.')
  })

  it('sagt bei zwei Teilen, woran der Zielwert misst', () => {
    // Der Zielwert gehoert der ganzen Uebung: er misst am Schnitt ueber
    // alle Durchgaenge beider Teile und kann darum hoeher liegen, als
    // hier ueberhaupt zu holen ist.
    zeichne(uebung(), 4, 2)
    const kasten = screen.getByRole('complementary', { name: 'Zur Übung' })
    expect(kasten.textContent).toContain(
      '4,0 Punkte je Durchgang im Schnitt beider Teile sind 100\u00A0% – hier sind bis zu 3 möglich',
    )
    expect(kasten.textContent).not.toContain('4,0 von 3 Punkten')
  })

  it('sagt bei mehr als zwei Teilen, wie viele es sind', () => {
    zeichne(uebung(), 2, 5)
    const kasten = screen.getByRole('complementary', { name: 'Zur Übung' })
    expect(kasten.textContent).toContain(
      '2,0 Punkte je Durchgang im Schnitt aller 5 Teile sind 100\u00A0% – hier sind bis zu 3 möglich',
    )
  })

  it('laesst die Zielzeile weg, wo es keinen Zielwert gibt', () => {
    // Eine einzelne Einheit und eigene Workouts kennen keinen: dort misst
    // die Uebung an ihren Schwellen. Eine erfundene Zahl waere schlimmer
    // als keine.
    zeichne(uebung())
    const kasten = screen.getByRole('complementary', { name: 'Zur Übung' })
    expect(kasten.textContent).toContain('Gerade stoßen, ohne jedes Effet.')
    expect(kasten.textContent).not.toContain('100\u00A0%')
    expect(screen.getByText('Ziel')).toBeTruthy()
  })

  it('baut gar keinen Kasten, wenn die Uebung nichts zu sagen hat', () => {
    zeichne(uebung({ description: '', coachNotes: '' }))
    expect(screen.queryByRole('complementary', { name: 'Zur Übung' })).toBeNull()
    // Der Tisch steht trotzdem da.
    expect(document.querySelector('[data-ebene="baelle"]')).toBeTruthy()
  })

  it('nennt bei einer Uebung ohne gezaehlte Durchgaenge Punkte je Versuch', () => {
    zeichne(
      uebung({
        scoring: {
          mode: 'pocket',
          targetZone: null,
          thresholds: { ...DEFAULT_THRESHOLDS },
          scratchRisk: false,
        },
      }),
      1.5,
    )
    const kasten = screen.getByRole('complementary', { name: 'Zur Übung' })
    expect(kasten.textContent).toContain('1,5 Punkte je Versuch sind 100\u00A0%')
  })
})
