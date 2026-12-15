import { describe, expect, it } from 'vitest'
import {
  SFA_BADGES,
  badgeFor,
  exerciseMaxPoints,
  exerciseResult,
  feverCurve,
  levelMaxPoints,
  levelResult,
  sfaPercent,
  sfaSessions,
} from './sfa'
import type { SfaExercise, SfaLevel } from './sfa'
import type { Session } from './types'

const TAG = 24 * 60 * 60 * 1000
// Mittag, damit kein Tag durch die Zeitzone kippt.
const START = new Date(2026, 10, 3, 12).getTime()

let zaehler = 0
function einheit(shotId: string, hits: number[], tag: number, extra = 0): Session {
  const ende = START + tag * TAG + extra
  return {
    id: `s${++zaehler}`,
    shotId,
    playerId: 'p',
    format: 'custom',
    attempts: hits.length,
    results: hits.map((h, i) => ({
      index: i,
      pocketed: false,
      scratch: false,
      cueBallEnd: null,
      hits: h,
      points: 0,
    })),
    score: 0,
    proficiency: 'beginning',
    workoutId: 'w',
    startedAt: ende - 1000,
    finishedAt: ende,
  }
}

const TEMPO: SfaExercise = {
  nr: 1,
  name: 'Geschwindigkeits-Kontrolle',
  target: 3,
  parts: [{ shotId: 'tempo', attempts: 5 }],
}

describe('Prozent zum Zielwert', () => {
  it('rechnet das Beispiel vom Papierbogen nach: 2+3+3+2+4 ergibt Schnitt 2,8 und 93,3 Prozent', () => {
    const r = exerciseResult(TEMPO, [einheit('tempo', [2, 3, 3, 2, 4], 0)])
    expect(r.average).toBeCloseTo(2.8, 10)
    expect(r.percent).toBeCloseTo(93.33, 2)
    expect(r.points).toBe(93)
  })

  it('kennt keinen Deckel: der Maximalwert 4,0 bei Zielwert 3,0 sind 133 Prozent', () => {
    expect(sfaPercent(4, 3)).toBeCloseTo(133.33, 2)
    expect(exerciseResult(TEMPO, [einheit('tempo', [4, 4, 4, 4, 4], 0)]).points).toBe(133)
  })

  it('gibt 0 bei unsinnigem Zielwert statt Unendlich', () => {
    expect(sfaPercent(2, 0)).toBe(0)
  })

  it('wertet den letzten Termin, nicht den besten', () => {
    const r = exerciseResult(TEMPO, [
      einheit('tempo', [4, 4, 4, 4, 4], 0),
      einheit('tempo', [1, 1, 1, 1, 1], 1),
    ])
    expect(r.average).toBe(1)
    expect(r.playedAt).toBe(START + TAG)
  })

  it('zaehlt eine nie gespielte Uebung mit 0', () => {
    const r = exerciseResult(TEMPO, [])
    expect(r).toMatchObject({ average: null, percent: 0, points: 0, playedAt: null, complete: false })
  })
})

describe('Hoechstwert einer Uebung', () => {
  it('teilt den Hoechstwert je Durchgang durch den Zielwert und rundet', () => {
    expect(exerciseMaxPoints(TEMPO, () => 4)).toBe(133)
  })

  it('mittelt bei mehreren Teilen ueber alle Durchgaenge', () => {
    const zwei: SfaExercise = {
      nr: 7,
      name: 'Press Bande',
      target: 4,
      parts: [
        { shotId: 'a', attempts: 3 },
        { shotId: 'b', attempts: 3 },
      ],
    }
    // (3 x 6 + 3 x 10) / 6 = 8, durch 4: 200.
    expect(exerciseMaxPoints(zwei, (id) => (id === 'a' ? 6 : 10))).toBe(200)
  })

  it('ist unbekannt, wenn eine Teiluebung fehlt', () => {
    expect(exerciseMaxPoints(TEMPO, () => undefined)).toBeNull()
    const level: SfaLevel = { level: 0, exercises: [TEMPO] }
    expect(levelMaxPoints(level, () => undefined)).toBeNull()
    expect(levelMaxPoints(level, () => 4)).toBe(133)
  })
})

describe('Uebung aus zwei Teiluebungen', () => {
  const ZWEI: SfaExercise = {
    nr: 4,
    name: 'Position',
    target: 2,
    parts: [
      { shotId: 'klein', attempts: 3 },
      { shotId: 'gross', attempts: 3 },
    ],
  }

  it('mittelt alle Durchgaenge beider Teile zusammen und teilt dann einmal durch den Zielwert', () => {
    const r = exerciseResult(ZWEI, [einheit('klein', [1, 1, 1], 0), einheit('gross', [3, 3, 3], 0)])
    // (3 + 9) / 6 = 2,0 -> 100 Prozent. Der Mittelwert der Teilprozente
    // (50 und 150) ergaebe hier dasselbe, bei ungleich vielen Durchgaengen
    // aber nicht - darum zaehlt der gemeinsame Schnitt.
    expect(r.average).toBe(2)
    expect(r.points).toBe(100)
    expect(r.complete).toBe(true)
  })

  it('zaehlt einen fehlenden Teil mit null Treffern in allen seinen Durchgaengen', () => {
    const r = exerciseResult(ZWEI, [einheit('klein', [2, 2, 2], 0)])
    expect(r.average).toBe(1)
    expect(r.points).toBe(50)
    expect(r.complete).toBe(false)
    expect(r.missing).toBe(1)
  })

  it('wertet fuenf Teile mit je einem Durchgang wie die Standardbaelle', () => {
    const FUENF: SfaExercise = {
      nr: 9,
      name: 'Standardbälle',
      target: 2,
      parts: [1, 2, 3, 4, 5].map((n) => ({ shotId: `std${n}`, attempts: 1 })),
    }
    // Drei gespielt mit 3, 2 und 1 Treffern; zwei fehlen mit null.
    // (3 + 2 + 1 + 0 + 0) / 5 = 1,2 -> 60 Prozent.
    const r = exerciseResult(FUENF, [
      einheit('std1', [3], 0),
      einheit('std2', [2], 0),
      einheit('std3', [1], 0),
    ])
    expect(r.average).toBeCloseTo(1.2, 9)
    expect(r.points).toBe(60)
    expect(r.complete).toBe(false)
    expect(r.missing).toBe(2)
    const voll = exerciseResult(FUENF, [1, 2, 3, 4, 5].map((n) => einheit(`std${n}`, [3], 0)))
    expect(voll.points).toBe(150)
    expect(voll.missing).toBe(0)
  })
})

describe('Gesamtwertung und Abzeichen', () => {
  const LEVEL: SfaLevel = {
    level: 0,
    exercises: Array.from({ length: 10 }, (_, i) => ({
      nr: i + 1,
      name: `Übung ${i + 1}`,
      target: 3,
      parts: [{ shotId: `u${i + 1}`, attempts: 5 }],
    })),
  }

  it('addiert die zehn Punktwerte, und 1.000 ist kein Deckel', () => {
    const alle = LEVEL.exercises.map((e) => einheit(e.parts[0].shotId, [4, 4, 4, 4, 4], 0))
    const r = levelResult(LEVEL, alle)
    expect(r.total).toBe(1330)
    expect(r.played).toBe(10)
    // Ueber 999 bleibt es beim obersten Abzeichen des Levels.
    expect(r.badge?.name).toBe('Schwarz-Weiß')
  })

  it('zaehlt nicht gespielte Uebungen mit 0', () => {
    const r = levelResult(LEVEL, [einheit('u1', [3, 3, 3, 3, 3], 0)])
    expect(r.total).toBe(100)
    expect(r.played).toBe(1)
    expect(r.badge).toBeNull()
  })

  it('vergibt die Abzeichen nach der Tabelle, je Level eigene Grenzen', () => {
    expect(badgeFor(0, 599)).toBeNull()
    expect(badgeFor(0, 600)?.name).toBe('Weiß')
    expect(badgeFor(0, 799)?.name).toBe('Weiß')
    expect(badgeFor(0, 800)?.name).toBe('Schwarz-Weiß')
    expect(badgeFor(1, 800)?.name).toBe('Dunkelgrün')
    expect(badgeFor(2, 650)?.name).toBe('Hellblau')
    expect(badgeFor(3, 549)).toBeNull()
    expect(badgeFor(3, 550)?.name).toBe('Schwarz')
    expect(badgeFor(3, 700)?.name).toBe('Rot')
    expect(badgeFor(3, 850)?.name).toBe('Gold')
    for (const liste of Object.values(SFA_BADGES)) {
      const grenzen = liste.map((b) => b.from)
      expect(grenzen).toEqual([...grenzen].sort((a, b) => a - b))
    }
  })
})

describe('Fieberkurve', () => {
  it('setzt einen Punkt je Tag, mit der letzten Einheit des Tags', () => {
    const kurve = feverCurve(TEMPO, [
      einheit('tempo', [1, 1, 1, 1, 1], 0),
      einheit('tempo', [2, 3, 3, 2, 4], 0, 60_000),
      einheit('tempo', [3, 3, 3, 3, 3], 2),
      einheit('fremd', [4, 4, 4, 4, 4], 1),
    ])
    expect(kurve.map((t) => t.average)).toEqual([2.8, 3])
    expect(kurve[0].hits).toEqual([2, 3, 3, 2, 4])
    expect(kurve[1].day - kurve[0].day).toBe(2 * TAG)
  })
})

describe('Einheiten eines SFA-Teils', () => {
  it('nimmt nur abgeschlossene Einheiten dieses Workouts', () => {
    const offen = { ...einheit('tempo', [4], 0), finishedAt: null }
    const fremd = { ...einheit('tempo', [4], 0), workoutId: 'anderes' }
    const lose = { ...einheit('tempo', [4], 0), workoutId: undefined }
    const gut = einheit('tempo', [4], 0)
    expect(sfaSessions([offen, fremd, lose, gut], 'w')).toEqual([gut])
  })
})
