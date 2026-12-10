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

import { POCKET_BY_ID, TABLE, ghostBall, pocketAimPoint } from '@/domain/geometry'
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

// --------------------------------------- Geschwindigkeits-Kontrolle vom Kopffeld

/** Mittelpunkt eines Balls, der an der Fuss- bzw. Kopfbande anliegt. */
const FUSSBANDE = TABLE.length - R
const KOPFBANDE = R

/**
 * Halber Abstand der beiden Kugeln einer Gasse.
 *
 * Die Gasse ist zwei Kugelbreiten weit (lichte Weite), also stehen die
 * Mitten drei Kugelbreiten auseinander.
 */
const HALBE_GASSE = 1.5 * TABLE.ballDiameter

/** Die drei Laengs-Diamanten-Linien, von oben nach unten. */
const GASSEN_Y = [3 * DIA, 2 * DIA, 1 * DIA]

/** Ein Weisser im Kopffeld, einen Diamanten vor der Kopfbande. */
function weisser(nr: number, y: number): Ball {
  return { id: `w${nr}`, kind: 'cue', mark: nr, x: DIA, y }
}

/** Die beiden Stoerkugeln der Gasse `nr` und der Geisterball dazwischen. */
function gasse(nr: number, y: number): Ball[] {
  const x = 7 * DIA
  return [
    { id: `g${nr}o`, kind: 'obstacle', number: 2 * nr - 1, x, y: y + HALBE_GASSE },
    { id: `g${nr}u`, kind: 'obstacle', number: 2 * nr, x, y: y - HALBE_GASSE },
    { id: `t${nr}`, kind: 'ghost', x, y },
  ]
}

/** Laufweg des Weissen `nr`, Punkt fuer Punkt. */
function kopffeldWeg(nr: number, punkte: [number, number][]): BallPath {
  return {
    id: `weg${nr}`,
    ballId: `w${nr}`,
    role: 'route',
    segments: punkte.map(([x, y]) => ({ to: { x, y } })),
  }
}

// --------------------------------------------------------- Winkel-Baelle

/**
 * Zielpunkt in der Ecktasche oben links: dort landen alle fuenf Kugeln.
 *
 * Die Zeichnung der Uebung hat die Kopfbande rechts, die App hat sie
 * links. Gespiegelt wird nur in der Laenge, die Tasche liegt also oben
 * an der Kopfbande.
 */
const WINKEL_TASCHE = pocketAimPoint(POCKET_BY_ID.tl)

/** Die fuenf Kugeln stehen eineinhalb Diamanten vor der Kopfbande. */
const WINKEL_X = 1.5 * DIA

/**
 * Die y-Lagen der Kugeln 1 bis 5.
 *
 * Kugel 1 liegt auf der Mittellinie, darueber folgt je eine Kugel Luecke -
 * die Mitten stehen also zwei Kugelbreiten auseinander.
 */
const WINKEL_Y = [0, 1, 2, 3, 4].map((i) => TABLE.width / 2 + i * 2 * TABLE.ballDiameter)

/** Das Feld, in dem der Weisse vor jedem Versuch frei aufgesetzt wird. */
const WINKEL_FELD: TargetField = {
  id: 'hand',
  x: TABLE.headString,
  y: 0,
  w: DIA,
  h: DIA,
  label: 'Weißer frei',
}

/**
 * Der Weisse, in der Mitte seines Feldes.
 *
 * Die Zeichnung der Uebung setzt ihn etwas weiter oben hin, aber er darf
 * ueberall im Feld stehen - und in der Mitte laeuft ihm die Beschriftung
 * des Feldes nicht ueber die Kugel.
 */
const WINKEL_WEISS: Point = { x: WINKEL_FELD.x + WINKEL_FELD.w / 2, y: WINKEL_FELD.h / 2 }

/** Mittelpunkt der Kugel `nr`. */
function winkelOrt(nr: number): Point {
  return { x: WINKEL_X, y: WINKEL_Y[nr - 1] }
}

/** Objektkugel `nr` der Winkel-Reihe. */
function winkelKugel(nr: number): Ball {
  return { id: `o${nr}`, kind: 'object', number: nr, ...winkelOrt(nr) }
}

/** Der Weg der Kugel `nr` in die Ecktasche. */
function winkelWeg(nr: number): BallPath {
  return {
    id: `tasche${nr}`,
    ballId: `o${nr}`,
    role: 'object',
    segments: [{ to: WINKEL_TASCHE }],
  }
}

/**
 * Die Ziellinie vom Weissen zur Kugel `nr`.
 *
 * Sie endet nicht in der Kugel, sondern am Geisterball davor - genau
 * dorthin muss der Weisse laufen. Von Kugel 1 bis Kugel 5 wandert dieser
 * Punkt immer weiter von der Tasche weg: das ist der Kern der Uebung.
 */
function winkelZiellinie(nr: number): BallPath {
  return {
    id: `linie${nr}`,
    ballId: 'w',
    role: 'cue',
    segments: [{ to: ghostBall(winkelOrt(nr), WINKEL_TASCHE) }],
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
  {
    slug: 'tempo-kopffeld',
    level: 'B',
    since: 20,
    name: 'Geschwindigkeits-Kontrolle vom Kopffeld',
    description:
      'Drei Gassen aus je zwei Kugeln stehen einen Diamanten vor der Fußbande, zwei Kugelbreiten ' +
      'weit. Der Weiße läuft durch die Gasse, an die Fußbande und durch dieselbe Gasse zurück ins ' +
      'Zielfeld. Speed 1 bis 2, ohne jedes Effet.',
    // Die Gassen liegen auf den drei Laengs-Diamanten-Linien, die Weissen
    // einen Diamanten vor der Kopfbande genau davor. Gespielt wird von oben
    // nach unten: Weisser 1 durch die obere Gasse.
    balls: [
      ...GASSEN_Y.map((y, i) => weisser(i + 1, y)),
      ...GASSEN_Y.flatMap((y, i) => gasse(i + 1, y)),
    ],
    // Gemessen am Bild der Uebung: Stoss 1 kommt bis 70, Stoss 3 bis 27,5,
    // Stoss 2 geht ueber die Kopfbande hinaus und wieder zurueck bis 43.
    // Alle drei enden im selben Zielfeld - die Laengentoleranz ist gross.
    // Hin- und Rueckweg laufen knapp auseinander, sonst laegen sie
    // uebereinander.
    paths: [
      kopffeldWeg(1, [
        [FUSSBANDE, 3 * DIA],
        [70, 3 * DIA - 0.9],
      ]),
      kopffeldWeg(2, [
        [FUSSBANDE, 2 * DIA],
        [KOPFBANDE, 2 * DIA - 0.9],
        [43, 2 * DIA - 1.8],
      ]),
      kopffeldWeg(3, [
        [FUSSBANDE, 1 * DIA],
        [27.5, 1 * DIA - 0.9],
      ]),
    ],
    // Ein einziges Feld: von einem Diamanten vor den Gassen bis zur
    // Kopfbande, ueber die ganze Breite.
    fields: [{ id: 'ziel', x: 0, y: 0, w: 6 * DIA, h: TABLE.width, label: 'Zielfeld' }],
    countMax: 3,
    skills: ['position'],
    shotType: 'position',
    difficulty: 3,
    speed: 1.5,
    coachNotes:
      'Der Weiße steht frei im Kopffeld, höchstens zwei Diamanten von der Kopfbande entfernt; im ' +
      'ersten Versuch genau mittig vor der Gasse. Drei Stöße je Durchgang, einer durch jede Gasse. ' +
      'Ein Punkt für jeden Stoß, bei dem der Weiße durch die Gasse läuft, die Fußbande berührt, ' +
      'durch dieselbe Gasse zurückkommt und im Zielfeld liegen bleibt – es reicht von einem ' +
      'Diamanten vor den Gassen bis zur Kopfbande, die Kugelmitte entscheidet. ' +
      'Foul ohne Punkt: eine Gassenkugel berührt, hin oder zurück, der Weiße gefallen oder außerhalb ' +
      'des Zielfeldes liegen geblieben. Ein Foul kostet nur diesen Stoß, die anderen bleiben stehen. ' +
      'Verschobene Gassenkugeln vor dem nächsten Versuch zurücklegen. ' +
      'Die Toleranz in der Länge ist groß, die in der Richtung nur zwei Kugelbreiten: gerade stoßen, ' +
      'ohne jedes Effet. ' +
      'Nach dem Durchgang die Punkte eintragen: einer je gelungenem Stoß.',
  },
  {
    slug: 'winkel-baelle',
    level: 'B',
    since: 21,
    name: 'Winkel-Bälle',
    description:
      'Fünf Kugeln stehen eineinhalb Diamanten vor der Kopfbande, mit je einer Kugel Abstand. ' +
      'Der Weiße wird vor jedem Versuch frei im Feld aufgesetzt; die Kugeln kommen der Reihe nach ' +
      'in dieselbe Ecktasche. Von Kugel 1 bis Kugel 5 wird der Schnitt immer dünner.',
    // Ein Weisser im Feld, fuenf Objektkugeln in einer Reihe. Die Kugeln
    // werden der Reihe nach gespielt und bleiben bis dahin liegen: eine
    // unbeteiligte zu beruehren ist ein Foul.
    balls: [
      { id: 'w', kind: 'cue', ...WINKEL_WEISS },
      ...[1, 2, 3, 4, 5].map(winkelKugel),
    ],
    // Zwei Faecher: die Ziellinien gehen vom Weissen aus, die Wege der
    // Kugeln laufen in dieselbe Ecke zusammen.
    paths: [...[1, 2, 3, 4, 5].map(winkelZiellinie), ...[1, 2, 3, 4, 5].map(winkelWeg)],
    fields: [WINKEL_FELD],
    countMax: 5,
    skills: ['cut', 'thinCut'],
    shotType: 'cut',
    difficulty: 3,
    speed: 1.5,
    coachNotes:
      'Der Weiße steht vor jedem Versuch frei im eingezeichneten Feld. Gespielt wird der Reihe ' +
      'nach: zuerst Kugel 1, dann 2 bis 5, jede in dieselbe Ecktasche. ' +
      'Ein Punkt für jede Kugel, die auf direktem Weg in dieser Tasche landet. ' +
      'Foul ohne Punkt: die Kugel fällt nicht oder nicht auf direktem Weg, der Weiße berührt eine ' +
      'unbeteiligte Kugel, oder der Weiße fällt. Ein Foul kostet nur diesen Stoß, die Punkte der ' +
      'anderen bleiben stehen. Versehentlich bewegte Kugeln vor dem nächsten Versuch zurücklegen; ' +
      'versenkte bleiben vom Tisch. Drei Durchgänge á 5 Stöße, höchstens 5 Punkte je Durchgang. ' +
      'Gezielt wird nicht auf die Kugel, sondern auf den Punkt davor – von Kugel 1 bis Kugel 5 ' +
      'liegt er immer weiter von der Tasche weg. ' +
      'Jeder hat eine bevorzugte Seite: die Übung im Training auch spiegelverkehrt spielen. ' +
      'Nach dem Durchgang die Punkte eintragen: einer je versenkter Kugel.',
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
