/**
 * Die Wertung des Spieler-Faehigkeits-Aufbaus (SFA).
 *
 * Ein SFA-Teil (Level 0 bis 3) besteht aus zehn Uebungen. Jede Uebung hat
 * einen Zielwert: den Schnitt an Treffern je Durchgang, der 100 Prozent
 * entspricht. Daraus folgt alles Weitere:
 *
 * - Prozent = Schnitt / Zielwert x 100, ohne Deckel. Wer bei Zielwert 3,0
 *   jeden Durchgang mit 4 abschliesst, hat 133 Prozent.
 * - Eine Uebung aus mehreren Teiluebungen mittelt alle Durchgaenge aller Teile
 *   zusammen und teilt dann einmal durch den Zielwert.
 * - Gewertet wird der letzte Termin jeder Teiluebung. Eine nie gespielte
 *   Teiluebung zaehlt mit null Treffern in allen ihren Durchgaengen.
 * - Die Gesamtwertung ist die Summe der zehn Prozentwerte: 1.000 Punkte
 *   sind der Richtwert, keine Obergrenze. Ueber- und Untererfuellung
 *   gleichen sich aus.
 *
 * Den Faktor des Papierbogens (33,33 bei Zielwert 3,0) speichert die App
 * nicht: er ist 100 / Zielwert und folgt aus diesem allein.
 */

import type { Session } from './types'

export type SfaLevelNr = 0 | 1 | 2 | 3

/** Eine Teiluebung: eine Uebung der Sammlung mit ihrer Zahl Durchgaenge. */
export interface SfaPart {
  shotId: string
  attempts: number
}

export interface SfaExercise {
  /** 1 bis 10, auf der Seite zweistellig ("Übung 03"). */
  nr: number
  name: string
  /** Schnitt an Treffern je Durchgang, der 100 Prozent ergibt. */
  target: number
  parts: SfaPart[]
}

export interface SfaLevel {
  level: SfaLevelNr
  exercises: SfaExercise[]
}

/** So viele Uebungen hat jeder SFA-Teil. */
export const SFA_EXERCISES = 10

// ------------------------------------------------------------ Abzeichen ---

export interface SfaBadge {
  /** Ab dieser Gesamtpunktzahl. */
  from: number
  name: string
  /** Einordnung, wie sie in der Tabelle des Nutzers steht. */
  note: string
  /** Eine Farbe, oder zwei fuer ein zweifarbiges Abzeichen. */
  colors: readonly [string] | readonly [string, string]
}

/**
 * Die Abzeichen je Level, aufsteigend. Ein Abzeichen gilt immer nur
 * innerhalb seines Levels: Weiss in SFA 1 steht spielerisch ueber
 * Schwarz-Weiss in SFA-Teil 0.
 *
 * Ueber 999 Punkte gibt es kein weiteres Abzeichen - es bleibt beim
 * obersten.
 */
export const SFA_BADGES: Record<SfaLevelNr, readonly SfaBadge[]> = {
  0: [
    { from: 600, name: 'Weiß', note: 'Einstieg / Basis', colors: ['#f2f2ee'] },
    { from: 800, name: 'Schwarz-Weiß', note: 'Freizeitspieler', colors: ['#111111', '#f2f2ee'] },
  ],
  1: [
    { from: 600, name: 'Hellgrün', note: 'ca. Kreisliga', colors: ['#9ed27a'] },
    { from: 800, name: 'Dunkelgrün', note: 'ca. Bezirksliga', colors: ['#2e7d32'] },
  ],
  2: [
    { from: 600, name: 'Hellblau', note: 'ca. Verbandsliga', colors: ['#8cc8f0'] },
    { from: 800, name: 'Dunkelblau', note: 'ca. Oberliga', colors: ['#1d4f91'] },
  ],
  3: [
    { from: 550, name: 'Schwarz', note: 'ca. 2. Bundesliga', colors: ['#111111'] },
    { from: 700, name: 'Rot', note: 'ca. 1. Bundesliga', colors: ['#c62828'] },
    { from: 850, name: 'Gold', note: 'Internationaler Topsportler', colors: ['#d4a017'] },
  ],
}

/** Das hoechste erreichte Abzeichen, oder null unterhalb des ersten. */
export function badgeFor(level: SfaLevelNr, points: number): SfaBadge | null {
  let erreicht: SfaBadge | null = null
  for (const b of SFA_BADGES[level]) if (points >= b.from) erreicht = b
  return erreicht
}

// --------------------------------------------------------------- Rechnen ---

/** Prozent zum Zielwert, ohne Deckel. 0 bei unsinnigem Zielwert. */
export function sfaPercent(average: number, target: number): number {
  if (!(target > 0) || !Number.isFinite(average)) return 0
  return (average / target) * 100
}

/** Die Treffer je Durchgang einer Einheit. Nicht erfasst zaehlt null. */
export function hitsOf(session: Session): number[] {
  return session.results.map((r) => r.hits ?? 0)
}

/** Nur die abgeschlossenen Einheiten dieses SFA-Teils. */
export function sfaSessions(sessions: readonly Session[], workoutId: string): Session[] {
  return sessions.filter((s) => s.workoutId === workoutId && s.finishedAt !== null)
}

function zeit(s: Session): number {
  return s.finishedAt ?? s.startedAt
}

/** Die juengste Einheit dieser Teiluebung, oder null. */
function letzte(sessions: readonly Session[], shotId: string): Session | null {
  let beste: Session | null = null
  for (const s of sessions) {
    if (s.shotId !== shotId) continue
    if (!beste || zeit(s) > zeit(beste)) beste = s
  }
  return beste
}

export interface SfaExerciseResult {
  exercise: SfaExercise
  /** Treffer je Durchgang im Schnitt; null, solange nichts gespielt ist. */
  average: number | null
  /** Prozent zum Zielwert, ohne Deckel; 0 ohne Spiel. */
  percent: number
  /** Punkte fuer die Gesamtwertung: der Prozentwert, ganzzahlig gerundet. */
  points: number
  /** Ende der juengsten gewerteten Einheit, oder null. */
  playedAt: number | null
  /** Sind alle Teiluebungen mindestens einmal gespielt? */
  complete: boolean
  /** Wie viele Teiluebungen noch nie gespielt sind. */
  missing: number
}

/**
 * Ergebnis einer Uebung aus dem letzten Termin jeder Teiluebung.
 *
 * `sessions` sind die Einheiten dieses SFA-Teils und dieses Spielers
 * (sfaSessions).
 */
export function exerciseResult(
  exercise: SfaExercise,
  sessions: readonly Session[],
): SfaExerciseResult {
  let treffer = 0
  let durchgaenge = 0
  let playedAt: number | null = null
  let gespielt = 0
  for (const part of exercise.parts) {
    const s = letzte(sessions, part.shotId)
    if (s) {
      const hits = hitsOf(s)
      treffer += hits.reduce((a, h) => a + h, 0)
      durchgaenge += hits.length
      playedAt = Math.max(playedAt ?? 0, zeit(s))
      gespielt++
    } else {
      // Nicht gespielt zaehlt null - mit allen geplanten Durchgaengen, sonst
      // hiesse die eine gespielte Haelfte schon die ganze Uebung.
      durchgaenge += part.attempts
    }
  }
  if (gespielt === 0 || durchgaenge === 0) {
    return {
      exercise,
      average: null,
      percent: 0,
      points: 0,
      playedAt: null,
      complete: false,
      missing: exercise.parts.length,
    }
  }
  const average = treffer / durchgaenge
  const percent = sfaPercent(average, exercise.target)
  return {
    exercise,
    average,
    percent,
    points: Math.round(percent),
    playedAt,
    complete: gespielt === exercise.parts.length,
    missing: exercise.parts.length - gespielt,
  }
}

/**
 * Die hoechsten Punkte, die eine Uebung bringen kann: jeder Durchgang mit
 * seinem Hoechstwert, gemittelt ueber alle Durchgaenge aller Teile, durch
 * den Zielwert - gerundet wie die Punkte selbst. Das ist der "Maximalwert"
 * der PAT-Tabelle (bei Zielwert 3,0 und 4 je Durchgang: 133).
 *
 * `maxOf` nennt die Hoechstzahl je Durchgang einer Teiluebung; kennt es eine
 * nicht, ist der Hoechstwert unbekannt: null.
 */
export function exerciseMaxPoints(
  exercise: SfaExercise,
  maxOf: (shotId: string) => number | undefined,
): number | null {
  let summe = 0
  let durchgaenge = 0
  for (const part of exercise.parts) {
    const max = maxOf(part.shotId)
    if (max === undefined) return null
    summe += part.attempts * max
    durchgaenge += part.attempts
  }
  if (durchgaenge === 0) return null
  return Math.round(sfaPercent(summe / durchgaenge, exercise.target))
}

/** Die hoechste Gesamtwertung eines Teils, oder null, wenn eine Uebung unbekannt ist. */
export function levelMaxPoints(
  level: SfaLevel,
  maxOf: (shotId: string) => number | undefined,
): number | null {
  let summe = 0
  for (const e of level.exercises) {
    const max = exerciseMaxPoints(e, maxOf)
    if (max === null) return null
    summe += max
  }
  return summe
}

export interface SfaLevelResult {
  exercises: SfaExerciseResult[]
  /** Summe der Punkte aller Uebungen - die Gesamtwertung. */
  total: number
  /** Wie viele Uebungen mindestens teilweise gespielt sind. */
  played: number
  badge: SfaBadge | null
}

/**
 * Gesamtwertung eines SFA-Teils. Die Summe laeuft ueber die gerundeten
 * Punkte der Uebungen, damit die Zeilen auf der Seite die Summe ergeben.
 */
export function levelResult(level: SfaLevel, sessions: readonly Session[]): SfaLevelResult {
  const exercises = level.exercises.map((e) => exerciseResult(e, sessions))
  const total = exercises.reduce((a, r) => a + r.points, 0)
  return {
    exercises,
    total,
    played: exercises.filter((r) => r.playedAt !== null).length,
    badge: badgeFor(level.level, total),
  }
}

export interface SfaTermin {
  /** Beginn des Kalendertags in lokaler Zeit. */
  day: number
  /** Treffer je Durchgang dieses Tags, Teil fuer Teil hintereinander. */
  hits: number[]
  average: number
}

function tagesbeginn(ms: number): number {
  const d = new Date(ms)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/**
 * Die Fieberkurve einer Uebung: ein Punkt je Kalendertag.
 *
 * An einem Tag zaehlt je Teiluebung die letzte Einheit dieses Tags. Der
 * Schnitt laeuft ueber die Durchgaenge, die an dem Tag gespielt wurden -
 * ein Tag, an dem nur ein Teil dran war, zeigt dessen Schnitt.
 */
export function feverCurve(exercise: SfaExercise, sessions: readonly Session[]): SfaTermin[] {
  const tage = new Map<number, Map<string, Session>>()
  const teile = new Set(exercise.parts.map((p) => p.shotId))
  for (const s of sessions) {
    if (!teile.has(s.shotId)) continue
    const tag = tagesbeginn(zeit(s))
    const jeTeil = tage.get(tag) ?? new Map<string, Session>()
    const bisher = jeTeil.get(s.shotId)
    if (!bisher || zeit(s) > zeit(bisher)) jeTeil.set(s.shotId, s)
    tage.set(tag, jeTeil)
  }
  return [...tage.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([day, jeTeil]) => {
      const hits = exercise.parts.flatMap((p) => {
        const s = jeTeil.get(p.shotId)
        return s ? hitsOf(s) : []
      })
      const average = hits.length ? hits.reduce((a, h) => a + h, 0) / hits.length : 0
      return { day, hits, average }
    })
}
