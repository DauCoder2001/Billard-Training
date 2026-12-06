/**
 * Das gewaehlte Werkzeug bleibt stehen (Befund 73).
 *
 * Wer eine Aufstellung baut, setzt mehrere Baelle hintereinander. Bis 0.13.6
 * sprang das Werkzeug nach jedem Ball zurueck auf "Auswahl", man musste also
 * zwischen jedem Ball einmal zusaetzlich tippen. Der Weisse ist die Ausnahme:
 * von ihm gibt es nur einen.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { createShot } from '@/domain/shot'
import { atRailGap, clampField, useBuilder } from './store'

beforeEach(() => {
  useBuilder.getState().init(createShot({ balls: [], paths: [] }), true)
})

describe('Einen Ball setzen', () => {
  it('laesst das Werkzeug fuer den naechsten Objektball stehen', () => {
    const laden = useBuilder.getState()
    laden.setMode('addObject')

    laden.addBall('object', { x: 20, y: 20 })
    expect(useBuilder.getState().mode).toBe('addObject')

    useBuilder.getState().addBall('object', { x: 40, y: 20 })

    expect(useBuilder.getState().mode).toBe('addObject')
    expect(useBuilder.getState().shot.balls).toHaveLength(2)
  })

  it('gilt genauso fuer Stoerball und Geisterball', () => {
    for (const [werkzeug, art] of [
      ['addObstacle', 'obstacle'],
      ['addGhost', 'ghost'],
    ] as const) {
      useBuilder.getState().setMode(werkzeug)
      useBuilder.getState().addBall(art, { x: 30, y: 30 })

      expect(useBuilder.getState().mode).toBe(werkzeug)
    }
  })

  it('schaltet nach dem Weissen zurueck auf Auswahl', () => {
    useBuilder.getState().setMode('addCue')

    useBuilder.getState().addBall('cue', { x: 25, y: 25 })

    // Ein zweiter Weisser waere nicht erlaubt, und sein Knopf wird grau -
    // ein stehengebliebenes Werkzeug taete hier nichts mehr.
    expect(useBuilder.getState().mode).toBe('select')
  })

  it('waehlt den neu gesetzten Ball aus', () => {
    useBuilder.getState().setMode('addObject')

    useBuilder.getState().addBall('object', { x: 20, y: 20 })

    const { shot, selectedBallId } = useBuilder.getState()
    expect(selectedBallId).toBe(shot.balls[0].id)
  })
})

/**
 * Die Ballleiste (0.22.0).
 *
 * Bis 0.21.8 vergab der Baukasten die Nummer selbst: immer die kleinste
 * freie. Die Leiste laesst den Nutzer waehlen - und greift einen Ball, der
 * schon liegt.
 */
describe('Einen Ball in der Leiste waehlen', () => {
  it('legt die gewaehlte Nummer statt der kleinsten freien', () => {
    useBuilder.getState().ballWaehlen(9)
    expect(useBuilder.getState().mode).toBe('addObject')
    expect(useBuilder.getState().pendingNumber).toBe(9)

    useBuilder.getState().addBall('object', { x: 20, y: 20 })

    const [ball] = useBuilder.getState().shot.balls
    expect(ball.number).toBe(9)
    // Die Wahl ist verbraucht; der naechste Ball bekommt wieder die
    // kleinste freie Nummer.
    expect(useBuilder.getState().pendingNumber).toBeNull()
    useBuilder.getState().addBall('object', { x: 40, y: 20 })
    expect(useBuilder.getState().shot.balls[1].number).toBe(1)
  })

  it('waehlt einen Ball aus, der schon liegt, statt ihn zweimal zu legen', () => {
    useBuilder.getState().ballWaehlen(9)
    useBuilder.getState().addBall('object', { x: 20, y: 20 })
    const id = useBuilder.getState().shot.balls[0].id
    useBuilder.getState().setMode('addObject')

    useBuilder.getState().ballWaehlen(9)

    expect(useBuilder.getState().selectedBallId).toBe(id)
    // Ausgewaehlt wird im Auswahlmodus: sonst legte der naechste Tipp auf
    // das Tuch einen weiteren Ball, statt den gewaehlten zu fassen.
    expect(useBuilder.getState().mode).toBe('select')
    expect(useBuilder.getState().pendingNumber).toBeNull()
    expect(useBuilder.getState().shot.balls).toHaveLength(1)
  })

  it('gibt die Nummer dem Stoerball, wenn dessen Werkzeug ansteht', () => {
    useBuilder.getState().setMode('addObstacle')
    useBuilder.getState().ballWaehlen(12)

    // Die Leiste sagt die Nummer, die Werkzeuge links die Art.
    expect(useBuilder.getState().mode).toBe('addObstacle')
    useBuilder.getState().addBall('obstacle', { x: 20, y: 20 })

    const [ball] = useBuilder.getState().shot.balls
    expect(ball.kind).toBe('obstacle')
    expect(ball.number).toBe(12)
  })

  it('haelt die Nummer beim Wechsel zwischen Objekt- und Stoerball', () => {
    useBuilder.getState().ballWaehlen(9)
    useBuilder.getState().setMode('addObstacle')
    expect(useBuilder.getState().pendingNumber).toBe(9)

    // Jedes andere Werkzeug hat mit der Nummer nichts zu tun.
    useBuilder.getState().setMode('zone')
    expect(useBuilder.getState().pendingNumber).toBeNull()
  })

  it('setzt den Weissen und waehlt ihn beim zweiten Mal aus', () => {
    useBuilder.getState().ballWaehlen('cue')
    expect(useBuilder.getState().mode).toBe('addCue')

    useBuilder.getState().addBall('cue', { x: 25, y: 25 })
    const id = useBuilder.getState().shot.balls[0].id
    useBuilder.getState().ballWaehlen('cue')

    expect(useBuilder.getState().selectedBallId).toBe(id)
    expect(useBuilder.getState().mode).toBe('select')
    expect(useBuilder.getState().shot.balls).toHaveLength(1)
  })

  it('faellt auf die kleinste freie Nummer zurueck, wenn die gewaehlte inzwischen liegt', () => {
    // Nachgestellt: die Wahl steht, und der Ball kommt auf einem anderen
    // Weg auf den Tisch - etwa ueber "Rack 9".
    useBuilder.getState().ballWaehlen(3)
    useBuilder.getState().change((s) => ({
      ...s,
      balls: [{ id: 'x', kind: 'object', number: 3, order: 1, x: 10, y: 10 }],
    }))

    useBuilder.getState().addBall('object', { x: 40, y: 20 })

    const neu = useBuilder.getState().shot.balls[1]
    expect(neu.number).toBe(1)
  })
})

describe('Mehrere Weisse', () => {
  it('nummeriert die Weissen, sobald es zwei gibt, und nimmt die Nummer beim letzten wieder weg', () => {
    const laden = useBuilder.getState()
    laden.addBall('cue', { x: 12.5, y: 5.625 })
    expect(useBuilder.getState().shot.balls[0].mark).toBeUndefined()

    laden.addBall('cue', { x: 37.5, y: 5.625 })
    laden.addBall('cue', { x: 62.5, y: 5.625 })
    expect(useBuilder.getState().shot.balls.map((b) => b.mark)).toEqual([1, 2, 3])

    // Die mittlere weg: die anderen ruecken nach, ohne Luecke.
    const mitte = useBuilder.getState().shot.balls[1].id
    useBuilder.getState().removeBall(mitte)
    expect(useBuilder.getState().shot.balls.map((b) => b.mark)).toEqual([1, 2])

    useBuilder.getState().removeBall(useBuilder.getState().shot.balls[0].id)
    expect('mark' in useBuilder.getState().shot.balls[0]).toBe(false)
  })

  it('laesst die Nummern der Objektbaelle in Ruhe', () => {
    const laden = useBuilder.getState()
    laden.addBall('object', { x: 50, y: 25 })
    laden.addBall('cue', { x: 20, y: 20 })
    laden.addBall('cue', { x: 30, y: 20 })
    const [objekt] = useBuilder.getState().shot.balls
    expect(objekt.number).toBe(1)
    expect(objekt.mark).toBeUndefined()
  })
})

describe('Abstand zur Bande', () => {
  it('legt den Ball zwei Ballbreiten vor die naechste Bande und hebt es mit "frei" wieder auf', () => {
    expect(atRailGap({ x: 12.5, y: 6 }, 2)).toEqual({ x: 12.5, y: 1.125 + 2 * 2.25 })
    expect(atRailGap({ x: 97, y: 30 }, 1)).toEqual({ x: 100 - 1.125 - 2.25, y: 30 })

    useBuilder.getState().addBall('cue', { x: 12.5, y: 8 })
    const id = useBuilder.getState().shot.balls[0].id
    useBuilder.getState().setRailGap(id, 2)
    expect(useBuilder.getState().shot.balls[0]).toMatchObject({ y: 5.625, railGap: 2 })
    useBuilder.getState().setRailGap(id, 0)
    expect('railGap' in useBuilder.getState().shot.balls[0]).toBe(false)
  })
})

describe('Zielfelder', () => {
  it('haelt ein Feld ganz auf der Spielflaeche', () => {
    expect(clampField({ id: 'f', x: 90, y: 45, w: 25, h: 12.5, label: '' })).toMatchObject({
      x: 75,
      y: 37.5,
    })
  })

  it('nimmt mit dem letzten Feld auch die Liste weg', () => {
    useBuilder.getState().change((s) => ({
      ...s,
      fields: [{ id: 'f1', x: 0, y: 0, w: 25, h: 12.5, label: 'Speed 2' }],
    }))
    useBuilder.getState().selectField('f1')
    useBuilder.getState().removeField('f1')
    expect('fields' in useBuilder.getState().shot).toBe(false)
    expect(useBuilder.getState().selectedFieldId).toBeNull()
  })
})
