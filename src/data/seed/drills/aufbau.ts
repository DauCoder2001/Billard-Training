/**
 * Mitgelieferte Uebungen mit festem Aufbau.
 *
 * Die Uebungen in stufe-a.ts bis stufe-c.ts werden aus einem Stoss
 * gerechnet: Objektball, Tasche, Schnittwinkel - daraus folgt, wo der
 * Weisse liegt. Manche Uebung hat gar keinen Objektball, etwa die
 * Tempo-Kontrolle aus SFA-Teil 0: vier Objektkugeln vor der Bande, die
 * direkt mit dem Queue gespielt werden, dazu Laufwege und Zielfelder. Dort gibt es nichts zu rechnen, also stehen Baelle, Wege
 * und Felder hier so, wie sie auf dem Tisch liegen sollen.
 *
 * Gezaehlt wird von Hand (Wertungsart `count`): ohne Objektball und ohne
 * Zielzone gaebe es sonst nichts zu werten.
 */

import { TABLE } from '@/domain/geometry'
import { createShot } from '@/domain/shot'
import { DEFAULT_THRESHOLDS } from '@/domain/types'
import type {
  Ball,
  BallPath,
  Level,
  Point,
  Shot,
  ShotType,
  SkillTag,
  TargetField,
} from '@/domain/types'

export interface LayoutSpec {
  slug: string
  level: Level
  /** Ab welcher SEED_VERSION mitgeliefert (siehe DrillSpec.since). */
  since?: number
  name: string
  description: string
  balls: Ball[]
  paths: BallPath[]
  fields: TargetField[]
  /** Hoechstzahl Treffer je Durchgang. */
  countMax: number
  skills: SkillTag[]
  shotType: ShotType
  difficulty: number
  speed: number
  coachNotes: string
}

const R = TABLE.ballRadius
/** Ein Diamant in Zoll. */
const DIA = TABLE.length / 8

/** Mittelpunkt einer Kugel, die `n` Kugelbreiten vor der unteren Bande liegt. */
function vorUntererBande(x: number, n: number): Point {
  return { x, y: R + n * 2 * R }
}

const OBEN = TABLE.width - R
const UNTEN = R

/** Eine Objektkugel mit Nummer, `luecke` Kugeln vor der Bande. */
function kugel(nr: number, x: number, luecke: number): Ball {
  return { id: `k${nr}`, kind: 'object', number: nr, ...vorUntererBande(x, luecke), railGap: luecke }
}

/** Ein Laufweg mit Pfeil fuer Kugel `nr`, Punkt fuer Punkt. */
function laufweg(nr: number, punkte: [number, number][]): BallPath {
  return {
    id: `weg${nr}`,
    ballId: `k${nr}`,
    role: 'route',
    segments: punkte.map(([x, y]) => ({ to: { x, y } })),
  }
}

export const AUFBAUTEN: LayoutSpec[] = [
  {
    slug: 'tempo-vier-felder',
    level: 'B',
    since: 18,
    name: 'Geschwindigkeits-Kontrolle',
    description:
      'Vier Kugeln liegen zwei Kugelbreiten vor der langen Bande. Jede wird direkt mit dem Queue ' +
      'gerade über den Tisch gestoßen und soll mit ihrem Tempo in ihrem Zielfeld liegen bleiben. ' +
      'Speed 1 ist eine Tischlänge.',
    // Gespielt wird ohne Weisse: der Queue trifft die Objektkugel selbst.
    // 1 und 3 enden oben, 2 und 4 kommen zurueck nach unten.
    balls: [kugel(1, 5 * DIA, 2), kugel(2, 3 * DIA, 2), kugel(3, 7 * DIA, 2), kugel(4, 1 * DIA, 2)],
    // Die Wege sind leicht gefaechert, damit Hin- und Rueckweg getrennt zu
    // sehen sind. Sie enden mitten im jeweiligen Feld.
    paths: [
      laufweg(1, [
        [62.2, OBEN],
        [61.2, 44],
      ]),
      laufweg(2, [
        [37.7, OBEN],
        [39.6, 7.5],
      ]),
      laufweg(3, [
        [87.3, OBEN],
        [86.4, UNTEN + 0.4],
        [84.8, 43],
      ]),
      laufweg(4, [
        [12.6, OBEN],
        [14.2, UNTEN + 0.4],
        [15.2, OBEN],
        [16.1, 7],
      ]),
    ],
    fields: [
      { id: 'f1', x: 4 * DIA, y: TABLE.width - DIA, w: 2 * DIA, h: DIA, label: 'Speed 0,5' },
      { id: 'f2', x: 6 * DIA, y: TABLE.width - DIA, w: 2 * DIA, h: DIA, label: 'Speed 1,5' },
      { id: 'f3', x: 0, y: 0, w: 2 * DIA, h: DIA, label: 'Speed 2' },
      { id: 'f4', x: 2 * DIA, y: 0, w: 2 * DIA, h: DIA, label: 'Speed 1' },
    ],
    countMax: 4,
    skills: ['position'],
    shotType: 'position',
    difficulty: 3,
    speed: 1.5,
    coachNotes:
      'Kugel 1 bis 4 der Reihe nach direkt anspielen, ein klein wenig über der Mitte und ohne Effet. ' +
      'Kugel 2 und 3 müssen die gegenüberliegende Bande mindestens einmal berühren, Kugel 4 zweimal. ' +
      'Foul ohne Punkt: eine andere Kugel oder eine kurze Bande berührt, Kugel gefallen oder ihre ' +
      'Mitte außerhalb des Feldes. Gespielte Kugeln bleiben liegen und werden nicht berührt. ' +
      'Erlaubt: die Kugeln bis einen Diamanten näher an die Bande oder weiter weg legen, und eine ' +
      'Kugel, deren Weg eine liegende versperrt, bis einen Diamanten zur Seite. ' +
      'Nach dem Durchgang die Punkte eintragen: einer je Kugel, die sauber in ihrem Feld liegt.',
  },
]

export function buildLayout(spec: LayoutSpec): Shot {
  const base = createShot()
  return {
    ...base,
    id: `builtin-${spec.slug}`,
    name: spec.name,
    description: spec.description,
    balls: spec.balls,
    paths: spec.paths,
    fields: spec.fields,
    target: { pocketId: null, cheat: 0 },
    attributes: {
      shotType: spec.shotType,
      cutAngle: 0,
      spin: { x: 0, y: 0 },
      speed: spec.speed,
      difficulty: spec.difficulty,
      elevation: 0,
      skills: spec.skills,
    },
    scoring: {
      mode: 'count',
      targetZone: null,
      countMax: spec.countMax,
      thresholds: { ...DEFAULT_THRESHOLDS },
      scratchRisk: false,
    },
    coachNotes: spec.coachNotes,
    tags: ['Grundübung'],
    level: spec.level,
    favorite: false,
    builtIn: true,
    createdAt: 0,
    updatedAt: 0,
  }
}
