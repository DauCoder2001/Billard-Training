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
      { id: 'builtin-nachlauf-20', label: '20 cm' },
      { id: 'builtin-nachlauf-50', label: '50 cm' },
      { id: 'builtin-nachlauf-mittel', label: 'mittel' },
    ],
  },
  {
    id: 'rueckzieher',
    name: 'Rückzieher',
    members: [
      { id: 'builtin-rueckzieher-30', label: '30 cm' },
      { id: 'builtin-rueckzieher-55', label: '55 cm' },
    ],
  },
  {
    id: 'mitteltasche',
    name: 'Mitteltasche',
    members: [
      { id: 'builtin-mitteltasche-weit', label: 'aus der Entfernung' },
      { id: 'builtin-mitteltasche-gerade', label: 'gerade' },
      { id: 'builtin-mitteltasche-schnitt', label: 'im Schnitt' },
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
]

const FAMILY_OF = new Map<string, DrillFamily>(
  DRILL_FAMILIES.flatMap((f) => f.members.map((m) => [m.id, f] as const)),
)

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
