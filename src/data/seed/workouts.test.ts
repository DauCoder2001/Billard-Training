import { describe, expect, it } from 'vitest'
import { BUILTIN_WORKOUTS, builtinWorkout, isBuiltinWorkout } from './workouts'
import { seedShots } from './drills'

describe('Die mitgelieferten Workouts', () => {
  it('stehen in der Reihenfolge der Seite: erst die vier SFA-Teile, dann die beiden weiteren', () => {
    expect(BUILTIN_WORKOUTS.map((w) => [w.name, w.group])).toEqual([
      ['SFA-Teil0', 'sfa'],
      ['SFA-Teil1', 'sfa'],
      ['SFA-Teil2', 'sfa'],
      ['SFA-Teil3', 'sfa'],
      ['Referenz-Linien', null],
      ['Banden-Systeme', null],
    ])
  })

  it('haben eindeutige Kennungen, die sich von eigenen Workouts unterscheiden', () => {
    const ids = BUILTIN_WORKOUTS.map((w) => w.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id.startsWith('builtin-workout-')).toBe(true)
      expect(builtinWorkout(id)?.id).toBe(id)
      expect(isBuiltinWorkout(id)).toBe(true)
    }
    expect(isBuiltinWorkout('builtin-karambolage')).toBe(false)
  })

  it('fuehren nur Uebungen auf, die es in der Sammlung gibt, mit 1 bis 100 Versuchen', () => {
    const sammlung = new Set(seedShots().map((s) => s.id))
    for (const w of BUILTIN_WORKOUTS) {
      for (const e of w.entries) {
        expect(sammlung.has(e.shotId), `${w.name}: ${e.shotId}`).toBe(true)
        expect(Number.isInteger(e.attempts) && e.attempts >= 1 && e.attempts <= 100).toBe(true)
      }
    }
  })
})
