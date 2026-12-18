/**
 * Die Machbarkeitspruefung im Baukasten.
 *
 * Zwei Fehler waeren teuer, und der zweite mehr als der erste: ein Hinweis,
 * der ausbleibt, kostet den Nutzer einen Versuch am Tisch. Ein Hinweis, der
 * ohne Grund kommt, kostet ihn das Vertrauen in alle anderen - wer dreimal
 * grundlos gewarnt wird, liest den vierten nicht mehr. Deshalb steht die
 * Gegenprobe an der ganzen mitgelieferten Sammlung am Anfang: die ist
 * spielbar, also darf dort nichts stehen. Sie waechst mit jeder Stufe, und
 * diese Pruefung waechst von allein mit.
 */

import { describe, expect, it } from 'vitest'
import { POCKET_BY_ID, TABLE, ghostBall, pocketAimPoint } from './geometry'
import { MAX_CUT_ANGLE, feasibilityHints, istUnberuehrt } from './feasibility'
import { createShot } from './shot'
import type { Ball, Shot } from './types'
import { seedShots } from '@/data/seed/drills'

const R = TABLE.ballRadius

/** Die Kennungen der gemeldeten Pruefungen, in der Reihenfolge der Ausgabe. */
function checks(shot: Shot): string[] {
  return feasibilityHints(shot).map((h) => h.check)
}

function text(shot: Shot, check: string): string {
  return feasibilityHints(shot).find((h) => h.check === check)?.text ?? ''
}

/** Ein Aufbau aus Baellen, ohne gezeichnete Wege. */
function aufbau(balls: Ball[], patch: Partial<Shot> = {}): Shot {
  return { ...createShot(), balls, paths: [], ...patch }
}

const weisser = (x: number, y: number): Ball => ({ id: 'cue', kind: 'cue', x, y })
const objekt = (x: number, y: number, number = 1): Ball => ({
  id: `obj-${number}`,
  kind: 'object',
  number,
  x,
  y,
  order: number,
})
const stoerer = (x: number, y: number, number = 9): Ball => ({
  id: `st-${number}`,
  kind: 'obstacle',
  number,
  x,
  y,
})

describe('Die mitgelieferten Uebungen', () => {
  it('melden keinen einzigen Hinweis', () => {
    // Die wichtigste Pruefung dieser Datei. Schlaegt sie an, ist entweder
    // eine Uebung kaputt oder eine Regel zu scharf - beides muss man sehen,
    // bevor der Nutzer es sieht.
    const auffaellig = seedShots()
      .map((s) => ({ id: s.id, hinweise: feasibilityHints(s).map((h) => h.text) }))
      .filter((e) => e.hinweise.length > 0)
    expect(auffaellig).toEqual([])
  })
})

describe('Bewertbar', () => {
  it('meldet eine Uebung ohne Objektball und ohne Zielzone als Hindernis', () => {
    const shot = aufbau([weisser(25, 25)], {
      scoring: { ...createShot().scoring, targetZone: null },
      target: { pocketId: null, cheat: 0 },
    })
    const hinweis = feasibilityHints(shot).find((h) => h.check === 'scorable')
    expect(hinweis?.level).toBe('blocker')
  })

  it('schweigt, sobald es eine Zielzone gibt', () => {
    const shot = aufbau([weisser(25, 25)], { target: { pocketId: null, cheat: 0 } })
    expect(checks(shot)).not.toContain('scorable')
  })
})

describe('Baelle getrennt', () => {
  it('meldet zwei Baelle, die ineinander liegen, und nennt beide', () => {
    const shot = aufbau([weisser(25, 25), objekt(26, 25), stoerer(60, 40)])
    expect(checks(shot)).toContain('overlap')
    expect(text(shot, 'overlap')).toBe('Die Weiße und Kugel 1 liegen ineinander.')
  })

  it('laesst zwei Baelle gelten, die sich gerade beruehren', () => {
    const shot = aufbau([weisser(25, 25), objekt(25 + TABLE.ballDiameter, 25)])
    expect(checks(shot)).not.toContain('overlap')
  })

  it('zaehlt den Geisterball nicht mit', () => {
    // Er ist eine Markierung, kein Ball: er darf genau dort liegen, wo der
    // Weisse im Moment des Treffens steht.
    const shot = aufbau([
      weisser(25, 25),
      objekt(62.5, 25),
      { id: 'g', kind: 'ghost', x: 25, y: 25 },
    ])
    expect(checks(shot)).not.toContain('overlap')
  })
})

describe('Schnittwinkel', () => {
  it('meldet einen Schnitt jenseits der Grenze', () => {
    // Der Weisse steht fast neben dem Geisterball: der Objektball wird nur
    // noch gestreift.
    const ziel = pocketAimPoint(POCKET_BY_ID.br)
    const ball = { x: 62.5, y: 25 }
    const ghost = ghostBall(ball, ziel)
    // Senkrecht zur Laufrichtung des Objektballs steht der Schnitt bei 90
    // Grad; ein Stueck zurueck ergibt knapp darunter.
    const quer = { x: -(ball.y - ghost.y), y: ball.x - ghost.x }
    const laenge = Math.hypot(quer.x, quer.y)
    const shot = aufbau([
      weisser(ghost.x + (quer.x / laenge) * 20 - (ball.x - ghost.x) * 0.2,
        ghost.y + (quer.y / laenge) * 20 - (ball.y - ghost.y) * 0.2),
      objekt(ball.x, ball.y),
    ])
    expect(checks(shot)).toContain('cutAngle')
    expect(text(shot, 'cutAngle')).toContain(`Über ${MAX_CUT_ANGLE}°`)
  })

  it('schweigt beim geraden Ball', () => {
    const ziel = pocketAimPoint(POCKET_BY_ID.br)
    const ball = { x: 62.5, y: 25 }
    const ghost = ghostBall(ball, ziel)
    const zurueck = { x: ghost.x - ball.x, y: ghost.y - ball.y }
    const laenge = Math.hypot(zurueck.x, zurueck.y)
    const shot = aufbau([
      weisser(ghost.x + (zurueck.x / laenge) * 15, ghost.y + (zurueck.y / laenge) * 15),
      objekt(ball.x, ball.y),
    ])
    expect(checks(shot)).not.toContain('cutAngle')
  })
})

describe('Sichtlinie', () => {
  it('meldet einen Ball zwischen dem Weissen und dem Objektball', () => {
    const ziel = pocketAimPoint(POCKET_BY_ID.br)
    const ghost = ghostBall({ x: 62.5, y: 25 }, ziel)
    const cue = { x: 25, y: 25 }
    const mitte = { x: (cue.x + ghost.x) / 2, y: (cue.y + ghost.y) / 2 }
    const shot = aufbau([weisser(cue.x, cue.y), objekt(62.5, 25), stoerer(mitte.x, mitte.y)])
    expect(checks(shot)).toContain('sightLine')
    expect(text(shot, 'sightLine')).toBe('Störkugel 9 steht im Weg der Weißen.')
  })

  it('schweigt, wenn der Ball weit neben der Linie liegt', () => {
    const shot = aufbau([weisser(25, 25), objekt(62.5, 25), stoerer(44, 45)])
    expect(checks(shot)).not.toContain('sightLine')
  })

  it('haelt den Objektball nicht fuer sein eigenes Hindernis', () => {
    // Befund 82: Der Objektball steht genau einen Balldurchmesser hinter
    // dem Geisterball - haargenau auf der Grenze, an der die Pruefung
    // abschneidet. Gerechnet kam fuer denselben Abstand einmal
    // 2,250000000000001 heraus (zum Geisterball) und einmal
    // 2,249999999999999 (zur Strecke), und damit meldete sich der Ball
    // selbst. Ob eine Uebung es traf, entschied die sechzehnte
    // Nachkommastelle - also wird hier ueber einen ganzen Faecher von
    // Schnittwinkeln geprueft, nicht an einem einzelnen Aufbau.
    const ziel = pocketAimPoint(POCKET_BY_ID.bl)
    const ball = { x: 12.5, y: 12.5 }
    const ghost = ghostBall(ball, ziel)
    const zurueck = Math.atan2(ghost.y - ball.y, ghost.x - ball.x)
    const getroffen: string[] = []
    for (let grad = 0; grad <= 60; grad += 1) {
      const w = zurueck + (grad * Math.PI) / 180
      const shot = aufbau([
        weisser(ghost.x + Math.cos(w) * 28, ghost.y + Math.sin(w) * 28),
        objekt(ball.x, ball.y),
      ])
      if (checks(shot).includes('sightLine')) getroffen.push(`${grad}°`)
    }
    expect(getroffen).toEqual([])
  })

  it('meldet den Objektball weiterhin, wenn der Weisse ueber die Bande kommt', () => {
    // Beim Kick endet das erste Stueck an der Bande, nicht am
    // Geisterball. Ein Objektball davor steht dann wirklich im Weg, und
    // die Ausnahme von Befund 82 darf dort nicht greifen.
    const shot = aufbau([weisser(25, 25), objekt(40, 25)], {
      paths: [
        {
          id: 'path-cue',
          ballId: 'cue',
          role: 'cue',
          segments: [{ to: { x: 60, y: 25 }, rail: true }],
        },
      ],
    })
    expect(checks(shot)).toContain('sightLine')
    expect(text(shot, 'sightLine')).toBe('Kugel 1 steht im Weg der Weißen.')
  })
})

describe('Weg des Objektballs und Tasche', () => {
  it('meldet einen Ball, der die Tasche verdeckt', () => {
    const ziel = pocketAimPoint(POCKET_BY_ID.br)
    const ball = { x: 62.5, y: 25 }
    const mitte = { x: (ball.x + ziel.x) / 2, y: (ball.y + ziel.y) / 2 }
    const shot = aufbau([weisser(25, 25), objekt(ball.x, ball.y), stoerer(mitte.x, mitte.y)])
    expect(checks(shot)).toContain('pocketBlocked')
    expect(text(shot, 'pocketBlocked')).toBe('Störkugel 9 verdeckt die Tasche.')
  })

  it('haelt den zweiten Ball einer Kombination nicht fuer ein Hindernis', () => {
    // Er steht am Ende des ersten Stuecks: dort ist er das Ziel, nicht das
    // Hindernis. Ohne diese Regel meldete jede Kombination einen Hinweis.
    const zweiter = { x: 70, y: 25 }
    const shot = aufbau([weisser(25, 25), objekt(45, 25), objekt(zweiter.x, zweiter.y, 2)], {
      paths: [
        {
          id: 'p',
          ballId: 'obj-1',
          role: 'object',
          segments: [{ to: zweiter }],
        },
      ],
    })
    expect(checks(shot)).not.toContain('objectPath')
    expect(checks(shot)).not.toContain('pocketBlocked')
  })

  it('haelt den Objektball beim Bandenball nicht fuer sein eigenes Hindernis', () => {
    // Eine Kugelbreite vor der Bande, quer in die Ecke gegenueber: Er laeuft
    // fast denselben Weg zurueck, keine halbe Kugelbreite neben seiner
    // Ausgangsstelle - die ist dann aber laengst frei.
    const ball = { x: 6.25, y: TABLE.width - R - TABLE.ballDiameter }
    const tasche = pocketAimPoint(POCKET_BY_ID.bl)
    const linie = TABLE.width - R
    const t = (linie - ball.y) / (2 * linie - tasche.y - ball.y)
    const bande = { x: ball.x + (tasche.x - ball.x) * t, y: linie }
    const shot = aufbau([weisser(25, 25), objekt(ball.x, ball.y)], {
      target: { pocketId: 'bl', cheat: 0 },
      paths: [
        {
          id: 'p',
          ballId: 'obj-1',
          role: 'object',
          segments: [{ to: bande, rail: true }, { to: tasche }],
        },
      ],
    })
    expect(checks(shot)).not.toContain('objectPath')
    expect(checks(shot)).not.toContain('pocketBlocked')
  })

  it('meldet einen Ball auf dem ersten Stueck getrennt von der Tasche', () => {
    const shot = aufbau([weisser(25, 10), objekt(40, 25), stoerer(55, 25)], {
      paths: [
        {
          id: 'p',
          ballId: 'obj-1',
          role: 'object',
          segments: [{ to: { x: 70, y: 25 } }],
        },
      ],
    })
    expect(checks(shot)).toContain('objectPath')
    expect(text(shot, 'objectPath')).toBe('Störkugel 9 steht im Weg der Objektkugel.')
  })
})

describe('Platz fuer das Queue', () => {
  it('meldet den Weissen an der Bande, wenn der Stoss von ihr wegfuehrt', () => {
    // Der Weisse klebt an der unteren Langbande und soll quer ueber den
    // Tisch: das Queue laege ueber der Bande.
    const shot = aufbau([weisser(30, R + 0.2), objekt(30, 40)], {
      target: { pocketId: 'tl', cheat: 0 },
    })
    expect(checks(shot)).toContain('cueRoom')
    expect(text(shot, 'cueRoom')).toContain('unteren Langbande')
  })

  it('schweigt, wenn der Weisse an der Bande entlangspielt', () => {
    // Dieselbe Enge, aber das Queue liegt neben der Bande statt darueber.
    const shot = aufbau([weisser(20, R + 0.2), objekt(70, R + 0.2)], {
      target: { pocketId: 'br', cheat: 0 },
    })
    expect(checks(shot)).not.toContain('cueRoom')
  })

  it('schweigt, wenn die Uebung das Queue ausdruecklich erhoeht', () => {
    // Dieselbe Lage wie oben, aber erhoeht gespielt: die Enge ist gewollt.
    const flach = aufbau([weisser(30, R + 0.2), objekt(30, 40)], {
      target: { pocketId: 'tl', cheat: 0 },
    })
    const shot = { ...flach, attributes: { ...flach.attributes, elevation: 10 } }
    expect(checks(shot)).not.toContain('cueRoom')
  })

  it('schweigt bei einem Weissen mit Luft zur Bande', () => {
    const shot = aufbau([weisser(30, 20), objekt(30, 40)], {
      target: { pocketId: 'tl', cheat: 0 },
    })
    expect(checks(shot)).not.toContain('cueRoom')
  })
})

describe('Der Geisterball auf dem Tisch', () => {
  it('meldet einen Objektball, der nicht in diese Tasche zu spielen ist', () => {
    // Der Fall aus der Sammlung (0.19.1): ein an der oberen Langbande
    // festliegender Ball, der in die Ecke oben rechts soll. Der Zielpunkt
    // in der Muendung liegt tiefer als der Ball, also faellt die
    // Anspiellinie leicht ab - und der Weisse muesste im Augenblick des
    // Treffens in der Bande stehen.
    const shot = aufbau([weisser(30, 40), objekt(60, TABLE.width - R)], {
      target: { pocketId: 'tr', cheat: 0 },
    })
    expect(checks(shot)).toContain('ghostOnTable')
    expect(text(shot, 'ghostOnTable')).toContain('außerhalb der Spielfläche')
  })

  it('schweigt, sobald der Ball von der Bande weg liegt', () => {
    // Zweieinhalb Zoll genuegen: so steht es in der Sammlung.
    const shot = aufbau([weisser(30, 40), objekt(60, TABLE.width - 2.5)], {
      target: { pocketId: 'tr', cheat: 0 },
    })
    expect(checks(shot)).not.toContain('ghostOnTable')
  })

  it('nennt, wie weit der Weisse danebenstuende', () => {
    const objektBall = objekt(60, TABLE.width - R)
    const shot = aufbau([weisser(30, 40), objektBall], {
      target: { pocketId: 'tr', cheat: 0 },
    })
    const ghost = ghostBall(
      { x: objektBall.x, y: objektBall.y },
      pocketAimPoint(POCKET_BY_ID.tr, 0),
    )
    const ueber = ghost.y - (TABLE.width - R)
    expect(ueber).toBeGreaterThan(0)
    expect(text(shot, 'ghostOnTable')).toContain(`${ueber.toFixed(2)}"`)
  })
})

describe('Die Reihenfolge der Hinweise', () => {
  it('nennt das Hindernis vor den Hinweisen und folgt sonst dem Stoss', () => {
    // Ohne Objektball und ohne Zielzone, dazu zwei Baelle ineinander.
    const shot = aufbau([weisser(25, 25), stoerer(26, 25)], {
      scoring: { ...createShot().scoring, targetZone: null },
      target: { pocketId: null, cheat: 0 },
    })
    expect(checks(shot).slice(0, 2)).toEqual(['scorable', 'overlap'])
  })
})

describe('Der leere Tisch einer neuen Uebung', () => {
  /** Wie der Baukasten eine neue Uebung anlegt (siehe BuilderPage). */
  const leer = (): Shot =>
    createShot({
      balls: [],
      paths: [],
      scoring: { ...createShot().scoring, targetZone: null },
    })

  it('bekommt keinen einzigen Hinweis', () => {
    expect(feasibilityHints(leer())).toEqual([])
  })

  it('meldet aber wieder, sobald der erste Ball liegt', () => {
    // Die Gegenprobe: Ein Weisser allein ist ohne Objektball und ohne
    // Zielzone nicht zu bewerten - genau das soll dann dastehen.
    const mitBall = { ...leer(), balls: [weisser(25, 25)] }
    expect(checks(mitBall)).toContain('scorable')
  })

  it('gilt nur, solange wirklich nichts daliegt', () => {
    expect(istUnberuehrt(leer())).toBe(true)
    expect(istUnberuehrt({ ...leer(), balls: [weisser(25, 25)] })).toBe(false)
    expect(
      istUnberuehrt({
        ...leer(),
        scoring: { ...leer().scoring, targetZone: { x: 75, y: 12.5, r: 6 } },
      }),
    ).toBe(false)
    expect(
      istUnberuehrt({
        ...leer(),
        scoring: { ...leer().scoring, avoidZone: { x: 50, y: 25, r: 6 } },
      }),
    ).toBe(false)
  })
})
