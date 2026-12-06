/**
 * Mitgelieferte Uebungen mit festem Aufbau.
 *
 * Die Uebungen in stufe-a.ts bis stufe-c.ts werden aus einem Stoss
 * gerechnet: Objektball, Tasche, Schnittwinkel - daraus folgt, wo der
 * Weisse liegt. Manche Uebung hat gar keinen Objektball, etwa die
 * Tempo-Kontrolle aus SFA-Teil 0: mehrere Weisse vor der Bande, Laufwege
 * und Zielfelder. Dort gibt es nichts zu rechnen, also stehen Baelle, Wege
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

/** Mittelpunkt eines Balls, der `n` Ballbreiten vor der unteren Bande liegt. */
function vorUntererBande(x: number, n: number): Point {
  return { x, y: R + n * 2 * R }
}

const OBEN = TABLE.width - R
const UNTEN = R

/** Ein Weisser mit Nummer, `luecke` Baelle vor der Bande. */
function weisser(nr: number, x: number, luecke: number): Ball {
  return { id: `w${nr}`, kind: 'cue', ...vorUntererBande(x, luecke), mark: nr, railGap: luecke }
}

/** Ein Laufweg mit Pfeil fuer den Weissen `nr`, Punkt fuer Punkt. */
function laufweg(nr: number, punkte: [number, number][]): BallPath {
  return {
    id: `weg${nr}`,
    ballId: `w${nr}`,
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
      'Vier Weiße liegen zwei Bälle vor der unteren Bande. Jeder läuft senkrecht über den Tisch und soll in seinem Feld liegen bleiben.',
    // Je Weisser eine Diamantenbreite Feld darueber oder darunter: 1 und 3
    // enden oben, 2 und 4 kommen zurueck nach unten.
    balls: [
      weisser(1, 5 * DIA, 2),
      weisser(2, 3 * DIA, 2),
      weisser(3, 7 * DIA, 2),
      weisser(4, 1 * DIA, 2),
    ],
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
      'Weiß 1 bis 4 der Reihe nach spielen, ohne Effet, gerade über den Tisch. Nach dem Durchgang eintragen, wie viele Weiße in ihrem Feld liegen geblieben sind.',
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
