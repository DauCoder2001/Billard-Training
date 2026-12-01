/**
 * Die Anspiellinie eines Stosses: Wohin zielt der Objektball, und von wo
 * laeuft der Weisse auf ihn zu?
 *
 * Beides stand bis 0.20.3 fest: Ziel war immer die Tasche, Ausgangspunkt
 * immer die Lage des Weissen. Beim Bandenball und beim Kick stimmt weder
 * das eine noch das andere - der Objektball laeuft zur Bande, und der
 * Weisse kommt von einer. Die Zahlen dazu stehen in drills.test.ts, wo die
 * ganze Sammlung gegen ihren gebauten Schnittwinkel geprueft wird; hier
 * steht die Regel selbst.
 */

import { describe, expect, it } from 'vitest'
import { TABLE, controlThrough, distance, ghostBall } from './geometry'
import {
  aimPoint,
  computeCutAngle,
  createShot,
  cueApproachPoint,
  cueBall,
  objectAimPoint,
  objectBalls,
} from './shot'
import type { BallPath, Point, Shot } from './types'

/** Ein Stoss in Standardlage: Weisser (25/25), Objektball (62,5/25). */
function basis(): Shot {
  return createShot()
}

function objektId(shot: Shot): string {
  return objectBalls(shot)[0].id
}

function mitWeg(shot: Shot, weg: BallPath): Shot {
  return { ...shot, paths: [...shot.paths, weg] }
}

describe('Wohin der Objektball zielt', () => {
  it('nimmt die Tasche, solange kein Weg gezeichnet ist', () => {
    const shot = basis()
    expect(shot.paths).toEqual([])
    expect(objectAimPoint(shot)).toEqual(aimPoint(shot))
  })

  it('nimmt den ersten Punkt seines Weges, nicht dessen Ende', () => {
    // Der Bandenball: ueber die obere Bande in die Ecke. Der Objektball
    // laeuft zur Bande, die Tasche erreicht er erst danach.
    const shot = basis()
    const bande: Point = { x: 70, y: TABLE.width - TABLE.ballRadius }
    const mit = mitWeg(shot, {
      id: 'weg',
      ballId: objektId(shot),
      role: 'object',
      segments: [
        { to: bande, rail: true },
        { to: aimPoint(shot) as Point },
      ],
    })
    expect(objectAimPoint(mit)).toEqual(bande)

    // Der Geisterball liegt damit auf der Gegenseite der Bande, nicht auf
    // der Gegenseite der Tasche.
    const obj = objectBalls(mit)[0]
    const ghost = ghostBall({ x: obj.x, y: obj.y }, bande)
    expect(ghost.y).toBeLessThan(obj.y)
    expect(distance(ghost, obj)).toBeCloseTo(TABLE.ballDiameter, 9)
  })

  it('folgt bei einem gebogenen Segment seiner Anfangsrichtung', () => {
    // Durch den Punkt, nicht auf ihn zu: Eine Kurve laeuft anfangs auf
    // ihren Kontrollpunkt zu. Das Ende des Segments sagt die Richtung am
    // Treffpunkt nicht.
    const shot = basis()
    const obj = objectBalls(shot)[0]
    const ende: Point = { x: 90, y: 10 }
    const durch: Point = { x: 80, y: 30 }
    const mit = mitWeg(shot, {
      id: 'weg',
      ballId: obj.id,
      role: 'object',
      segments: [{ to: ende, curve: durch }],
    })
    expect(objectAimPoint(mit)).toEqual(controlThrough({ x: obj.x, y: obj.y }, durch, ende))
    expect(objectAimPoint(mit)).not.toEqual(ende)
  })
})

describe('Von wo der Weisse kommt', () => {
  it('ist ohne Bandenweg seine eigene Lage', () => {
    const shot = basis()
    const cue = cueBall(shot) as { x: number; y: number }
    expect(cueApproachPoint(shot)).toEqual({ x: cue.x, y: cue.y })
  })

  it('ist beim Kick die Bande vor dem Treffer', () => {
    const shot = basis()
    const obj = objectBalls(shot)[0]
    const ghost = ghostBall({ x: obj.x, y: obj.y }, aimPoint(shot) as Point)
    const bande: Point = { x: 40, y: TABLE.ballRadius }
    const mit = mitWeg(shot, {
      id: 'weg-weisser',
      ballId: (cueBall(shot) as { id: string }).id,
      role: 'cue',
      segments: [
        { to: bande, rail: true },
        { to: ghost },
      ],
    })
    expect(cueApproachPoint(mit)).toEqual(bande)
  })

  it('zaehlt eine Bande nach dem Treffer nicht mit', () => {
    // Bei der Karambolage laeuft der Weisse nach dem Treffer weiter und
    // kann dabei eine Bande nehmen. Mit dem Anspielen hat sie nichts zu
    // tun - sonst stuende die Anspiellinie hinterher auf dem Kopf.
    const shot = basis()
    const cue = cueBall(shot) as { id: string; x: number; y: number }
    const obj = objectBalls(shot)[0]
    const ghost = ghostBall({ x: obj.x, y: obj.y }, aimPoint(shot) as Point)
    const mit = mitWeg(shot, {
      id: 'weg-weisser',
      ballId: cue.id,
      role: 'cue',
      segments: [
        { to: ghost },
        { to: { x: 80, y: TABLE.ballRadius }, rail: true },
      ],
    })
    expect(cueApproachPoint(mit)).toEqual({ x: cue.x, y: cue.y })
  })
})

describe('Der Schnittwinkel folgt beidem', () => {
  it('bleibt null, wenn der Weisse gerade auf den Bandenpunkt stoesst', () => {
    const shot = basis()
    const obj = objectBalls(shot)[0]
    const bande: Point = { x: 70, y: TABLE.width - TABLE.ballRadius }
    const ghost = ghostBall({ x: obj.x, y: obj.y }, bande)
    // Der Weisse genau auf der Verlaengerung hinter dem Geisterball: ein
    // gerader Stoss, auch wenn die Tasche ganz woanders liegt.
    const weg = {
      x: ghost.x + (ghost.x - obj.x) * 4,
      y: ghost.y + (ghost.y - obj.y) * 4,
    }
    const gelegt: Shot = {
      ...shot,
      balls: shot.balls.map((b) => (b.kind === 'cue' ? { ...b, ...weg } : b)),
    }
    const mit = mitWeg(gelegt, {
      id: 'weg',
      ballId: obj.id,
      role: 'object',
      segments: [
        { to: bande, rail: true },
        { to: aimPoint(shot) as Point },
      ],
    })
    expect(computeCutAngle(mit)).toBe(0)
    // Ohne den Weg waere dieselbe Lage ein weiter Schnitt auf die Tasche.
    expect(computeCutAngle(gelegt)).toBeGreaterThan(30)
  })
})
