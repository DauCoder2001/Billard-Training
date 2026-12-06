/**
 * Die mitgelieferten Workouts.
 *
 * Sie stehen nur hier im Code und nie in der Datenbank. Damit erreicht jede
 * Aenderung ein Geraet mit dem naechsten Update, ohne SEED_VERSION und ohne
 * Regel beim Einspielen; in Sicherungen tauchen sie nicht auf, und "Alles
 * loeschen" laesst sie stehen. In der App sind sie nur zu starten, nicht zu
 * bearbeiten - geaendert wird hier.
 *
 * Die Reihenfolge dieser Liste ist die Reihenfolge auf der Seite. Die Teile
 * des Spieler-Faehigkeits-Aufbaus (SFA) bauen aufeinander auf.
 *
 * Eine Uebung wird ueber ihren Slug eingetragen (siehe stufe-a.ts bis
 * stufe-c.ts); die Kennung in der Datenbank ist "builtin-" davor.
 */

import type { Workout } from '@/domain/types'

/** Gruppe auf der Seite. `null` steht unter "Weitere Workouts". */
export type WorkoutGroup = 'sfa' | null

export interface BuiltinWorkout extends Workout {
  group: WorkoutGroup
}

interface WorkoutSpec {
  /** Teil der Kennung, nie aendern: Einheiten merken sich die Kennung. */
  slug: string
  name: string
  /** Darf mehrere Absaetze haben (Leerzeile dazwischen). */
  description: string
  group: WorkoutGroup
  /** Uebungen in dieser Reihenfolge, je mit der Zahl der Versuche (1 bis 100). */
  drills: { drill: string; attempts: number }[]
}

const SPECS: WorkoutSpec[] = [
  { slug: 'sfa-0', name: 'SFA-Teil0', description: '', group: 'sfa', drills: [] },
  { slug: 'sfa-1', name: 'SFA-Teil1', description: '', group: 'sfa', drills: [] },
  { slug: 'sfa-2', name: 'SFA-Teil2', description: '', group: 'sfa', drills: [] },
  { slug: 'sfa-3', name: 'SFA-Teil3', description: '', group: 'sfa', drills: [] },
  { slug: 'referenz-linien', name: 'Referenz-Linien', description: '', group: null, drills: [] },
  { slug: 'banden-systeme', name: 'Banden-Systeme', description: '', group: null, drills: [] },
]

/** Ueberschrift und Unterzeile der Gruppe auf der Seite. */
export const WORKOUT_GROUPS: Record<'sfa', { title: string; sub: string }> = {
  sfa: {
    title: 'SFA – Spieler-Fähigkeits-Aufbau',
    sub: 'Vier Teile, die aufeinander aufbauen – der Reihe nach spielen.',
  },
}

export const BUILTIN_WORKOUTS: readonly BuiltinWorkout[] = SPECS.map((spec) => ({
  id: `builtin-workout-${spec.slug}`,
  name: spec.name,
  description: spec.description,
  group: spec.group,
  entries: spec.drills.map((d) => ({ shotId: `builtin-${d.drill}`, attempts: d.attempts })),
  createdAt: 0,
  updatedAt: 0,
}))

const BY_ID = new Map(BUILTIN_WORKOUTS.map((w) => [w.id, w]))

export function builtinWorkout(id: string): BuiltinWorkout | undefined {
  return BY_ID.get(id)
}

export function isBuiltinWorkout(id: string): boolean {
  return BY_ID.has(id)
}
