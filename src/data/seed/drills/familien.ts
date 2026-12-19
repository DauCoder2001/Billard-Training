/**
 * Familien: Uebungen, die dasselbe Bild in Stufen zeigen.
 *
 * Schnittball 10, 15, 20 und 30 Grad sind vier Uebungen mit eigener Wertung
 * und eigenem Verlauf - aber in der Liste vier fast gleiche Karten. Die
 * Familie fasst sie auf einer Karte zusammen, die Stufen waehlt man dort mit
 * kleinen Knoepfen (0.44.0).
 *
 * Nur die Anzeige aendert sich: die Uebungen, ihre Kennungen, ihr Verlauf und
 * die Workouts bleiben, wie sie sind. Eine Familie bleibt in einer Stufe -
 * "Rückzieher lang" (C) gehoert nicht zu den Rueckziehern aus A.
 */

import type { Shot } from '@/domain/types'

export interface FamilyMember {
  /** Kennung der Uebung, etwa "builtin-schnitt-15". */
  id: string
  /** Aufschrift des Knopfes, etwa "15°". */
  label: string
}

export interface DrillFamily {
  id: string
  /** Name der Karte. */
  name: string
  /** In der Reihenfolge der Knoepfe: von leicht nach schwer. */
  members: readonly FamilyMember[]
}

export const DRILL_FAMILIES: readonly DrillFamily[] = [
  {
    id: 'schnittball',
    name: 'Schnittball',
    members: [
      { id: 'builtin-schnitt-10-rechts', label: '10°' },
      { id: 'builtin-schnitt-15', label: '15°' },
      { id: 'builtin-schnitt-20-rechts', label: '20°' },
      { id: 'builtin-schnitt-30', label: '30°' },
    ],
  },
  {
    id: 'nachlauf',
    name: 'Nachlauf',
    members: [
      { id: 'builtin-nachlauf-20', label: '½ Diamant' },
      { id: 'builtin-nachlauf-50', label: '1½ Diamanten' },
      { id: 'builtin-nachlauf-mittel', label: '2½ Diamanten' },
    ],
  },
  {
    id: 'rueckzieher',
    name: 'Rückzieher',
    members: [
      { id: 'builtin-rueckzieher-30', label: '1 Diamant' },
      { id: 'builtin-rueckzieher-55', label: '2 Diamanten' },
    ],
  },
  {
    id: 'stop-shot',
    name: 'Stop-Shot',
    members: [
      { id: 'builtin-stop-nah', label: 'nah' },
      { id: 'builtin-stop-kurz', label: 'kurz' },
      { id: 'builtin-stop-mittel', label: 'mittel' },
    ],
  },
  {
    // Stop-, Replacement-, Draw- und Follow-Shot auf demselben Tisch (0.66.0).
    id: 'vier-amigos',
    name: 'Die Vier Amigos',
    members: [
      { id: 'builtin-stoppball', label: 'Stoppball' },
      { id: 'builtin-austauschball', label: 'Austauschball' },
      { id: 'builtin-zugball', label: 'Zugball' },
      { id: 'builtin-nachlaeufer', label: 'Nachläufer' },
    ],
  },
  {
    // Die acht Drills der Standard-Position (0.67.0).
    id: 'standard-position',
    name: 'Standard-Position',
    members: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `builtin-standard-position-${n}`, label: `${n}` })),
  },
  {
    // Die acht Standardpositionen fuer Fortgeschrittene (0.89.0).
    id: 'standardposition-fortgeschritten',
    name: 'Standardpositionen für Fortgeschrittene',
    members: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
      id: `builtin-standardposition-fortgeschritten-${n}`,
      label: `${n}`,
    })),
  },
]

/**
 * Uebungen, die nur in einem Workout vorkommen und nicht in der Liste.
 *
 * "Nachlauf in die Ecke" ist Uebung 03 von SFA-Teil 1 und bleibt dort
 * spielbar, mit ihrem Verlauf; in der Liste steht seit 0.66.0 der
 * Nachlaeufer der Vier Amigos.
 */
export const NUR_IM_WORKOUT: ReadonlySet<string> = new Set(['builtin-nachlauf-ecke'])

/** Steht die Uebung in der Liste der Uebungen? */
export function inDerListe(shot: Shot): boolean {
  return !NUR_IM_WORKOUT.has(shot.id)
}

const FAMILY_OF = new Map<string, DrillFamily>(
  DRILL_FAMILIES.flatMap((f) => f.members.map((m) => [m.id, f] as const)),
)

/**
 * Die anderen Mitglieder der Familie einer Uebung, in der Reihenfolge der
 * Knoepfe - fuer "Wechsel auf" auf der Seite der Uebung (0.134.0). Leer,
 * wenn die Uebung zu keiner Familie gehoert.
 */
export function familySiblings(id: string): readonly FamilyMember[] {
  return FAMILY_OF.get(id)?.members.filter((m) => m.id !== id) ?? []
}

/** Eine Karte der Liste: eine einzelne Uebung oder eine Familie. */
export type LibraryEntry =
  | { kind: 'shot'; shot: Shot }
  | { kind: 'family'; family: DrillFamily; members: { shot: Shot; label: string }[] }

/**
 * Fasst die Mitglieder einer Familie zu einer Karte zusammen.
 *
 * Die Karte steht dort, wo ihr erstes Mitglied in der sortierten Liste steht;
 * so folgt sie jeder Sortierung. Auf ihr erscheinen nur die Mitglieder, die
 * in der Liste sind - ein Filter, der eine Stufe ausblendet, blendet auch
 * ihren Knopf aus. Bleibt nur eines uebrig, ist es eine gewoehnliche Karte.
 *
 * @param sorted Die gefilterte, sortierte Liste.
 */
export function groupFamilies(sorted: readonly Shot[]): LibraryEntry[] {
  const present = new Map(sorted.map((s) => [s.id, s]))
  const done = new Set<string>()
  const entries: LibraryEntry[] = []
  for (const shot of sorted) {
    const family = FAMILY_OF.get(shot.id)
    if (!family) {
      entries.push({ kind: 'shot', shot })
      continue
    }
    if (done.has(family.id)) continue
    done.add(family.id)
    const members = family.members.flatMap((m) => {
      const s = present.get(m.id)
      return s ? [{ shot: s, label: m.label }] : []
    })
    entries.push(members.length > 1 ? { kind: 'family', family, members } : { kind: 'shot', shot })
  }
  return entries
}
