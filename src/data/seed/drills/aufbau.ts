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
  FieldLabel,
  Level,
  PocketId,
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
  /** Queue-Erhoehung in Grad; fehlt sie, wird flach gespielt. */
  elevation?: number
  /** Treffpunkt auf dem Weissen (-1..1, y positiv = oben); fehlt er, Mitte. */
  spin?: Point
  /** Wo das Stosspunkt-Symbol auf dem Tisch steht; fehlt es, gibt es keins. */
  spinMark?: Point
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

// ------------------------------- Geschwindigkeits-Kontrolle in Viertel-Schritten

/** Mitte der Bahn `nr` zwischen zwei Laengs-Diamanten-Linien, 1 = unten. */
function bahnY(nr: number): number {
  return (nr - 0.5) * DIA
}

/** Kugel `nr` auf ihrer Bahn, einen Diamanten vor der Fussbande. */
function bahnKugel(nr: number): Ball {
  return { id: `k${nr}`, kind: 'object', number: nr, x: 7 * DIA, y: bahnY(nr) }
}

/**
 * Weg der Kugel `nr`: an die Kopfbande und zurueck bis in die Mitte ihres
 * Feldes. Hin- und Rueckweg laufen knapp auseinander, sonst laegen sie
 * uebereinander.
 */
function bahnWeg(nr: number, endeX: number): BallPath {
  const y = bahnY(nr)
  return laufweg(nr, [
    [KOPFBANDE, y - 0.6],
    [endeX, y - 1.2],
  ])
}

// ----------------------------------------------------- Stoss-Geradlinigkeit

/** Die drei Laengs-Diamant-Linien von oben nach unten: Weisser 1 oben. */
const GERADE_Y = [3 * DIA, 2 * DIA, 1 * DIA]

/** Weisser `nr` auf Diamant 6, auf seiner Linie. */
function geradeWeisser(nr: number): Ball {
  return { id: `w${nr}`, kind: 'cue', mark: nr, x: 6 * DIA, y: GERADE_Y[nr - 1]! }
}

/** Die beiden Kugeln der Gasse `nr` auf Diamant 2, zwei Kugelbreiten weit. */
function geradeGasse(nr: number): Ball[] {
  const y = GERADE_Y[nr - 1]!
  return [
    { id: `g${nr}o`, kind: 'obstacle', number: 2 * nr - 1, x: 2 * DIA, y: y + HALBE_GASSE },
    { id: `g${nr}u`, kind: 'obstacle', number: 2 * nr, x: 2 * DIA, y: y - HALBE_GASSE },
  ]
}

/**
 * Weg des Weissen `nr`: durch die Gasse an die Kopfbande, zurueck durch
 * dieselbe Gasse bis in die Mitte des Zielfeldes. Hin- und Rueckweg laufen
 * knapp auseinander, sonst laegen sie uebereinander.
 */
function geradeWeg(nr: number): BallPath {
  const y = GERADE_Y[nr - 1]!
  return {
    id: `weg${nr}`,
    ballId: `w${nr}`,
    role: 'route',
    segments: [{ to: { x: KOPFBANDE, y: y - 0.6 } }, { to: { x: 7 * DIA, y: y - 1.2 } }],
  }
}

// --------------------------------------------------- Nachlauf in die Ecke

/** Kugel 1 bis 3 zielen in die Ecke oben links, 4 bis 6 in die unten links. */
function eckTasche(nr: number): PocketId {
  return nr <= 3 ? 'tl' : 'bl'
}

/**
 * Objektkugel `nr` auf Diamant 3. Die erste jeder Dreiergruppe liegt
 * anderthalb Kugelbreiten von der langen Bande, die naechsten je
 * anderthalb Kugelbreiten weiter zur Tischmitte.
 */
function eckKugel(nr: number): Ball {
  const k = ((nr - 1) % 3) + 1
  const abstand = 1.5 * TABLE.ballDiameter * k
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: 3 * DIA,
    y: nr <= 3 ? TABLE.width - abstand : abstand,
  }
}

/** Der Weisse `nr` auf Diamant 5, auf der Geraden aus Tasche und Kugel. */
function eckWeisser(nr: number): Ball {
  const k = eckKugel(nr)
  const ziel = pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])
  const t = (5 * DIA - ziel.x) / (k.x - ziel.x)
  return { id: `w${nr}`, kind: 'cue', mark: nr, x: 5 * DIA, y: ziel.y + (k.y - ziel.y) * t }
}

/** Die Ziellinie vom Weissen `nr` bis an seine Kugel. */
function eckZiellinie(nr: number): BallPath {
  const ziel = pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])
  return { id: `linie${nr}`, ballId: `w${nr}`, role: 'cue', segments: [{ to: ghostBall(eckKugel(nr), ziel) }] }
}

/** Der Weg der Kugel `nr` in ihre Ecktasche. */
function eckWeg(nr: number): BallPath {
  return {
    id: `tasche${nr}`,
    ballId: `o${nr}`,
    role: 'object',
    segments: [{ to: pocketAimPoint(POCKET_BY_ID[eckTasche(nr)]) }],
  }
}

// ------------------------------------------------ Ruecklauf ueber die Bande

/**
 * Wo der Weisse `nr` nach dem Zugball die kurze Bande hinter sich trifft
 * und wo er danach in der Positionszone liegen bleibt, als Abstand von der
 * nahen langen Bande. Die Werte stammen aus dem Bild der Uebung, oben und
 * unten gemittelt: an der Bande 5,5 / 13,5 / 19,9 und 6,5 / 14,2 / 20,6,
 * die Pfeilspitzen bei 88,7 / 92,3 / 93,3 auf 6,2 / 14,1 / 20,6 und
 * 6,8 / 14,9 / 21,3. Das Bild zeichnet den Rueckweg flacher als die
 * gerade Linie durch Kugel und Weissen; so bleiben die beiden Haelften
 * getrennt.
 */
const RUECKLAUF_BANDE = [6, 14, 20]
const RUECKLAUF_ENDE: [number, number][] = [
  [89, 6.5],
  [92.5, 14.5],
  [93.5, 21],
]

/** Der Weg des Weissen `nr` vom Kontaktpunkt an die Bande und zurueck in die Zone. */
function ruecklaufBandeWeg(nr: number): BallPath {
  const i = (nr - 1) % 3
  const oben = nr <= 3
  const y = (abstand: number) => (oben ? TABLE.width - abstand : abstand)
  const [endeX, endeAbstand] = RUECKLAUF_ENDE[i]!
  return {
    id: `ruecklauf${nr}`,
    ballId: null,
    from: ghostBall(eckKugel(nr), pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])),
    role: 'cue',
    segments: [{ to: { x: FUSSBANDE, y: y(RUECKLAUF_BANDE[i]!) } }, { to: { x: endeX, y: y(endeAbstand) } }],
  }
}

// ------------------------------------------- Stoss-Geschwindigkeit 1 bis 4

/**
 * Kugel `nr` von Stoss-Geschwindigkeit 1-4: auf Diamant 6, eine Kugelbreite
 * im rechten Zielfeld, auf ihrer Bahn. Kugel 1 liegt oben, Kugel 4 unten.
 */
function speedKugel(nr: number): Ball {
  return { id: `k${nr}`, kind: 'object', number: nr, x: 6 * DIA + R, y: bahnY(5 - nr) }
}

/**
 * Weg der Kugel `nr`: erst nach links, dann `nr - 1` Banden im Wechsel,
 * Kopfbande zuerst. Kugel 1 und 3 enden in der Mitte des linken Zielfeldes,
 * 2 und 4 in der des rechten. Jeder Abschnitt laeuft etwas tiefer als der
 * vorige, damit die Abschnitte nicht uebereinander liegen.
 */
function speedWeg(nr: number): BallPath {
  const y = bahnY(5 - nr)
  const banden: [number, number][] = Array.from({ length: nr - 1 }, (_, i) => [
    i % 2 === 0 ? KOPFBANDE : FUSSBANDE,
    y - 0.6 * (i + 1),
  ])
  const ende = nr % 2 === 1 ? DIA : 7 * DIA
  return laufweg(nr, [...banden, [ende, y - 0.6 * nr]])
}

/** Aufschrift fuer Speed `nr`: mitten im Feld, knapp ueber dem Ende des Weges. */
function speedAufschrift(nr: number): FieldLabel {
  return { text: `Speed ${nr}`, at: { x: nr % 2 === 1 ? DIA : 7 * DIA, y: bahnY(5 - nr) + 2 } }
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
  label: 'Ball in Hand',
  // Unter dem Weissen, damit die Ziellinien nicht durch die Schrift laufen.
  labelAtRail: true,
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

// --------------------------- Die Reihe vor dem Mittelloch (Uebung 04 und 05)

/** Die Mitteltasche oben: dort sollen beide Kugeln hineinfallen. */
const MITTELLOCH = POCKET_BY_ID.tm

/** Muendungsmitte der Mitteltasche - der Zielpunkt beider Kugeln. */
const MITTELLOCH_ZIEL = pocketAimPoint(MITTELLOCH)

/**
 * Wo der Pfeil des Kugelwegs endet.
 *
 * Der Zielpunkt einer Mitteltasche liegt genau auf der Bandenlinie; eine
 * Kugelmitte kommt dort nur an, wenn die Kugel schon faellt. Der Pfeil hoert
 * deshalb einen Kugelradius davor auf, an der Muendung.
 */
const MITTELLOCH_PFEIL: Point = {
  x: MITTELLOCH_ZIEL.x + MITTELLOCH.inward.x * R,
  y: MITTELLOCH_ZIEL.y + MITTELLOCH.inward.y * R,
}

/**
 * Die x-Lagen der fuenf Objektkugeln.
 *
 * Die dritte liegt auf dem Mittelpunkt des Tisches, dazwischen passt je
 * eine Kugel - die Mitten stehen also zwei Kugelbreiten auseinander.
 */
const REIHE_X = [-2, -1, 0, 1, 2].map((i) => TABLE.length / 2 + i * 2 * TABLE.ballDiameter)

/** Mittelpunkt der Objektkugel `nr`. */
function reiheOrt(nr: number): Point {
  return { x: REIHE_X[nr - 1], y: TABLE.width / 2 }
}

/** Objektkugel `nr` der Reihe. */
function reiheKugel(nr: number): Ball {
  return { id: `o${nr}`, kind: 'object', number: nr, ...reiheOrt(nr) }
}

/** Die Luecke zwischen Kugel `nr` und `nr + 1`, als Geisterball gezeichnet. */
function reiheLuecke(nr: number): Ball {
  return {
    id: `l${nr}`,
    kind: 'ghost',
    x: (REIHE_X[nr - 1] + REIHE_X[nr]) / 2,
    y: TABLE.width / 2,
  }
}

/**
 * Der Weisse zu Kugel `nr`, einen Diamanten hinter ihr.
 *
 * Er steht auf der Geraden Mitteltasche - Objektkugel, hinter der Kugel.
 * Das Buch setzt die fuenf Weissen unterschiedlich weit zurueck, um zu
 * zeigen, dass der Platz frei waehlbar ist; hier stehen alle auf dem
 * kuerzesten erlaubten Abstand, einem Diamanten.
 */
function reiheWeisser(nr: number): Ball {
  const k = reiheOrt(nr)
  const dx = k.x - MITTELLOCH_ZIEL.x
  const dy = k.y - MITTELLOCH_ZIEL.y
  const len = Math.hypot(dx, dy)
  return { id: `w${nr}`, kind: 'cue', mark: nr, x: k.x + (dx / len) * DIA, y: k.y + (dy / len) * DIA }
}

/** Die Ziellinie vom Weissen `nr` bis an seine Kugel. */
function reiheZiellinie(nr: number): BallPath {
  return {
    id: `linie${nr}`,
    ballId: `w${nr}`,
    role: 'cue',
    segments: [{ to: ghostBall(reiheOrt(nr), MITTELLOCH_ZIEL) }],
  }
}

/** Der Weg der Kugel `nr` ins Mittelloch. */
function reiheWeg(nr: number): BallPath {
  return { id: `tasche${nr}`, ballId: `o${nr}`, role: 'object', segments: [{ to: MITTELLOCH_PFEIL }] }
}

/**
 * Wo der Weisse `nr` nach dem Zugball ankommt.
 *
 * Er kehrt am Kontaktpunkt um und laeuft die Gerade zurueck bis an die
 * untere lange Bande - beim mittleren Ball geradewegs ins Mittelloch
 * darunter.
 */
function ruecklaufEnde(nr: number): Point {
  const g = ghostBall(reiheOrt(nr), MITTELLOCH_ZIEL)
  const dx = g.x - MITTELLOCH_ZIEL.x
  const dy = g.y - MITTELLOCH_ZIEL.y
  const t = (R - g.y) / dy
  return { x: g.x + dx * t, y: R }
}

/**
 * Der Weg des Weissen `nr`: eine Linie vom Kontaktpunkt an der Kugel
 * abwaerts an die Bande, mitten durch den Weissen hindurch.
 *
 * Hin- und Rueckweg sind dieselbe Gerade. Beide zu zeichnen ergibt zwei
 * Strichelungen uebereinander, deren Luecken die jeweils andere ausfuellt:
 * eine scheinbar durchgezogene Linie, der man das Hin und Zurueck nicht
 * ansieht. Gezeichnet wird deshalb nur die Gerade selbst, mit dem Pfeil
 * dorthin, wo der Weisse am Ende liegt - so macht es auch die Zeichnung
 * im Buch. Der Weg haengt an keinem Ball, er beginnt frei am Kontaktpunkt.
 */
function ruecklaufWeg(nr: number): BallPath {
  return {
    id: `linie${nr}`,
    ballId: null,
    from: ghostBall(reiheOrt(nr), MITTELLOCH_ZIEL),
    role: 'cue',
    segments: [{ to: ruecklaufEnde(nr) }],
  }
}

// -------------------------------------------- Kleiner Positionsbereich (06)

/**
 * Die drei Objektkugeln auf der Laengsmitte vor der Fussbande.
 *
 * Die erste liegt auf dem Fusspunkt, die dritte eine Kugelbreite vor der
 * Fussbande, die zweite genau dazwischen - so sagt es die Regel, und so
 * misst sich auch die Zeichnung: 75,06 / 85,72 / 96,38 Zoll.
 */
const POSITION_X = [
  TABLE.footSpot.x,
  (TABLE.footSpot.x + TABLE.length - 3 * R) / 2,
  TABLE.length - 3 * R,
]

/** Objektkugel `nr` der Dreierreihe. */
function positionKugel(nr: number): Ball {
  return { id: `o${nr}`, kind: 'object', number: nr, x: POSITION_X[nr - 1], y: TABLE.width / 2 }
}

// ------------------------------------------- Kleiner Positionsbereich 1

/**
 * Fuenf Kugeln auf einem Bogen um die obere Mitteltasche, 10,25 Zoll vom
 * Taschenmund auf der Bandenlinie, in Schritten von 20 Grad: Kugel 1
 * rechts bei 40 Grad, Kugel 3 genau darunter, Kugel 5 links.
 *
 * Gemessen in der Zeichnung (4,23 Pixel je Einheit): 10,25 / 10,23 /
 * 10,44 / 10,11 / 10,14 Zoll bei 41,3 / 20,4 / 0,5 / -19,4 / -40,2 Grad.
 */
const BOGEN_RADIUS = 10.25

/** Objektkugel `nr` auf dem Bogen. */
function bogenKugel(nr: number): Ball {
  const winkel = ((60 - 20 * nr) * Math.PI) / 180
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: TABLE.length / 2 + BOGEN_RADIUS * Math.sin(winkel),
    y: TABLE.width - BOGEN_RADIUS * Math.cos(winkel),
  }
}

// ------------------------------------------- Kleiner Positionsbereich 2

/**
 * Fuenf Kugeln auf der Laengsmitte, aneinander und an der Kopfbande:
 * Kugel 1 liegt an der Bande, Kugel 5 am weitesten im Tisch.
 *
 * Gemessen in der Zeichnung (4,22 Pixel je Einheit): 1,30 / 3,55 / 5,69 /
 * 7,94 / 10,31 Zoll von der Bande auf 24,88 - ohne Luecke aneinander.
 */
function reihenKugel(nr: number): Ball {
  return { id: `o${nr}`, kind: 'object', number: nr, x: (2 * nr - 1) * R, y: TABLE.width / 2 }
}

/**
 * Wohin Kugel `nr` in der Ecke oben links zielt. Kugel 1 liegt an der
 * Bande: auf die Mitte der Muendung gerechnet kaeme ihr Geisterball 0,05
 * in die Bande, und die Linie kippte in Kugel 2 hinein. Sie zielt deshalb
 * auf die bandenseitige Backe (0,8 wie bei den Bandenbaellen, nur zur
 * kurzen Bande hin): Zielpunkt 0,96 / 47,77, Geisterball bei 1,14.
 */
function reihenZiel(nr: number): Point {
  return pocketAimPoint(POCKET_BY_ID.tl, nr === 1 ? 0.8 : 0)
}

/** Der Weg der Kugel `nr` in die Ecktasche oben links. */
function reihenWeg(nr: number): BallPath {
  return { id: `tasche${nr}`, ballId: `o${nr}`, role: 'object', segments: [{ to: reihenZiel(nr) }] }
}

// ------------------------------------------- Grosser Positionsbereich 1

/**
 * Sechs Kugeln auf zwei Querlinien: 1, 3 und 5 auf dem Fusspunkt und
 * darueber, 2, 4 und 6 auf dem Kopfpunkt und darunter. Kugel 5 und 6 liegen
 * einen halben Kugeldurchmesser vor der langen Bande, 3 und 4 genau
 * zwischen ihnen und der Laengsmitte.
 *
 * Gemessen in der Zeichnung (3,66 Pixel je Einheit): 1/3/5 bei 75,8 auf
 * 25 / 36,28 / 47,62, 2/4/6 bei 24,1 auf 25,08 / 13,85 / 2,51.
 */
function querKugel(nr: number): Ball {
  const oben = nr % 2 === 1
  const rand = R + TABLE.ballDiameter / 2
  const stufe = Math.floor((nr - 1) / 2)
  const weit = [0, 0.5, 1][stufe]! * (TABLE.width / 2 - rand)
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: oben ? TABLE.footSpot.x : TABLE.headSpot.x,
    y: oben ? TABLE.width / 2 + weit : TABLE.width / 2 - weit,
  }
}

/** Kugel 1, 3 und 5 gehen in die Ecke oben rechts, 2, 4 und 6 gegenueber. */
function querZiel(nr: number): Point {
  return pocketAimPoint(POCKET_BY_ID[nr % 2 === 1 ? 'tr' : 'bl'])
}

/** Der Weg der Kugel `nr` in ihre Ecktasche. */
function querWeg(nr: number): BallPath {
  return { id: `tasche${nr}`, ballId: `o${nr}`, role: 'object', segments: [{ to: querZiel(nr) }] }
}

// ------------------------------------------- Grosser Positionsbereich 2

/**
 * Dieselben sechs Kugeln wie bei Teil 1, nur auf der Laengsmitte: 1, 3 und
 * 5 vom Fusspunkt zur Fussbande, 2, 4 und 6 vom Kopfpunkt zur Kopfbande.
 * Kugel 5 und 6 liegen einen halben Kugeldurchmesser vor der kurzen Bande.
 *
 * Gemessen in der Zeichnung (4,24 Pixel je Einheit): 74,86 / 86,11 /
 * 97,36 und 25,07 / 13,84 / 2,64 auf 25,17 bis 24,81.
 */
function laengsKugel(nr: number): Ball {
  const rechts = nr % 2 === 1
  const rand = R + TABLE.ballDiameter / 2
  const weit = [0, 0.5, 1][Math.floor((nr - 1) / 2)]! * (TABLE.length / 4 - rand)
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: rechts ? TABLE.footSpot.x + weit : TABLE.headSpot.x - weit,
    y: TABLE.width / 2,
  }
}

/**
 * Die Ecken, die das Buch einzeichnet: Kugel 1 oben rechts, 2 unten links,
 * 4 oben links. Erlaubt ist fuer 1, 3 und 5 jede Ecke rechts, fuer 2, 4 und
 * 6 jede Ecke links.
 */
const LAENGS_TASCHE: Record<number, PocketId> = { 1: 'tr', 2: 'bl', 4: 'tl' }

/** Der Weg der Kugel `nr` in die Ecke, die das Buch zeichnet. */
function laengsWeg(nr: number): BallPath {
  return {
    id: `tasche${nr}`,
    ballId: `o${nr}`,
    role: 'object',
    segments: [{ to: pocketAimPoint(POCKET_BY_ID[LAENGS_TASCHE[nr]!]) }],
  }
}

// --------------------------------------------- Baelle Press Bande 1

/**
 * Sechs Kugeln an der Bande, jede auf der Hoehe eines Diamanten: zwei an
 * der oberen langen Bande (Diamant 2 und 1), zwei an der Kopfbande, zwei an
 * der unteren langen Bande (Diamant 1 und 2) - im Kreis herum gezaehlt.
 *
 * Gemessen in der Zeichnung (4,22 Pixel je Einheit): 12,54 und 24,91 auf
 * 47,84, an der Kopfbande 1,18 auf 36,99 und 12,87, unten 12,61 und 25,00
 * auf 1,94. Die Zeichnung setzt die Kugeln an den langen Banden um knapp
 * eine Einheit vor die Bande; der Text sagt "press Bande".
 */
const PRESS_SECHS: readonly Point[] = [
  { x: 2 * DIA, y: TABLE.width - R },
  { x: DIA, y: TABLE.width - R },
  { x: R, y: TABLE.width - DIA },
  { x: R, y: DIA },
  { x: DIA, y: R },
  { x: 2 * DIA, y: R },
]

// --------------------------------------------- Baelle Press Bande 2

/**
 * Zehn Kugeln an der Bande: oben und unten auf den Diamanten 1, 3, 5 und
 * 7, dazu je eine mitten an den beiden kurzen Banden - im Kreis herum
 * gezaehlt, oben links beginnend.
 *
 * Gemessen in der Zeichnung (4,23 Pixel je Einheit): oben 12,53 / 37,45 /
 * 62,53 / 87,49 auf 47,93, unten 12,60 / 37,54 / 62,65 / 87,64 auf 1,97,
 * an den kurzen Banden 1,28 und 98,82 auf 25,19 und 24,83. Wie bei Teil 1
 * zeichnet das Buch die Kugeln an den langen Banden knapp eine Einheit vor
 * die Bande; der Text sagt "press Bande".
 */
const PRESS_ZEHN: readonly Point[] = [
  ...[1, 3, 5, 7].map((d) => ({ x: d * DIA, y: TABLE.width - R })),
  { x: TABLE.length - R, y: TABLE.width / 2 },
  ...[7, 5, 3, 1].map((d) => ({ x: d * DIA, y: R })),
  { x: R, y: TABLE.width / 2 },
]

// --------------------------------------- Kleiner Positionsbereich - endlos

/**
 * Die drei Objektkugeln stehen auf einer Senkrechten, einen halben
 * Diamanten vor der Kopfbande.
 *
 * Gemessen in der Zeichnung: 6,05 / 5,90 / 6,11 Zoll von der Bande, und
 * 6,19 / 24,96 / 43,78 Zoll von der unteren Bande - also ein halber
 * Diamant zur Kopfbande, die mittlere auf der Laengsmitte, die beiden
 * anderen anderthalb Diamanten darueber und darunter.
 */
const ENDLOS_X = DIA / 2
const ENDLOS_Y = [DIA / 2, TABLE.width / 2, TABLE.width - DIA / 2]

/** Objektkugel `nr`: 1 unten, 2 oben, 3 in der Mitte. */
function endlosKugel(nr: number): Ball {
  const y = nr === 1 ? ENDLOS_Y[0] : nr === 2 ? ENDLOS_Y[2] : ENDLOS_Y[1]
  return { id: `o${nr}`, kind: 'object', number: nr, x: ENDLOS_X, y }
}

/** Der Weg der Kugel `nr` in die Ecktasche `tasche`. */
function endlosWeg(nr: number, tasche: 'tl' | 'bl'): BallPath {
  return {
    id: `tasche${nr}${tasche}`,
    ballId: `o${nr}`,
    role: 'object',
    segments: [{ to: pocketAimPoint(POCKET_BY_ID[tasche]) }],
  }
}

// ------------------------------------------------ Grosser Positionsbereich

/**
 * Vor jeder der sechs Taschen eine Kugel, einen halben Diamanten von
 * beiden nahen Banden - an den Ecken also auf der Winkelhalbierenden, an
 * den Mitteltaschen genau davor.
 *
 * Gemessen in der Zeichnung: 6,10/6,25 · 49,87/43,91 · 93,72/6,41 ·
 * 93,78/44,04 · 49,87/6,24 · 6,01/43,85 Zoll fuer die Kugeln 1 bis 6.
 */
const GROSS_TASCHE: Record<number, PocketId> = { 1: 'bl', 2: 'tm', 3: 'br', 4: 'tr', 5: 'bm', 6: 'tl' }

/** Wo die Kugel vor der Tasche `id` liegt. */
function vorTasche(id: PocketId): Point {
  const halb = DIA / 2
  const x = id[1] === 'l' ? halb : id[1] === 'r' ? TABLE.length - halb : TABLE.length / 2
  const y = id[0] === 'b' ? halb : TABLE.width - halb
  return { x, y }
}

/**
 * Wohin der Pfeil der Kugel zeigt. An der Mitteltasche liegt der
 * Zielpunkt auf der Bandenlinie; dort kommt eine Kugelmitte nur an, wenn
 * die Kugel schon faellt - der Pfeil endet deshalb einen Radius davor,
 * wie bei der Nachlauf-Wirkung.
 */
function grossZiel(id: PocketId): Point {
  const tasche = POCKET_BY_ID[id]
  const ziel = pocketAimPoint(tasche)
  if (id[1] !== 'm') return ziel
  return { x: ziel.x + tasche.inward.x * R, y: ziel.y + tasche.inward.y * R }
}

/** Objektkugel `nr` vor ihrer Tasche. */
function grossKugel(nr: number): Ball {
  return { id: `o${nr}`, kind: 'object', number: nr, ...vorTasche(GROSS_TASCHE[nr]!) }
}

/** Der Weg der Kugel `nr` in ihre Tasche. */
function grossWeg(nr: number): BallPath {
  return { id: `tasche${nr}`, ballId: `o${nr}`, role: 'object', segments: [{ to: grossZiel(GROSS_TASCHE[nr]!) }] }
}

// ------------------------------------------------------------ Press-Bande

/**
 * Vier Kugeln, die an der Bande festliegen, je einen Diamanten vor einer
 * Ecke - im Kreis herum: 1 an der Fussbande vor der Ecke unten rechts, 2 an
 * der unteren langen Bande vor unten links, 3 an der Kopfbande vor oben
 * links, 4 an der oberen langen Bande vor oben rechts.
 *
 * Gemessen in der Zeichnung: 98,78/12,31 · 12,53/1,25 · 1,32/38,07 ·
 * 87,54/48,76 Zoll (die Flecken schliessen den Pfeil mit ein, die Mitte
 * liegt deshalb leicht zur Tasche hin).
 */
const PRESS: readonly { tasche: PocketId; kugel: Point }[] = [
  { tasche: 'br', kugel: { x: TABLE.length - R, y: DIA } },
  { tasche: 'bl', kugel: { x: DIA, y: R } },
  { tasche: 'tl', kugel: { x: R, y: TABLE.width - DIA } },
  { tasche: 'tr', kugel: { x: TABLE.length - DIA, y: TABLE.width - R } },
]

/**
 * Der Weg der Kugel `nr` an ihrer Bande entlang in die Ecke. Er endet auf
 * der Hoehe des Zielpunkts der Tasche, bleibt dabei aber auf der Bande -
 * so wie die Kugel wirklich laeuft, wenn Weisser, Kugel und Bande zugleich
 * getroffen werden.
 */
function pressWeg(nr: number): BallPath {
  const { tasche, kugel } = PRESS[nr - 1]!
  const ziel = pocketAimPoint(POCKET_BY_ID[tasche])
  const anKurzerBande = kugel.x === R || kugel.x === TABLE.length - R
  const to = anKurzerBande ? { x: kugel.x, y: ziel.y } : { x: ziel.x, y: kugel.y }
  return { id: `tasche${nr}`, ballId: `o${nr}`, role: 'object', segments: [{ to }] }
}

// --------------------------------------------------------- Standardbaelle

/**
 * Ein Stoss eines Standardballs: welcher Weisse welche Kugel in welche
 * Tasche spielt. Jeder Standardball wird abwechselnd von beiden Seiten
 * gestossen; die Zeichnung zeigt darum zwei Weisse (oder zwei Kugeln).
 */
interface StandardStoss {
  weiss: string
  kugel: string
  tasche: PocketId
}

/**
 * Die Wege eines Standardballs: je Stoss der Weisse bis an den
 * Geisterball und die Kugel in ihre Tasche. Spielen zwei Weisse dieselbe
 * Kugel, bekommt sie beide Wege.
 */
function standardWege(balls: Ball[], stoesse: StandardStoss[]): BallPath[] {
  const ort = (id: string) => balls.find((b) => b.id === id)!
  return stoesse.flatMap(({ weiss, kugel, tasche }, i) => [
    {
      id: `weg${i + 1}`,
      ballId: weiss,
      role: 'cue' as const,
      segments: [{ to: ghostBall(ort(kugel), pocketAimPoint(POCKET_BY_ID[tasche])) }],
    },
    {
      id: `tasche${i + 1}`,
      ballId: kugel,
      role: 'object' as const,
      segments: [{ to: grossZiel(tasche) }],
    },
  ])
}

function standardWeiss(mark: number | undefined, x: number, y: number): Ball {
  return { id: mark ? `w${mark}` : 'w', kind: 'cue', ...(mark ? { mark } : {}), x, y }
}

function standardKugel(nr: number, x: number, y: number, railGap?: number): Ball {
  return { id: `o${nr}`, kind: 'object', number: nr, x, y, ...(railGap ? { railGap } : {}) }
}

/** Standardball 1: Kugel auf dem Fusspunkt, die Weissen je einen Diamanten von zwei Banden. */
const STANDARD_1 = [
  standardWeiss(1, TABLE.length - DIA, DIA),
  standardWeiss(2, TABLE.length - DIA, TABLE.width - DIA),
  standardKugel(1, TABLE.footSpot.x, TABLE.footSpot.y),
]
/** Standardball 2: Kugeln einen Diamanten vor den langen Banden auf der Mitte, die Weissen zwei Diamanten vor der Kopfbande. */
const STANDARD_2 = [
  standardWeiss(1, 2 * DIA, DIA),
  standardWeiss(2, 2 * DIA, TABLE.width - DIA),
  standardKugel(1, TABLE.length / 2, TABLE.width - DIA),
  standardKugel(2, TABLE.length / 2, DIA),
]
/** Standardball 3: Kugel eine Kugelbreite vor der kurzen Bande, mittig; die Weissen zwei Diamanten davor und einen halben von den langen Banden. */
const STANDARD_3 = [
  standardWeiss(1, 2 * DIA, DIA / 2),
  standardWeiss(2, 2 * DIA, TABLE.width - DIA / 2),
  standardKugel(1, 3 * R, TABLE.width / 2, 1),
]
/** Standardball 4: Kugeln je einen Diamanten von beiden Banden vor den Ecken, der Weisse zwei Diamanten vor der anderen kurzen Bande auf der Mitte. */
const STANDARD_4 = [
  standardWeiss(undefined, TABLE.length - 2 * DIA, TABLE.width / 2),
  standardKugel(1, DIA, TABLE.width - DIA),
  standardKugel(2, DIA, DIA),
]
/** Standardball 5: Kugel einen halben Diamanten vor der kurzen Bande, mittig; der Weisse einen halben Diamanten von der langen und eine halbe Kugelbreite von der kurzen Bande - auf beiden Tischseiten. */
const STANDARD_5 = [
  standardWeiss(1, 2 * R, DIA / 2),
  standardWeiss(2, TABLE.length - 2 * R, DIA / 2),
  standardKugel(1, DIA / 2, TABLE.width / 2),
  standardKugel(2, TABLE.length - DIA / 2, TABLE.width / 2),
]

/** Fuer alle fuenf Standardbaelle derselbe Hinweis. */
const STANDARD_NOTIZ =
  'Standardbälle sind keine leichten Bälle, sondern solche, die oft vorkommen – als Folge ' +
  'eines kleinen Stellungsfehlers, oder bewusst, weil der Weiße danach einen bestimmten Weg ' +
  'nehmen soll. ' +
  'Kugel und Weißer werden wie gezeichnet aufgesetzt. Drei Stöße, abwechselnd von der einen ' +
  'und der anderen Seite; mit welcher du anfängst, ist dir überlassen. Jeder gelungene Stoß ' +
  'zählt einen Punkt, höchstens drei. Der Weiße darf in keine Tasche fallen. ' +
  'Die fünf Standardbälle sind zusammen Übung 09: gewertet wird das Mittel aus allen fünf, ' +
  '2,0 von 3 Punkten sind 100 %. ' +
  'Zum Trainieren: jeden Ball so lange, bis er mehrmals hintereinander gelingt, und auf das Ziel ' +
  'hinarbeiten, alle fünf gleich beim ersten Versuch zu treffen. ' +
  'Nach den drei Stößen eintragen, wie viele gelungen sind.'

// ------------------------------------------- Standardbaelle aus SFA-Teil 1

/**
 * Die fuenf Standardbaelle von SFA-Teil 1 sind andere als die von Teil 0
 * und bekommen darum eigene Namen. Gemessen in den Zeichnungen (3,27
 * Pixel je Einheit), Lagen nach dem Text:
 *  1. Kugel 50,0 / 25,0; Weisse 87,3 auf 42,9 und 6,9.
 *  2. Kugel 26,4 / 25,0 ("auf dem Fusspunkt"); Weisse 76,6 auf 43,8 und
 *     5,8 ("2 Kugelbreiten von der langen Bande, hinter der Kopflinie").
 *  3. Kugeln 37,6 auf 46,6 und 3,4; Weisse 87,5 auf 37,6 und 12,4.
 *  4. Kugeln 50,0 auf 37,5 und 12,5; Weisse 87,6 auf 46,5 und 3,3.
 *  5. Kugeln 3,3 auf 37,5 und 12,5; Weisse 75,7 auf 44,1 und 5,7.
 * Das Buch hat den Fuss links und den Kopf rechts; die Lagen sind hier wie
 * in der Zeichnung, links und rechts bleiben.
 */
/** Punkt bei x auf der Geraden vom Zielpunkt der Tasche durch die Kugel. */
function geradeHinter(k: Point, tasche: PocketId, x: number): Point {
  const a = pocketAimPoint(POCKET_BY_ID[tasche])
  return { x, y: k.y + ((x - k.x) * (k.y - a.y)) / (k.x - a.x) }
}
/** Weisser zwei Kugelbreiten vor der langen Bande, knapp hinter der Querlinie bei 75. */
const HINTER_LINIE = 75 + R
const ZWEI_BREITEN = R + 2 * TABLE.ballDiameter

const LANG_GERADE_KUGEL = { x: TABLE.length / 2, y: TABLE.width / 2 }
const LANG_GERADE_OBEN = geradeHinter(LANG_GERADE_KUGEL, 'bl', 7 * DIA)
const LANG_GERADE_UNTEN = geradeHinter(LANG_GERADE_KUGEL, 'tl', 7 * DIA)
const LANG_GERADE = [
  standardWeiss(1, LANG_GERADE_OBEN.x, LANG_GERADE_OBEN.y),
  standardWeiss(2, LANG_GERADE_UNTEN.x, LANG_GERADE_UNTEN.y),
  standardKugel(1, LANG_GERADE_KUGEL.x, LANG_GERADE_KUGEL.y),
]
const LANG_WINKLIG = [
  standardWeiss(1, HINTER_LINIE, TABLE.width - ZWEI_BREITEN),
  standardWeiss(2, HINTER_LINIE, ZWEI_BREITEN),
  standardKugel(1, TABLE.headSpot.x, TABLE.headSpot.y),
]
// Bei 3 und 5 kreuzen sich die Stoesse: Weisser 1 liegt unten und spielt
// Kugel 1 oben. So gehoeren der erste Weisse, die erste Kugel und der
// erste Weg zusammen - die Pruefung auf Hindernisse nimmt je das erste.
const VOR_LANGER_BANDE = [
  standardWeiss(1, 7 * DIA, DIA),
  standardWeiss(2, 7 * DIA, 3 * DIA),
  standardKugel(1, 3 * DIA, TABLE.width - 3 * R, 1),
  standardKugel(2, 3 * DIA, 3 * R, 1),
]
const VOR_MITTELTASCHE = [
  standardWeiss(1, 7 * DIA, TABLE.width - 3 * R),
  standardWeiss(2, 7 * DIA, 3 * R),
  standardKugel(1, TABLE.length / 2, 3 * DIA),
  standardKugel(2, TABLE.length / 2, DIA),
]
const VOR_KURZER_BANDE = [
  standardWeiss(1, HINTER_LINIE, ZWEI_BREITEN),
  standardWeiss(2, HINTER_LINIE, TABLE.width - ZWEI_BREITEN),
  standardKugel(1, 3 * R, 3 * DIA, 1),
  standardKugel(2, 3 * R, DIA, 1),
]

// ------------------------------------------------------- Winkel-Staffel

/**
 * Die y-Lagen der Kugeln 1 bis 5, quer auf der Mittellinie unter der
 * Mitteltasche oben.
 *
 * Das Buch nennt fuer beide Abstaende "2 Kugelbreiten": zwischen der langen
 * Bande und Kugel 1 und zwischen den Kugeln. Gemeint ist die Luecke, wie die
 * Zeichnung zeigt - die Mitten stehen also drei Kugelbreiten auseinander.
 */
const STAFFEL_Y = [0, 1, 2, 3, 4].map((i) => TABLE.width - R - 2 * TABLE.ballDiameter - i * 3 * TABLE.ballDiameter)

/** Mittelpunkt der Kugel `nr` der Staffel. */
function staffelOrt(nr: number): Point {
  return { x: TABLE.length / 2, y: STAFFEL_Y[nr - 1] }
}

/** Die beiden Felder fuer Ball in Hand: ein Diamant im Quadrat an der unteren Bande, links und rechts. */
const STAFFEL_FELDER: TargetField[] = [
  { id: 'hand1', x: 2 * DIA, y: 0, w: DIA, h: DIA, label: 'Ball in Hand', labelAtRail: true },
  { id: 'hand2', x: TABLE.length - 3 * DIA, y: 0, w: DIA, h: DIA, label: 'Ball in Hand', labelAtRail: true },
]

/**
 * Die gezeichneten Weissen, ein Viertel Diamant von der aeusseren Feldkante.
 *
 * Nicht in der Feldmitte: Von dort laeuft der Weisse zu Kugel 1 und 2 an
 * der naechsten Kugel nicht vorbei (gerechnet: von 529 Stellen im Feld
 * kommt er zu Kugel 1 nur von 167 frei durch, alle zur Bandenecke hin).
 * Von hier kommt er an jeder Kugel vorbei.
 */
const STAFFEL_WEISSE: Ball[] = [
  { id: 'w1', kind: 'cue', mark: 1, x: 2 * DIA + DIA / 4, y: DIA / 2 },
  { id: 'w2', kind: 'cue', mark: 2, x: TABLE.length - 2 * DIA - DIA / 4, y: DIA / 2 },
]

/**
 * Die Ziellinie zu Kugel `nr`, abwechselnd von rechts und links wie in
 * der Zeichnung des Buchs: Kugel 1 von rechts, Kugel 2 von links und so
 * weiter. Sie endet am Geisterball unter der Kugel.
 */
function staffelZiellinie(nr: number): BallPath {
  return {
    id: `linie${nr}`,
    ballId: nr % 2 === 1 ? 'w2' : 'w1',
    role: 'cue',
    segments: [{ to: ghostBall(staffelOrt(nr), MITTELLOCH_ZIEL) }],
  }
}

// ------------------------------------------------------------- Stoppball

/**
 * Der Punkt an der Stelle `x` auf der Geraden vom Zielpunkt der Tasche
 * durch `punkt`: die Objektkugel vor dem Weissen oder der Weisse hinter
 * der Kugel.
 *
 * Ein Stoppball ist gerade: Weisser, Kugel und Zielpunkt der Tasche liegen
 * auf einer Linie. Gemessen in der Zeichnung (4,235 px je Zoll laengs,
 * 4,08 quer, Bandennasen bei 321,3 / 744,5 und 215,5 / 419,5 px) stehen die
 * Weissen auf der dritten Diamantlinie von rechts, die oberen Kugeln auf der
 * dritten von links (37,36 Zoll), die unteren auf der Mittellinie (49,78).
 */
function aufTaschenlinie(punkt: Point, tasche: PocketId, x: number): Point {
  const z = pocketAimPoint(POCKET_BY_ID[tasche])
  const t = (x - z.x) / (punkt.x - z.x)
  return { x, y: z.y + (punkt.y - z.y) * t }
}

/**
 * Die sechs Weissen: ein Viertel, drei Viertel und fuenf Viertel Diamanten
 * von der langen Bande (gemessen 3,14 / 9,24 / 15,32 Zoll oben, 3,24 / 9,22
 * / 15,37 unten). Oben zuerst, jeweils von der Bande nach innen.
 */
const STOPP_WEISSE: Point[] = [
  ...[1, 3, 5].map((k) => ({ x: 5 * DIA, y: TABLE.width - (k * DIA) / 4 })),
  ...[1, 3, 5].map((k) => ({ x: 5 * DIA, y: (k * DIA) / 4 })),
]

/** Oben geht es in die Ecke oben links ueber 25 Zoll, unten in die Ecke unten links ueber 12,5. */
const STOPP_TASCHE = (i: number): PocketId => (i < 3 ? 'tl' : 'bl')
const STOPP_KUGELN: Point[] = STOPP_WEISSE.map((w, i) =>
  aufTaschenlinie(w, STOPP_TASCHE(i), i < 3 ? 3 * DIA : TABLE.length / 2),
)

const STOPPBALL: Ball[] = [
  ...STOPP_WEISSE.map((w, i) => standardWeiss(i + 1, w.x, w.y)),
  ...STOPP_KUGELN.map((k, i) => standardKugel(i + 1, k.x, k.y)),
]

/** Die sechs geraden Stoesse des Stoppballs, Weisser `wN` auf Kugel `oN`. */
const STOPP_STOESSE = [1, 2, 3, 4, 5, 6].map((nr, i) => ({ weiss: `w${nr}`, kugel: `o${nr}`, tasche: STOPP_TASCHE(i) }))

// ------------------------------------------------------- Die Vier Amigos

/*
 * Austauschball und Zugball stehen wie der Stoppball. Gemessen in ihren
 * Zeichnungen: Weisse bei 62,3 bis 62,7 auf 46,8 / 40,8 / 34,7 und 15,5 /
 * 9,5 / 3,4, Kugeln bei 37,1 auf 47,1 bis 47,3 / 43,6 bis 43,9 / 40,3 bis
 * 40,5 und bei 50,0 auf 11,6 bis 12,4 / 7,6 / 3,0 - hoechstens 0,7 neben
 * dem gebauten Stoppball.
 */

/**
 * Zugball: der Weg des Weissen vom Treffpunkt zurueck an die Kopfbande,
 * auf der Geraden durch seinen Platz, und von dort ein Stueck in die Zone.
 */
function zugWeg(nr: number): BallPath {
  const i = nr - 1
  const g = ghostBall(STOPP_KUGELN[i]!, pocketAimPoint(POCKET_BY_ID[STOPP_TASCHE(i)]))
  const w = STOPP_WEISSE[i]!
  const bande = { x: FUSSBANDE, y: g.y + ((w.y - g.y) * (FUSSBANDE - g.x)) / (w.x - g.x) }
  return { id: `zug${nr}`, ballId: null, from: g, role: 'cue', segments: [{ to: bande }, { to: { x: 7 * DIA, y: bande.y } }] }
}

/**
 * Nachlaeufer: oben wie der Stoppball, unten eine Diamantlinie weiter
 * rechts - die Kugeln auf der dritten Diamantlinie von rechts, gemessen bei
 * 62,5 auf 3,02 / 7,72 / 12,06, die Weissen auf der zweiten (75,0 auf
 * 3,66 / 8,89 / 14,11), gerade dahinter.
 */
const NACHLAUF_KUGELN: Point[] = [...STOPP_KUGELN.slice(0, 3), ...[3, 7.7, 12.1].map((y) => ({ x: 5 * DIA, y }))]
const NACHLAUF_WEISSE: Point[] = [
  ...STOPP_WEISSE.slice(0, 3),
  ...NACHLAUF_KUGELN.slice(3).map((k) => aufTaschenlinie(k, 'bl', 6 * DIA)),
]
const NACHLAEUFER: Ball[] = [
  ...NACHLAUF_WEISSE.map((w, i) => standardWeiss(i + 1, w.x, w.y)),
  ...NACHLAUF_KUGELN.map((k, i) => standardKugel(i + 1, k.x, k.y)),
]

// ----------------------------------------------------- Standard-Position

/**
 * Ein Drill der Standard-Position: ein Weisser, eine Kugel, eine Tasche,
 * meist eine Zone, in die der Weisse nach dem Treffer soll.
 *
 * Gemessen in der Zeichnung (acht Tische zu je 283 x 147 Pixeln, 2,83
 * Pixel je Zoll laengs, 2,94 quer); die Lagen sind auf halbe Zoll gerundet
 * und liegen hoechstens 0,7 Zoll neben der Messung. Der Stosspunkt steht im
 * Kugelsymbol links, als Bruchteil des Radius gemessen.
 */
interface StandardPosition {
  weiss: Point
  kugel: Point
  tasche: PocketId
  /** Die Positionszone; Drill 8 hat keine. */
  zone?: Omit<TargetField, 'id' | 'label'>
  /** Weg des Weissen ab dem Treffpunkt, ueber Banden in die Zone. */
  weg?: Point[]
  description: string
  stosspunkt: string
  skills: SkillTag[]
  difficulty: number
  speed: number
}

/** Die Zone in der Tischmitte (Drill 1, 2, 3, 5, 6): gemessen 37,6 bis 61,8 auf 13,4 bis 36,6. */
const MITTELZONE = { x: 3 * DIA, y: 13, w: 2 * DIA, h: 24 }

const STANDARD_POSITIONEN: StandardPosition[] = [
  {
    // Gemessen: Weisser 74,2 / 25,2, Kugel 95,3 / 37,1, Stosspunkt 0,27 rechts.
    weiss: { x: 6 * DIA, y: 25 },
    kugel: { x: 95, y: 37 },
    tasche: 'tr',
    zone: MITTELZONE,
    weg: [{ x: 56, y: 28 }],
    description:
      'Die Kugel liegt einen Diamanten vor der oberen Bande, dicht vor der kurzen Bande rechts; ' +
      'der Weiße steht auf der Längsmitte, zwei Diamanten vor der rechten Bande. Schnitt in die ' +
      'Ecke oben rechts, der Weiße kommt in die Positionszone in der Tischmitte.',
    stosspunkt: 'etwas rechts der Mitte',
    skills: ['cut', 'sidespin'],
    difficulty: 4,
    speed: 2.5,
  },
  {
    // Gemessen: Weisser 86,6 / 13,8, Kugel 95,4 / 25,5, Stosspunkt mittig.
    weiss: { x: 86.5, y: 13.5 },
    kugel: { x: 95, y: 25 },
    tasche: 'tr',
    zone: MITTELZONE,
    weg: [{ x: 56, y: 26 }],
    description:
      'Die Kugel liegt auf der Längsmitte dicht vor der kurzen Bande rechts, der Weiße einen ' +
      'Diamanten vor der unteren Bande. Die Kugel geht an der kurzen Bande entlang in die Ecke ' +
      'oben rechts, der Weiße in die Positionszone in der Tischmitte.',
    stosspunkt: 'mittig',
    skills: ['cut'],
    difficulty: 4,
    speed: 2.5,
  },
  {
    // Gemessen: Weisser 86,1 / 13,5, Kugel 94,6 / 36,7, Stosspunkt 0,44 links.
    weiss: { x: 86, y: 13.5 },
    kugel: { x: 95, y: 37 },
    tasche: 'tr',
    zone: MITTELZONE,
    weg: [{ x: 72, y: OBEN }, { x: 55, y: 30 }],
    description:
      'Die Kugel liegt wie bei Drill 1 einen Diamanten vor der oberen Bande, dicht vor der ' +
      'kurzen Bande rechts; der Weiße einen Diamanten vor der unteren Bande. Nach dem Schnitt ' +
      'in die Ecke oben rechts läuft der Weiße über die obere Bande in die Positionszone.',
    stosspunkt: 'links der Mitte',
    skills: ['cut', 'sidespin'],
    difficulty: 5,
    speed: 3,
  },
  {
    // Gemessen: Weisser 27,7 / 3,0, Kugel 13,5 / 3,1, Stosspunkt 0,5 unten;
    // Zone 50,5 bis 74,1 auf 2,9 bis 13,1.
    weiss: { x: 27.5, y: 3 },
    kugel: { x: 13.5, y: 3 },
    tasche: 'bl',
    zone: { x: 4 * DIA, y: 3, w: 2 * DIA, h: 10 },
    weg: [{ x: 62, y: 8 }],
    description:
      'Kugel und Weißer liegen dicht an der unteren Bande, die Kugel gut einen Diamanten vor der ' +
      'Ecke unten links, der Weiße gut einen weiteren dahinter. Die Kugel geht an der Bande ' +
      'entlang in die Ecke, der Weiße zurück in die Positionszone hinter der Mitteltasche.',
    stosspunkt: 'unterhalb der Mitte (Rückläufer)',
    skills: ['draw'],
    difficulty: 5,
    speed: 3,
  },
  {
    // Gemessen: Weisser 80,8 / 13,5, Kugel 86,3 / 25,0, Stosspunkt 0,39 unten, 0,15 rechts.
    weiss: { x: 81, y: 13.5 },
    kugel: { x: 86.5, y: 25 },
    tasche: 'tr',
    zone: MITTELZONE,
    weg: [{ x: 70, y: UNTEN }, { x: 55, y: 22 }],
    description:
      'Die Kugel liegt auf der Längsmitte, gut einen Diamanten vor der kurzen Bande rechts, der ' +
      'Weiße schräg darunter. Schnitt in die Ecke oben rechts; der Weiße läuft über die untere ' +
      'Bande in die Positionszone in der Tischmitte.',
    stosspunkt: 'unterhalb der Mitte, leicht rechts',
    skills: ['cut', 'draw'],
    difficulty: 5,
    speed: 3,
  },
  {
    // Gemessen: Weisser 63,2 / 36,3, Kugel 74,3 / 46,0, Stosspunkt 0,48 links.
    weiss: { x: 63, y: 36.5 },
    kugel: { x: 74.5, y: 46 },
    tasche: 'tr',
    zone: MITTELZONE,
    weg: [{ x: 60, y: UNTEN }, { x: 53, y: 25 }],
    description:
      'Die Kugel liegt knapp vor der oberen Bande, zwei Diamanten vor der Ecke oben rechts, der ' +
      'Weiße tiefer und links davon. Die Kugel geht an der Bande entlang in die Ecke; der Weiße ' +
      'läuft an die untere Bande und zurück in die Positionszone in der Tischmitte.',
    stosspunkt: 'links der Mitte',
    skills: ['cut', 'sidespin'],
    difficulty: 6,
    speed: 3.5,
  },
  {
    // Gemessen: Weisser 25,6 / 4,1, Kugel 37,9 / 4,3, Stosspunkt 0,25 oben;
    // Zone 86,8 bis 97,4 auf 2,9 bis 24,7.
    weiss: { x: 25.5, y: 4 },
    kugel: { x: 38, y: 4 },
    tasche: 'br',
    zone: { x: 87, y: 3, w: 10.5, h: 21.5 },
    weg: [{ x: 92, y: 12 }],
    description:
      'Weißer und Kugel liegen dicht an der unteren Bande, gut zwei und drei Diamanten von der ' +
      'Ecke unten links. Die Kugel geht die ganze Bande entlang in die Ecke unten rechts, der ' +
      'Weiße läuft ihr in die Positionszone vor dieser Ecke nach.',
    stosspunkt: 'oberhalb der Mitte (Nachläufer)',
    skills: ['follow'],
    difficulty: 6,
    speed: 3.5,
  },
  {
    // Gemessen: Weisser 75,7 / 24,1, Kugel 38,2 / 12,9, Stosspunkt 0,41 unten.
    weiss: { x: 75.5, y: 24 },
    kugel: { x: 38, y: 13 },
    tasche: 'bl',
    description:
      'Die Kugel liegt drei Diamanten vor der kurzen Bande links und einen vor der unteren, der ' +
      'Weiße auf der Längsmitte, zwei Diamanten vor der rechten Bande. Ein langer, fast gerader ' +
      'Ball in die Ecke unten links. Die Zeichnung zeigt keine Positionszone.',
    stosspunkt: 'unterhalb der Mitte (Rückläufer)',
    skills: ['draw'],
    difficulty: 5,
    speed: 3,
  },
]

function standardPositionSpec(p: StandardPosition, i: number): LayoutSpec {
  const nr = i + 1
  const balls = [standardWeiss(undefined, p.weiss.x, p.weiss.y), standardKugel(1, p.kugel.x, p.kugel.y)]
  const wege = standardWege(balls, [{ weiss: 'w', kugel: 'o1', tasche: p.tasche }])
  const treffpunkt = ghostBall(p.kugel, pocketAimPoint(POCKET_BY_ID[p.tasche]))
  return {
    slug: `standard-position-${nr}`,
    level: 'B',
    since: 54,
    name: `Standard-Position ${nr}`,
    description: p.description,
    balls,
    paths: p.weg
      ? [...wege, { id: 'position', ballId: null, from: treffpunkt, role: 'cue', segments: p.weg.map((to) => ({ to })) }]
      : wege,
    // In der schmalen Zone von Drill 7 haette "Positionszone" keinen Platz.
    fields: p.zone ? [{ id: 'zone', label: p.zone.w < 15 ? 'Zone' : 'Positionszone', ...p.zone }] : [],
    countMax: 14,
    skills: p.skills,
    shotType: 'position',
    difficulty: p.difficulty,
    speed: p.speed,
    coachNotes:
      `Drill ${nr} von 8. Weißen und Kugel wie gezeichnet aufsetzen, Stoßpunkt laut Zeichnung: ` +
      `${p.stosspunkt}. Ein Durchgang sind sieben Stöße aus derselben Lage. ` +
      'Jede versenkte Kugel zählt einen Punkt, jede erreichte Position einen weiteren – aber nur ' +
      'zusammen mit der versenkten Kugel. Höchstens 14 Punkte je Durchgang. ' +
      (p.zone
        ? 'Position heißt: Die Mitte des Weißen liegt in der Positionszone. '
        : 'Für diesen Drill zeichnet das Buch keine Positionszone; den Positionspunkt nach eigener ' +
          'Vorgabe vergeben, etwa für einen sauberen Rückläufer. ') +
      'Auch spiegelbildlich auf der anderen Tischseite üben. ' +
      'Als langfristige Kontrolle einmal im Monat alle acht Drills spielen; 80 % sind gut 11 von 14. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  }
}

// ------------------------------------------------------- 4x4 Baelle senken

/**
 * Zwei Reihen zu sieben Kugeln, einen Diamanten vor jeder langen Bande, auf
 * den Diamanten 1 bis 7 (im Buch gemessen: 12,1 Zoll von der Mittellinie,
 * Diamantabstand auf 0,1 Zoll genau). Die Kugel auf der Mitte ist fuer
 * beide Haelften Kugel 1 - so werden aus 14 gezeichneten Kugeln vier
 * Gruppen zu vier, 16 Stoesse. Der Weisse liegt fuer jeden Stoss auf dem
 * Mittelpunkt.
 */
const VIER_REIHEN = [
  { reihe: 'o', y: TABLE.width - DIA, mitte: 'tm', links: 'tl', rechts: 'tr' },
  { reihe: 'u', y: DIA, mitte: 'bm', links: 'bl', rechts: 'br' },
] as const

/** Kugel auf Diamant `k` (1 bis 7): Nummer, Ort und ihre Tasche. */
const VIER_KUGELN = VIER_REIHEN.flatMap(({ reihe, y, mitte, links, rechts }) =>
  [1, 2, 3, 4, 5, 6, 7].map((k) => ({
    ball: { id: `o${reihe}${k}`, kind: 'object' as const, number: Math.abs(k - 4) + 1, x: k * DIA, y },
    tasche: (k === 4 ? mitte : k < 4 ? links : rechts) as PocketId,
  })),
  // Kugel 1 oben zuerst: Auf die erste Objektkugel zeigt die Ziellinie des
  // Weissen - sonst zeigte sie auf die Kugel ganz links.
).sort((a, b) => Number(b.ball.id === 'oo4') - Number(a.ball.id === 'oo4'))

const VIER_MAL_VIER: LayoutSpec = {
  slug: 'vier-mal-vier',
  level: 'B',
  since: 55,
  name: '4x4 Kugeln versenken',
  description:
    'Vier Gruppen zu je vier Kugeln, einen Diamanten vor den langen Banden. Kugel 1 liegt auf ' +
    'der Mitte und geht in die Mitteltasche, die Kugeln 2 bis 4 in die Ecke ihrer Seite. Der ' +
    'Weiße wird für jeden Stoß auf dem Mittelpunkt des Tisches aufgesetzt.',
  balls: [
    { id: 'w', kind: 'cue', x: TABLE.length / 2, y: TABLE.width / 2 },
    ...VIER_KUGELN.map((v) => v.ball),
  ],
  // Wie im Buch nur die Wege der Kugeln; 14 Wege des Weissen dazu
  // machten die Zeichnung unlesbar.
  paths: VIER_KUGELN.map(({ ball, tasche }) => ({
    id: `tasche-${ball.id}`,
    ballId: ball.id,
    role: 'object' as const,
    segments: [{ to: grossZiel(tasche) }],
  })),
  fields: [],
  countMax: 16,
  skills: ['cut'],
  shotType: 'cut',
  difficulty: 3,
  speed: 2,
  coachNotes:
    'Zum Üben immer nur eine Gruppe aufbauen: Kugel 1 auf der Mitte, dazu die Kugeln 2 bis 4 ' +
    'zu einer Seite – oben links, oben rechts, unten links, unten rechts. Kugel 1 geht in die ' +
    'Mitteltasche, 2 bis 4 in die Ecke ihrer Seite. Der Weiße wird vor jedem Stoß auf dem ' +
    'Mittelpunkt aufgesetzt. ' +
    'Ein Punkt für jede versenkte Kugel, höchstens 16 je Durchgang. ' +
    'Foul ohne Punkt: die Kugel fällt nicht, der Weiße berührt eine unbeteiligte Kugel, oder ' +
    'der Weiße fällt. Ein Foul kostet nur diesen Stoß. ' +
    'Die Reihenfolge innerhalb der Gruppe ist frei. Vom Mittelpunkt aus ist Kugel 1 gerade, ' +
    'Kugel 3 fast gerade (2°), Kugel 2 und 4 sind rund 30° geschnitten – von kurz bis über ' +
    'drei Diamanten Weg. ' +
    'Die Übung wirkt leichter, als sie ist. ' +
    'Nach dem Durchgang eintragen, wie viele Kugeln gefallen sind.',
}

// ------------------------------------------- Treffsicherheit fuer Einsteiger II

/**
 * Eine Kugel, einen Diamanten vor Kopf- und unterer langer Bande (gemessen
 * 13,0 / 13,1 Zoll), geht 20-mal in die Ecke unten links. Der Weisse steht
 * nacheinander auf den 20 uebrigen Kreuzungen der Diamanten 1 bis 7 laengs
 * und 1 bis 3 quer, spaltenweise nummeriert wie im Buch: in der ersten
 * Spalte nur 1 und 2 (unten liegt die Kugel), dann je drei von unten nach oben.
 */
const TREFF_KUGEL: Point = { x: DIA, y: DIA }
const TREFF_WEISSE: Point[] = [
  { x: DIA, y: 2 * DIA },
  { x: DIA, y: 3 * DIA },
  ...[2, 3, 4, 5, 6, 7].flatMap((k) => [1, 2, 3].map((r) => ({ x: k * DIA, y: r * DIA }))),
]

/** Die drei Anlaeufe, die das Buch beispielhaft zeichnet: von 1, 3 und 4. */
const TREFF_BEISPIELE = [1, 3, 4]

const TREFFSICHERHEIT_2: LayoutSpec = {
  slug: 'treffsicherheit-2',
  level: 'B',
  since: 56,
  name: 'Treffsicherheit für Einsteiger II',
  description:
    'Eine Kugel liegt einen Diamanten vor Kopf- und langer Bande und geht in die Ecke daneben – ' +
    '20-mal, jedes Mal von einer anderen Stelle. Der Weiße steht nacheinander auf den ' +
    'Punkten 1 bis 20, von gerade bis gut 50° geschnitten und von kurz bis über den halben Tisch.',
  balls: [
    ...TREFF_WEISSE.map((w, i) => standardWeiss(i + 1, w.x, w.y)),
    standardKugel(1, TREFF_KUGEL.x, TREFF_KUGEL.y),
  ],
  paths: [
    { id: 'tasche', ballId: 'o1', role: 'object', segments: [{ to: grossZiel('bl') }] },
    ...TREFF_BEISPIELE.map((nr) => ({
      id: `weg${nr}`,
      ballId: `w${nr}`,
      role: 'cue' as const,
      segments: [{ to: ghostBall(TREFF_KUGEL, pocketAimPoint(POCKET_BY_ID.bl)) }],
    })),
  ],
  fields: [],
  countMax: 20,
  skills: ['cut'],
  shotType: 'cut',
  difficulty: 2,
  speed: 2,
  coachNotes:
    'Die Kugel liegt immer an derselben Stelle; nach jedem Stoß wieder aufsetzen. Den Weißen ' +
    'der Reihe nach auf die Punkte 1 bis 20 legen, ein Stoß je Punkt. ' +
    'Ein Punkt für jede Kugel, die in der Ecke landet, höchstens 20 je Durchgang. Fällt der ' +
    'Weiße, zählt der Stoß nicht. ' +
    'Die Übung zeigt schnell, bei welchen Winkeln oder Entfernungen es hakt: Die Punkte 4 und 8 ' +
    'liegen gerade, die untere Reihe und die erste Spalte am stärksten geschnitten (45° bis ' +
    '53°, am dünnsten die nahen Punkte 1 und 3), Punkt 20 gut sechs Diamanten weit weg. ' +
    'Wer den Verdacht auf einen Problem-Winkel hat, notiert ' +
    'sich nebenbei, welche Punkte nicht gefallen sind. Bleibt ein Winkel hartnäckig schwierig, ' +
    'lohnt ein Blick mit dem Trainer – oft steckt das dominante Auge dahinter. ' +
    'Auch spiegelbildlich in den anderen Ecken üben. ' +
    'Nach dem Durchgang eintragen, wie viele Kugeln gefallen sind.',
}

// ------------------------------------------------ 6-Kugeln-Positionsuebung 1

/**
 * Sechs Kugeln in zwei Reihen einen Diamanten vor den langen Banden, je
 * einen Diamanten vor den kurzen Banden und auf der Mitte (gemessen 13,1 /
 * 49,9 bis 50,0 / 87,1 laengs, 12,6 und 36,9 bis 37,3 quer). Die Nummern
 * dienen nur der Unterscheidung - ohne Nummer zeichnet die App eine
 * Objektkugel weiss wie den Spielball. Die Reihenfolge ist frei.
 * Den Weissen zeichnet das Buch bei 84,3 / 29,4 -
 * ein Beispiel, er startet aus der Hand.
 */
const SECHS_KUGELN: LayoutSpec = {
  slug: 'sechs-kugeln-position-1',
  level: 'B',
  since: 57,
  name: '6-Kugeln-Positionsübung 1',
  description:
    'Sechs Kugeln liegen einen Diamanten vor den langen Banden: je eine vor den vier Ecken und ' +
    'zwei vor den Mitteltaschen. Alle sechs versenken, in beliebiger Reihenfolge und in eine ' +
    'frei gewählte, angesagte Tasche. Der erste Stoß kommt aus der Hand.',
  balls: [
    { id: 'w', kind: 'cue', x: 84.5, y: 29.5 },
    ...[DIA, TABLE.length / 2, TABLE.length - DIA].flatMap((x, i) => [
      { id: `o${2 * i + 1}`, kind: 'object' as const, number: 2 * i + 1, x, y: TABLE.width - DIA },
      { id: `o${2 * i + 2}`, kind: 'object' as const, number: 2 * i + 2, x, y: DIA },
    ]),
  ],
  paths: [],
  fields: [],
  countMax: 6,
  skills: ['position'],
  shotType: 'position',
  difficulty: 4,
  speed: 2,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch. Danach geht es von dort weiter, wo der Weiße ' +
    'liegen bleibt. Die Reihenfolge ist frei – die Nummern dienen nur der Unterscheidung –, ' +
    'die Tasche auch; sie wird aber vor jedem Stoß angesagt. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens sechs je Durchgang. ' +
    'Foul ohne Punkt: die Kugel fällt nicht in die angesagte Tasche, der Weiße berührt eine ' +
    'unbeteiligte Kugel oder fällt in eine Tasche. Ein Foul beendet den Durchgang; die Punkte ' +
    'bis dahin bleiben stehen. ' +
    'Worum es geht: Vor dem ersten Stoß den ganzen Weg planen – welche Kugel zuerst, und in ' +
    'welche Tasche, damit der Weiße bequem zur nächsten kommt. Die beiden Kugeln vor den ' +
    'Mitteltaschen sind die Verbindungsstücke zwischen den Tischhälften. ' +
    'Für Fortgeschrittene endlos: sind alle sechs gefallen, wieder aufsetzen und vom Weißen aus ' +
    'weiterspielen, so lange die Serie hält. Dann die Punkte über sechs hinaus im Kopf ' +
    'behalten – eingetragen werden höchstens sechs je Durchgang. ' +
    'Nach dem Durchgang eintragen, wie viele Kugeln gefallen sind.',
}

// ----------------------------------------- Endlos-Position im kleinen Bereich

/**
 * Drei Kugeln vor der Ecke unten rechts (gemessen 4,30 px je Zoll laengs,
 * 4,21 quer): 8 bei 86,9 / 13,2, 7 auf derselben Hoehe 2,7 Zoll vor der
 * Fussbande, 9 unter der 8, 2,8 Zoll vor der langen Bande. Alle drei gehen
 * in diese Ecke, der Reihe nach 7, 8, 9.
 */
const KLEIN_ENDLOS_VOR_BANDE = 2.75
const KLEIN_ENDLOS: Ball[] = [
  { id: 'w', kind: 'cue', x: 91.5, y: 23 },
  { id: 'o7', kind: 'object', number: 7, x: TABLE.length - KLEIN_ENDLOS_VOR_BANDE, y: DIA },
  { id: 'o8', kind: 'object', number: 8, x: 7 * DIA, y: DIA },
  { id: 'o9', kind: 'object', number: 9, x: 7 * DIA, y: KLEIN_ENDLOS_VOR_BANDE },
]

const ENDLOS_KLEINER_BEREICH: LayoutSpec = {
  slug: 'endlos-kleiner-bereich',
  level: 'B',
  since: 58,
  name: 'Endlos-Position im kleinen Bereich',
  description:
    'Drei Kugeln liegen dicht vor einer Ecktasche: 7 vor der kurzen Bande, 8 einen Diamanten ' +
    'von beiden Banden, 9 vor der langen Bande. Der Reihe nach – 7, 8, 9 – alle in diese Ecke. ' +
    'Sind alle drei gefallen, werden sie wieder aufgesetzt, und es geht von dort weiter, wo der ' +
    'Weiße liegen blieb. Bis zu dreimal abräumen je Durchgang.',
  balls: KLEIN_ENDLOS,
  paths: [7, 8, 9].map((nr) => ({
    id: `tasche${nr}`,
    ballId: `o${nr}`,
    role: 'object' as const,
    segments: [{ to: grossZiel('br') }],
  })),
  fields: [],
  // Dreimal abraeumen zu je drei Kugeln - so rechnet auch das Buch.
  countMax: 9,
  skills: ['position', 'stun', 'draw'],
  shotType: 'position',
  difficulty: 5,
  speed: 1,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 7. Danach geht es von dort weiter, ' +
    'wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 7, 8, 9, alle in dieselbe ' +
    'Ecktasche. ' +
    'Sind alle drei weg, werden sie wieder aufgesetzt, und die Aufnahme läuft weiter: Kugel 9 ' +
    'muss dafür die Stellung auf die neue Kugel 7 liefern. Der Durchgang endet nach dem dritten ' +
    'vollständigen Abräumen. Liegt der Weiße so, dass eine Kugel nicht wieder aufgesetzt werden ' +
    'kann, ist der Durchgang zu Ende. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens neun je Durchgang. ' +
    'Foul ohne Punkt: die Kugel fällt nicht in die Ecke, der Weiße berührt eine unbeteiligte ' +
    'Kugel oder fällt in eine Tasche. Ein Foul beendet den Durchgang; die Punkte bis dahin ' +
    'bleiben stehen. ' +
    'Worum es geht: den kleinstmöglichen Bereich. Der Weiße darf das Feld vor der Ecke kaum ' +
    'verlassen – kurze Stopp-, Zieh- und Nachlaufstöße mit genauer Dosierung. ' +
    'Auch spiegelbildlich an den anderen Ecken üben. ' +
    'Nach dem Durchgang eintragen, wie viele Kugeln gefallen sind.',
}

/**
 * Stoss-Geradlinigkeit mit Speed 3 (SFA-Teil 2). Gemessen am Bild der Uebung
 * (3,49 Pixel je Zoll laengs, 3,36 quer): die Weissen bei 74,9, die Gassen bei
 * 24,8 auf den Linien 37,7 / 25,2 / 12,7, halbe Gassenweite 3,42 - derselbe
 * Aufbau wie bei Speed 2. Das Zielfeld ist hier der weisse Bereich am
 * Kopfende, 0 bis 24,1, also bis an die Gasse.
 */
function geradeWegSpeed3(nr: number): BallPath {
  const y = GERADE_Y[nr - 1]!
  return {
    id: `weg${nr}`,
    ballId: `w${nr}`,
    role: 'route',
    segments: [
      { to: { x: KOPFBANDE, y: y - 0.6 } },
      { to: { x: FUSSBANDE, y: y - 1.2 } },
      { to: { x: DIA, y: y - 1.8 } },
    ],
  }
}

const GERADLINIGKEIT_SPEED_3: LayoutSpec = {
  slug: 'stoss-geradlinigkeit-speed-3',
  level: 'B',
  since: 60,
  name: 'Stoß-Geradlinigkeit Speed 3',
  description:
    'Drei Weiße liegen auf Diamant 6, je einer auf einer Längs-Diamant-Linie; auf Diamant 2 ' +
    'steht vor jedem eine Gasse aus zwei Kugeln. Der Weiße läuft mit Speed 3 durch die Gasse ' +
    'an die Kopfbande, durch dieselbe Gasse zurück an die Fußbande, ein drittes Mal hindurch ' +
    'und bleibt in der Zone vor der Kopfbande liegen.',
  balls: [...[1, 2, 3].map(geradeWeisser), ...[1, 2, 3].flatMap(geradeGasse)],
  paths: [1, 2, 3].map(geradeWegSpeed3),
  fields: [
    {
      id: 'ziel',
      x: 0,
      y: 0,
      w: 2 * DIA,
      h: TABLE.width,
      label: 'Speed 3',
      // Wie im Bild: zwischen dem ersten und dem zweiten Weg.
      labels: [{ text: 'Speed 3', at: { x: DIA, y: 2.5 * DIA } }],
    },
  ],
  countMax: 3,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  speed: 3,
  coachNotes:
    'Ein Durchgang sind die drei Weißen, einer nach dem anderen, effetfrei mit Speed 3. ' +
    'Ein Punkt für jeden Stoß, bei dem der Weiße durch die Gasse an die Kopfbande läuft, ' +
    'durch dieselbe Gasse zurück an die Fußbande, ein drittes Mal hindurch und in der Zone ' +
    'vor der Kopfbande liegen bleibt – die Kugelmitte entscheidet. ' +
    'Foul ohne Punkt: eine Gassenkugel berührt, auf einem der drei Wege, der Weiße gefallen ' +
    'oder außerhalb der Zone liegen geblieben. Verschobene Gassenkugeln vor dem nächsten Stoß ' +
    'zurücklegen. ' +
    'Über drei Tischlängen trägt schon wenig ungewolltes Effet den Weißen aus der Gasse. ' +
    'Vier Durchgänge; 1,5 von 3 Punkten je Durchgang sind 100 %, das Beste ist 3-3-3-3.',
}

/**
 * Nachlauf in die Tasche (SFA-Teil 2). Gemessen am Bild der Uebung (3,49
 * Pixel je Zoll laengs, 3,5 quer): die Kugeln oben bei 24,6 auf 47,4 / 44,0 /
 * 40,6 - Diamant 2 -, unten bei 37,2 auf 10,6 / 7,1 / 3,4 - Diamant 3 -,
 * je anderthalb Kugelbreiten voneinander wie bei "Nachlauf in die Ecke".
 * Die Weissen stehen oben bei rund 63 (Diamant 5), unten bei rund 75
 * (Diamant 6), also immer drei Diamanten hinter der Kugel. Ihre Lage quer
 * war unter den Pfeilen nicht genau zu messen; sie stehen hier auf der
 * Geraden aus Tasche und Kugel, der Stoss ist gerade.
 */
function nachlaufTascheKugel(nr: number): Ball {
  return { ...eckKugel(nr), x: (nr <= 3 ? 2 : 3) * DIA }
}

function nachlaufTascheWeisser(nr: number): Ball {
  const k = nachlaufTascheKugel(nr)
  const ziel = pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])
  const x = k.x + 3 * DIA
  const t = (x - ziel.x) / (k.x - ziel.x)
  return { id: `w${nr}`, kind: 'cue', mark: nr, x, y: ziel.y + (k.y - ziel.y) * t }
}

function nachlaufTascheLinie(nr: number): BallPath {
  const ziel = pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])
  return {
    id: `linie${nr}`,
    ballId: `w${nr}`,
    role: 'cue',
    segments: [{ to: ghostBall(nachlaufTascheKugel(nr), ziel) }],
  }
}

const NACHLAUF_TASCHE: LayoutSpec = {
  slug: 'nachlauf-tasche',
  level: 'B',
  since: 61,
  name: 'Nachlauf in die Tasche',
  description:
    'Sechs Kugeln liegen vor den beiden Ecktaschen an der Kopfbande, je drei anderthalb ' +
    'Kugelbreiten voneinander: oben auf Diamant 2, unten auf Diamant 3. Der Weiße steht drei ' +
    'Diamanten dahinter auf der Geraden durch Kugel und Ecktasche. Mit Nachlauf fällt die ' +
    'Kugel, und der Weiße läuft ihr in dieselbe Tasche nach.',
  balls: [...[1, 2, 3, 4, 5, 6].map(nachlaufTascheWeisser), ...[1, 2, 3, 4, 5, 6].map(nachlaufTascheKugel)],
  paths: [...[1, 2, 3, 4, 5, 6].map(nachlaufTascheLinie), ...[1, 2, 3, 4, 5, 6].map(eckWeg)],
  fields: [],
  countMax: 12,
  skills: ['follow'],
  shotType: 'position',
  difficulty: 5,
  speed: 3,
  coachNotes:
    'Ein Durchgang sind die sechs Kugeln, jede mit Nachlauf in ihre Ecktasche. Der Weiße ' +
    'darf vor jedem Stoß auf seiner Diamantenlinie verlegt werden – oben Diamant 5, unten ' +
    'Diamant 6. ' +
    'Je Kugel gibt es bis zu zwei Punkte: einen für den Treffer, wenn die Kugel fällt, und ' +
    'einen für die Position – aber nur, wenn der Weiße der Kugel in dieselbe Tasche nachläuft. ' +
    'Einen Positionspunkt gibt es nur zusammen mit dem Treffer. ' +
    'Oben bleiben dem Weißen nach dem Treffer knapp zwei Diamanten bis in die Tasche, unten ' +
    'knapp drei: oberhalb der Mitte treffen, ohne Effet zur Seite, und das Tempo darauf ' +
    'abstimmen. ' +
    'Drei Durchgänge á 6 Kugeln; 10 von 12 Punkten je Durchgang sind 100 %.',
}

/**
 * Ruecklauf in die Zone (SFA-Teil 2). Gemessen am Bild der Uebung (3,49
 * Pixel je Zoll laengs, 3,34 quer): die Kugeln oben bei 24,7 auf 48,4 / 44,8 /
 * 41,3 - Diamant 2 -, unten bei 12,3 auf 1,4 / 4,2 / 7,1 - Diamant 1. Die
 * erste liegt hier 1,75 von der Bande (so noch innerhalb der Geraden zum
 * Taschen-Zielpunkt), die naechsten wie gemessen oben je 3,5, unten je 2,75
 * weiter. Bei gleichen Abstaenden stuenden die Weissen 3 und 6 ineinander.
 * Alle sechs Weissen stehen bei 62,3, Diamant 5, hier auf der Geraden aus
 * Tasche und Kugel. Die Positionszone ist der weisse Bereich ab 81,7 bis an
 * die Fussbande, ueber die ganze Breite; hier ab Diamant 6 1/2.
 */
const RUECKLAUF_ZONE_X = 6.5 * DIA
const RUECKLAUF_ZONE_ENDE = 86

function ruecklaufZoneKugel(nr: number): Ball {
  const k = ((nr - 1) % 3) + 1
  const abstand = 1.75 + (nr <= 3 ? 3.5 : 2.75) * (k - 1)
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: (nr <= 3 ? 2 : 1) * DIA,
    y: nr <= 3 ? TABLE.width - abstand : abstand,
  }
}

/** Ein Punkt auf der Geraden aus Taschen-Zielpunkt und Kugel `nr`, bei `x`. */
function ruecklaufZoneGerade(nr: number, x: number): { x: number; y: number } {
  const k = ruecklaufZoneKugel(nr)
  const ziel = pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])
  const t = (x - ziel.x) / (k.x - ziel.x)
  return { x, y: ziel.y + (k.y - ziel.y) * t }
}

function ruecklaufZoneWeisser(nr: number): Ball {
  return { id: `w${nr}`, kind: 'cue', mark: nr, ...ruecklaufZoneGerade(nr, 5 * DIA) }
}

/**
 * Der Rueckweg des Weissen `nr` vom Kontaktpunkt gerade zurueck in die Zone.
 * Das Buch zeichnet ihn an die Fussbande und zurueck; die Gerade von Kugel 6
 * traefe aber die lange Bande vor der Fussbande, und die Bande ist hier
 * erlaubt, keine Pflicht.
 */
function ruecklaufZoneWeg(nr: number): BallPath {
  const k = ruecklaufZoneKugel(nr)
  return {
    id: `ruecklauf${nr}`,
    ballId: null,
    from: ghostBall(k, pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])),
    role: 'cue',
    segments: [{ to: ruecklaufZoneGerade(nr, RUECKLAUF_ZONE_ENDE) }],
  }
}

function ruecklaufZoneTasche(nr: number): BallPath {
  return {
    id: `tasche${nr}`,
    ballId: `o${nr}`,
    role: 'object',
    segments: [{ to: pocketAimPoint(POCKET_BY_ID[eckTasche(nr)]) }],
  }
}

const RUECKLAUF_ZONE: LayoutSpec = {
  slug: 'ruecklauf-zone',
  level: 'B',
  since: 62,
  name: 'Rücklauf in die Zone',
  description:
    'Sechs Kugeln liegen dicht an der langen Bande vor den beiden Ecktaschen an der ' +
    'Kopfbande: oben auf Diamant 2, unten auf Diamant 1. Der Weiße steht auf Diamant 5 gerade ' +
    'dahinter. Mit Zugball fällt die Kugel, und der Weiße läuft weit zurück in die ' +
    'Positionszone vor der Fußbande.',
  balls: [...[1, 2, 3, 4, 5, 6].map(ruecklaufZoneWeisser), ...[1, 2, 3, 4, 5, 6].map(ruecklaufZoneKugel)],
  paths: [...[1, 2, 3, 4, 5, 6].map(ruecklaufZoneWeg), ...[1, 2, 3, 4, 5, 6].map(ruecklaufZoneTasche)],
  fields: [
    {
      id: 'zone',
      x: RUECKLAUF_ZONE_X,
      y: 0,
      w: TABLE.length - RUECKLAUF_ZONE_X,
      h: TABLE.width,
      label: 'Positionszone',
      labels: [{ text: 'Positionszone', at: { x: 7.25 * DIA, y: 1.5 * DIA } }],
    },
  ],
  countMax: 12,
  skills: ['draw'],
  shotType: 'position',
  difficulty: 5,
  // Der Weisse laeuft nach dem Treffer 60 bis 75 Zoll zurueck.
  speed: 3,
  coachNotes:
    'Ein Durchgang sind die sechs Kugeln, jede mit Zugball in ihre Ecktasche. Der Weiße ' +
    'darf vor jedem Stoß auf der Linie von Diamant 5 verlegt werden. ' +
    'Je Kugel gibt es bis zu zwei Punkte: einen für den Treffer, wenn die Kugel fällt, und ' +
    'einen für die Position, wenn die Mitte des Weißen danach in der Positionszone liegt. ' +
    'Einen Positionspunkt gibt es nur zusammen mit dem Treffer. ' +
    'Die Fußbande darf der Weiße auf dem Weg in die Zone berühren, er muss aber nicht. Eine ' +
    'lange Bande darf er nur bei den beiden äußeren Kugeln, 1 und 4, berühren – sonst gibt es ' +
    'keinen Positionspunkt. ' +
    'Unten ist der Weg zurück fast sechs Diamanten lang: kräftig und deutlich unterhalb der ' +
    'Mitte treffen, ohne Effet zur Seite. ' +
    'Drei Durchgänge á 6 Kugeln; 10 von 12 Punkten je Durchgang sind 100 %.',
}

/**
 * Kleiner Positionsbereich 3 (SFA-Teil 2). Gemessen am grossen Bild der
 * Uebung (5,24 Pixel je Zoll, an den Diamanten der langen Bande geeicht):
 * Kugel 1 bis 5 auf der Laengsmitte, die erste rund 2,6 vor der Kopfbande -
 * eine halbe Kugelbreite Luft, wie der Text sagt -, je zwei Kugelbreiten
 * weiter. Kugel 6 bis 10 in einer Spalte bei 24,75 auf 28,7 / 33,1 / 37,5 /
 * 42,4 / 46,8, ebenfalls zwei Kugelbreiten voneinander. Alle zehn gehen in
 * die Ecke oben links. Der Weisse liegt da, wo ihn das Buch zeichnet
 * (4,3 / 17,9): ein Beispiel, denn die Uebung beginnt mit Ball in Hand.
 * Das Dreieck im Bild zeigt nur, dass der Fusspunkt frei bleibt.
 */
function positionDreiKugel(nr: number): Ball {
  const abstand = 2 * TABLE.ballDiameter
  return nr <= 5
    ? { id: `o${nr}`, kind: 'object', number: nr, x: 2 * R + abstand * (nr - 1), y: TABLE.width / 2 }
    : { id: `o${nr}`, kind: 'object', number: nr, x: 2 * DIA, y: 28.75 + abstand * (nr - 6) }
}

const POSITION_DREI_TASCHE = pocketAimPoint(POCKET_BY_ID.tl)

const KLEINER_POSITIONSBEREICH_3: LayoutSpec = {
  slug: 'kleiner-positionsbereich-3',
  level: 'B',
  since: 63,
  name: 'Kleiner Positionsbereich 3',
  description:
    'Zehn Kugeln vor einer Ecke an der Kopfbande: 1 bis 5 auf der Längsmitte, von der ' +
    'Kopfbande aus je zwei Kugelbreiten auseinander, 6 bis 10 in einer Spalte auf Diamant 2 ' +
    'hinauf zur langen Bande. Alle zehn der Reihe nach in dieselbe Ecktasche. Gestoßen wird ' +
    'von dort, wo der Weiße liegen bleibt; nur der erste Stoß kommt aus der Hand.',
  balls: [{ id: 'w', kind: 'cue', x: 4.3, y: 17.9 }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(positionDreiKugel)],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(positionDreiKugel(1), POSITION_DREI_TASCHE) }],
    },
    ...[1, 2].map((nr) => ({
      id: `tasche${nr}`,
      ballId: `o${nr}`,
      role: 'object' as const,
      segments: [{ to: POSITION_DREI_TASCHE }],
    })),
  ],
  fields: [],
  countMax: 10,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Das Buch nennt fuer den kleinen Positionsbereich im Schnitt etwa Speed 2.
  speed: 2,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 10, alle in ' +
    'die Ecktasche oben links. ' +
    'Der Weiße darf jede Bande berühren, aber keine andere Kugel als die, die gerade gespielt ' +
    'wird. Fällt eine Kugel, nachdem der Weiße eine andere berührt hat, zählt sie nicht. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens zehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder von vorn mit allen zehn Kugeln. ' +
    'Kennzeichen des kleinen Positionsbereichs: kurze Wege des Weißen, wenig Tempo, hohe ' +
    'Genauigkeit – bei Platzmangel auch kürzere Stöße. ' +
    'Schwerer wird es mit ein paar Störkugeln, die das Umsteigen des Weißen behindern. ' +
    'Drei Durchgänge á 10 Kugeln; 6 von 10 Punkten je Durchgang sind 100 %.',
}

/**
 * Kleiner Positionsbereich 4 (SFA-Teil 2). Gemessen am grossen Bild der
 * Uebung (5,24 Pixel je Zoll laengs, 5,08 quer, an den Diamanten geeicht):
 * zwei Spalten genau auf Diamant 3 (37,5), oben 1 bis 5 auf 47,6 / 44,3 /
 * 41,1 / 37,7 / 34,4, unten 6 bis 10 auf 2,6 / 5,9 / 9,2 / 12,6 / 15,9. Die
 * Kugel an der Bande hat eine halbe Kugelbreite Luft, die anderen je eine
 * halbe Kugelbreite zueinander - so sagt es auch der Text. 1 bis 5 gehen in
 * die Ecke oben rechts, 6 bis 10 in die unten rechts. Der Weisse liegt da,
 * wo ihn das Buch oben zeichnet (28,2 / 46,2): ein Beispiel, die Uebung
 * beginnt mit Ball in Hand.
 */
function positionVierKugel(nr: number): Ball {
  // Mitte der Kugel an der Bande: Radius plus eine halbe Kugelbreite Luft.
  const abstand = 2 * R + 1.5 * TABLE.ballDiameter * ((nr - 1) % 5)
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: 3 * DIA,
    y: nr <= 5 ? TABLE.width - abstand : abstand,
  }
}

function positionVierTasche(nr: number): { x: number; y: number } {
  return pocketAimPoint(POCKET_BY_ID[nr <= 5 ? 'tr' : 'br'])
}

const KLEINER_POSITIONSBEREICH_4: LayoutSpec = {
  slug: 'kleiner-positionsbereich-4',
  level: 'B',
  since: 64,
  name: 'Kleiner Positionsbereich 4',
  description:
    'Zehn Kugeln in zwei Spalten auf Diamant 3, je fünf an einer langen Bande, eine halbe ' +
    'Kugelbreite voneinander. Kugel 1 bis 5 gehen in die ferne Ecke auf ihrer Seite, 6 bis 10 ' +
    'in die ferne Ecke auf der anderen. Gestoßen wird von dort, wo der Weiße liegen bleibt; ' +
    'nur der erste Stoß jeder Spalte kommt aus der Hand.',
  balls: [{ id: 'w', kind: 'cue', x: 28.25, y: 46.25 }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(positionVierKugel)],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(positionVierKugel(1), positionVierTasche(1)) }],
    },
    { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: positionVierTasche(1) }] },
  ],
  fields: [],
  countMax: 10,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Das Buch nennt fuer den kleinen Positionsbereich im Schnitt etwa Speed 2.
  speed: 2,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Kugel 1 bis 5 gehen nur in die ferne Ecke auf ihrer ' +
    'Seite, 6 bis 10 nur in die ferne Ecke auf der anderen Seite. ' +
    'Die Reihenfolge ist 1 bis 10; im zweiten Durchgang umgekehrt nach Gruppen: erst 6 bis 10, ' +
    'dann 1 bis 5. Sind die ersten fünf gefallen, geht es im selben Durchgang mit Ball in Hand ' +
    'auf die erste Kugel der anderen Spalte weiter. ' +
    'Der Weiße darf jede Bande berühren, aber keine andere Kugel als die, die gerade gespielt ' +
    'wird. Fällt eine Kugel, nachdem der Weiße eine andere berührt hat, zählt sie nicht. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens zehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder von vorn mit allen zehn Kugeln. ' +
    'Entscheidend sind hier zugespitzte Winkel mit Seiteneffet und die Toleranz der Taschen, ' +
    'wenn der Weiße einmal knapp aus der Position gerät. ' +
    'Drei Durchgänge á 10 Kugeln; 6 von 10 Punkten je Durchgang sind 100 %.',
}

/**
 * Grosser Positionsbereich 3 (SFA-Teil 2). Gemessen am grossen Bild der
 * Uebung (5,24 Pixel je Zoll laengs, 5,06 quer, an den Diamanten geeicht):
 * Kugel 1, 3, 5, 7 und 9 auf Diamant 6 (Fusspunkt) bei 25,0 / 30,8 / 36,5 /
 * 42,3 / 47,7, Kugel 2, 4, 6, 8 und 10 auf Diamant 2 (Kopfpunkt) bei 25,1 /
 * 19,4 / 13,8 / 8,1 / 2,4. Gleichmaessig von der Laengsmitte bis eine halbe
 * Kugelbreite vor die lange Bande, wie der Text sagt. Die ungeraden gehen in
 * die Ecke oben rechts, die geraden in die unten links. Der Weisse liegt da,
 * wo ihn das Buch zeichnet (71,6 / 17,2): ein Beispiel, denn die Uebung
 * beginnt mit Ball in Hand. Sein Weg endet wie die Pfeilspitze bei etwa
 * 45,0 / 31,1. Das Dreieck im Bild zeigt nur, wo es nicht liegt.
 */
function grossDreiKugel(nr: number): Ball {
  const oben = nr % 2 === 1
  // Mitte der Kugel an der Bande: Radius plus eine halbe Kugelbreite Luft.
  const weit = ((TABLE.width / 2 - 2 * R) / 4) * Math.floor((nr - 1) / 2)
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: oben ? TABLE.footSpot.x : TABLE.headSpot.x,
    y: oben ? TABLE.width / 2 + weit : TABLE.width / 2 - weit,
  }
}

function grossDreiTasche(nr: number): { x: number; y: number } {
  return pocketAimPoint(POCKET_BY_ID[nr % 2 === 1 ? 'tr' : 'bl'])
}

const GROSSER_POSITIONSBEREICH_3: LayoutSpec = {
  slug: 'grosser-positionsbereich-3',
  level: 'B',
  since: 65,
  name: 'Großer Positionsbereich 3',
  description:
    'Zehn Kugeln in zwei Spalten: 1, 3, 5, 7 und 9 auf dem Fußpunkt und darüber bis kurz vor ' +
    'die lange Bande, 2, 4, 6, 8 und 10 auf dem Kopfpunkt und darunter. Alle zehn der Reihe ' +
    'nach direkt versenken – die ungeraden in die Ecke oben rechts, die geraden in die Ecke ' +
    'unten links. Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der erste Stoß ' +
    'kommt aus der Hand.',
  balls: [{ id: 'w', kind: 'cue', x: 71.6, y: 17.2 }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(grossDreiKugel)],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(grossDreiKugel(1), grossDreiTasche(1)) }, { to: { x: 45, y: 31.1 } }],
    },
    ...[1, 2].map((nr) => ({
      id: `tasche${nr}`,
      ballId: `o${nr}`,
      role: 'object' as const,
      segments: [{ to: grossDreiTasche(nr) }],
    })),
  ],
  fields: [],
  countMax: 10,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Das Buch nennt fuer den grossen Positionsbereich im Schnitt etwa Speed 3.
  speed: 3,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 10, und ' +
    'nur in die bezeichneten Ecken: 1, 3, 5, 7 und 9 oben rechts, 2, 4, 6, 8 und 10 unten ' +
    'links. ' +
    'Der Weiße darf keine andere Kugel berühren und nicht in eine Tasche fallen; eine Kugel, ' +
    'die dabei fällt, zählt nicht. Danach – und ebenso nach einer verfehlten Kugel – beginnt ' +
    'der nächste Durchgang mit allen zehn Kugeln von vorn. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens zehn je Durchgang. ' +
    'Kennzeichen des großen Positionsbereichs: lange Wege des Weißen über einen halben bis ' +
    'zwei Tische, mehr Tempo, längere Stöße und dadurch weniger Genauigkeit. Es hilft, ein ' +
    'Gefühl für das Tempo zu entwickeln, die Tangente nach dem Treffer zu kennen und die ' +
    'natürlichen Laufwege einzuschätzen. Eigene Lösungen sind ausdrücklich erwünscht. ' +
    'Drei Durchgänge á 10 Kugeln; 5,5 von 10 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Grosser Positionsbereich 4 (SFA-Teil 2). Gemessen am grossen Bild der
 * Uebung (5,24 Pixel je Zoll laengs, an den Diamanten geeicht): alle zehn
 * Kugeln auf der Laengsmitte, 1, 3, 5, 7 und 9 bei 75,0 / 80,6 / 86,1 /
 * 91,6 / 97,7, Kugel 2 bei 24,8, 4 bei 19,2 und 10 bei 2,5 - 6 und 8
 * verdeckt im Bild das Dreieck. Dieselben Abstaende wie bei Teil 3, nur
 * laengs: bis eine halbe Kugelbreite vor die kurze Bande. Die ungeraden
 * duerfen in beide Ecken rechts, die geraden in beide Ecken links; das Buch
 * zeichnet Kugel 1 in beide rechten und Kugel 2 in beide linken. Der Weisse
 * liegt da, wo ihn das Buch zeichnet (71,7 / 17,4): ein Beispiel, denn die
 * Uebung beginnt mit Ball in Hand. Sein Weg endet wie die Pfeilspitze bei
 * etwa 44,9 / 31,3.
 */
function grossVierKugel(nr: number): Ball {
  const rechts = nr % 2 === 1
  // Mitte der Kugel an der Bande: Radius plus eine halbe Kugelbreite Luft.
  const weit = ((TABLE.length / 4 - 2 * R) / 4) * Math.floor((nr - 1) / 2)
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: rechts ? TABLE.footSpot.x + weit : TABLE.headSpot.x - weit,
    y: TABLE.width / 2,
  }
}

const GROSS_VIER_WEGE: [number, PocketId][] = [
  [1, 'tr'],
  [1, 'br'],
  [2, 'bl'],
  [2, 'tl'],
]

const GROSSER_POSITIONSBEREICH_4: LayoutSpec = {
  slug: 'grosser-positionsbereich-4',
  level: 'B',
  since: 66,
  name: 'Großer Positionsbereich 4',
  description:
    'Zehn Kugeln auf der Längsmitte: 1, 3, 5, 7 und 9 vom Fußpunkt bis kurz vor die ' +
    'Fußbande, 2, 4, 6, 8 und 10 vom Kopfpunkt bis kurz vor die Kopfbande. Alle zehn der ' +
    'Reihe nach direkt versenken – die ungeraden in eine Ecke rechts, die geraden in eine ' +
    'Ecke links. Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der erste Stoß ' +
    'kommt aus der Hand.',
  balls: [{ id: 'w', kind: 'cue', x: 71.7, y: 17.4 }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(grossVierKugel)],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [
        { to: ghostBall(grossVierKugel(1), pocketAimPoint(POCKET_BY_ID.tr)) },
        { to: { x: 44.9, y: 31.3 } },
      ],
    },
    ...GROSS_VIER_WEGE.map(([nr, tasche]) => ({
      id: `tasche${nr}-${tasche}`,
      ballId: `o${nr}`,
      role: 'object' as const,
      segments: [{ to: pocketAimPoint(POCKET_BY_ID[tasche]) }],
    })),
  ],
  fields: [],
  countMax: 10,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Das Buch nennt fuer den grossen Positionsbereich im Schnitt etwa Speed 3.
  speed: 3,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 10: 1, 3, ' +
    '5, 7 und 9 nur in eine der beiden Ecken rechts, 2, 4, 6, 8 und 10 nur in eine der beiden ' +
    'Ecken links. ' +
    'Der Weiße darf keine andere Kugel berühren und nicht in eine Tasche fallen; eine Kugel, ' +
    'die dabei fällt, zählt nicht. Danach – und ebenso nach einer verfehlten Kugel – beginnt ' +
    'der nächste Durchgang mit allen zehn Kugeln von vorn. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens zehn je Durchgang. ' +
    'Kennzeichen des großen Positionsbereichs: lange Wege des Weißen über einen halben bis ' +
    'zwei Tische, mehr Tempo, längere Stöße und dadurch weniger Genauigkeit. Es hilft, ein ' +
    'Gefühl für das Tempo zu entwickeln, die Tangente nach dem Treffer zu kennen und die ' +
    'natürlichen Laufwege einzuschätzen. Auch hier sind eigene Lösungen ausdrücklich erwünscht. ' +
    'Drei Durchgänge á 10 Kugeln; 5,5 von 10 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Baelle Press Bande 3 (SFA-Teil 2). Gemessen am grossen Bild der Uebung
 * (5,24 Pixel je Zoll laengs, 5,05 quer, an den Diamanten geeicht): alle
 * sechs Kugeln fest an der oberen langen Bande (48,8), genau auf den
 * Diamanten - 1, 2, 3 auf 7, 6, 5 (87,4 / 74,9 / 62,4), 4, 5, 6 auf 1, 2, 3
 * (12,5 / 25,0 / 37,5). 1 bis 3 gehen in die Ecke oben rechts, 4 bis 6 in
 * die oben links. Der Weisse steht fest auf dem Mittelpunkt (50,0 / 25,0).
 *
 * Das Buch zeichnet nach Kugel 1 zwei Positionswege des Weissen: A ueber
 * die Fussbande (98,8 / 26,9) und die untere lange Bande (86,9 / 1,2) bis
 * 55,1 / 38,3, B nur ueber die untere lange Bande (66,1 / 0,9) bis 52,8 /
 * 37,1. Beide beginnen hier am Treffpunkt vor Kugel 1; die Zeichnung setzt
 * A ein Stueck weiter rechts an.
 */
function pressDreiKugel(nr: number): Ball {
  const diamant = [7, 6, 5, 1, 2, 3][nr - 1]!
  return { id: `o${nr}`, kind: 'object', number: nr, x: diamant * DIA, y: TABLE.width - R }
}

function pressDreiTasche(nr: number): PocketId {
  return nr <= 3 ? 'tr' : 'tl'
}

/** Treffpunkt des Weissen an Kugel 1: an der Bande entlang, Kugel und Bande zugleich. */
const PRESS_DREI_TREFFPUNKT: Point = { x: 7 * DIA - TABLE.ballDiameter, y: TABLE.width - R }

const PRESS_BANDE_3: LayoutSpec = {
  slug: 'press-bande-3',
  level: 'B',
  since: 67,
  name: 'Bälle Press Bande 3',
  description:
    'Sechs Kugeln liegen fest an einer langen Bande, genau auf den Diamanten: 1, 2 und 3 auf ' +
    'Diamant 7, 6 und 5, 4, 5 und 6 auf Diamant 1, 2 und 3. Der Weiße startet auf dem ' +
    'Mittelpunkt. Alle sechs der Reihe nach direkt versenken – 1 bis 3 in die Ecke rechts, 4 ' +
    'bis 6 in die Ecke links an derselben Bande.',
  balls: [{ id: 'w', kind: 'cue', x: TABLE.length / 2, y: TABLE.width / 2 }, ...[1, 2, 3, 4, 5, 6].map(pressDreiKugel)],
  paths: [
    { id: 'weiss', ballId: 'w', role: 'cue', segments: [{ to: PRESS_DREI_TREFFPUNKT }] },
    {
      id: 'weg-a',
      ballId: null,
      from: PRESS_DREI_TREFFPUNKT,
      role: 'cue',
      segments: [{ to: { x: TABLE.length - R, y: 26.9 } }, { to: { x: 86.9, y: R } }, { to: { x: 55.1, y: 38.3 } }],
    },
    {
      id: 'weg-b',
      ballId: null,
      from: PRESS_DREI_TREFFPUNKT,
      role: 'cue',
      segments: [{ to: { x: 66.1, y: R } }, { to: { x: 52.8, y: 37.1 } }],
    },
    // Jede Kugel laeuft an ihrer Bande entlang in die Ecke.
    ...[1, 2, 3, 4, 5, 6].map((nr) => ({
      id: `tasche${nr}`,
      ballId: `o${nr}`,
      role: 'object' as const,
      segments: [{ to: { x: pocketAimPoint(POCKET_BY_ID[pressDreiTasche(nr)]).x, y: TABLE.width - R } }],
    })),
  ],
  fields: [],
  countMax: 6,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Kein Tempo vorgegeben. Weg A fuehrt ueber drei Banden quer ueber den Tisch.
  speed: 3,
  coachNotes:
    'Kein Ball in Hand: der Weiße startet auf dem Mittelpunkt, danach wird jeder Stoß von dort ' +
    'gespielt, wo er liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 6, direkt – keine ' +
    'Kombinationen, keine Banker: 1 bis 3 nur in die Ecke rechts, 4 bis 6 nur in die Ecke links ' +
    'an derselben Bande. ' +
    'Der Weiße darf keine andere Kugel berühren als die, die gerade gespielt wird; eine Kugel, ' +
    'die dabei fällt, zählt nicht. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens sechs je Durchgang. ' +
    'Worum es geht: Eine Kugel fest an der Bande fällt nur, wenn der Weiße Kugel und Bande ' +
    'etwa zugleich trifft – genau zugleich geht nicht. Was zuerst getroffen wird, verändert ' +
    'den Lauf des Weißen deutlich, mit Effet, Nachläufer, Rückläufer oder Stoppball noch mehr. ' +
    'Das Bild zeigt nach Kugel 1 zwei Wege: A über drei Banden, B über zwei. Welcher besser ' +
    'liegt, entscheidet jeder selbst – im Training sollten beide probiert werden. ' +
    'Drei Durchgänge á 6 Kugeln; 3,33 von 6 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Baelle Press Bande 4 (SFA-Teil 2, im Buch "7.a"). Gemessen am grossen
 * Bild der Uebung (5,24 Pixel je Zoll laengs, 5,04 quer, an den Diamanten
 * geeicht): vier Gassenkugeln auf der Mittellinie zwischen den Mitteltaschen
 * bei 43,8 / 31,1 / 18,4 / 5,8 - laut Text je zwischen den Diamantlinien,
 * also 43,75 / 31,25 / 18,75 / 6,25. Die Objektkugel liegt press mitten an
 * der Fussbande (das Buch nennt sie dort Kopfbande) und laeuft an ihr
 * entlang in die Ecke oben rechts. Der Weisse steht laut Text auf Diamant 1
 * der langen Bande und einem halben Diamanten der kurzen (gemessen 87,4 /
 * 6,6). Die Pfeile durch die Gassen enden bei 47,2; durch Gasse 1 und 5
 * zeichnet das Buch den Weissen ueber die lange Bande bei etwa 53,5.
 */
const PRESS_VIER_GASSEN_Y = [3.5, 2.5, 1.5, 0.5].map((d) => d * DIA)

/** Ziel des Weissen in Gasse 1 bis 5: die Mitte der Gasse, kurz hinter ihrer Linie. */
const PRESS_VIER_ZIELE: readonly Point[] = [
  { x: 47.25, y: (PRESS_VIER_GASSEN_Y[0]! + TABLE.width) / 2 },
  ...[3, 2, 1].map((d) => ({ x: 47.25, y: d * DIA })),
  { x: 47.25, y: PRESS_VIER_GASSEN_Y[3]! / 2 },
]

/** Treffpunkt an der Objektkugel: an der Bande entlang, Kugel und Bande zugleich. */
const PRESS_VIER_TREFFPUNKT: Point = { x: TABLE.length - R, y: TABLE.width / 2 - TABLE.ballDiameter }

function pressVierWeg(gasse: number): BallPath {
  const ziel = PRESS_VIER_ZIELE[gasse - 1]!
  // Gasse 1 und 5 duerfen ueber die lange Bande angespielt werden.
  const bande = gasse === 1 ? TABLE.width - R : gasse === 5 ? R : null
  return {
    id: `gasse${gasse}`,
    ballId: null,
    from: PRESS_VIER_TREFFPUNKT,
    role: 'cue',
    segments: bande === null ? [{ to: ziel }] : [{ to: { x: 53.5, y: bande } }, { to: ziel }],
  }
}

const PRESS_BANDE_4: LayoutSpec = {
  slug: 'press-bande-4',
  level: 'B',
  since: 68,
  name: 'Bälle Press Bande 4',
  description:
    'Eine Kugel liegt fest mitten an der kurzen Bande, der Weiße einen Diamanten davor und ' +
    'einen halben Diamanten vor der langen Bande. Auf der Linie zwischen den Mitteltaschen ' +
    'bilden vier Kugeln fünf Gassen. Mit jedem Stoß die Kugel in die nahe Ecke versenken und ' +
    'den Weißen dabei durch die nächste Gasse schicken, von Gasse 1 bis 5.',
  balls: [
    { id: 'w', kind: 'cue', x: TABLE.length - DIA, y: DIA / 2 },
    { id: 'o1', kind: 'object', number: 1, x: TABLE.length - R, y: TABLE.width / 2 },
    ...PRESS_VIER_GASSEN_Y.map((y, i) => ({
      id: `g${i + 1}`,
      kind: 'obstacle' as const,
      number: i + 2,
      x: TABLE.length / 2,
      y,
    })),
  ],
  paths: [
    { id: 'weiss', ballId: 'w', role: 'cue', segments: [{ to: PRESS_VIER_TREFFPUNKT }] },
    { id: 'tasche', ballId: 'o1', role: 'object', segments: [{ to: { x: TABLE.length - R, y: pocketAimPoint(POCKET_BY_ID.tr).y } }] },
    ...[1, 2, 3, 4, 5].map(pressVierWeg),
  ],
  fields: [],
  countMax: 5,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Kein Tempo vorgegeben. Der Weisse laeuft rund einen halben Tisch weit.
  speed: 2.5,
  coachNotes:
    'Ein Stoß je Gasse, der Reihe nach von Gasse 1 (an der oberen langen Bande) bis Gasse 5. ' +
    'Jedes Mal muss die Kugel an der Bande entlang in die Ecke oben rechts fallen und der ' +
    'Weiße mit demselben Stoß durch die Gasse laufen, ohne eine der Gassenkugeln zu berühren. ' +
    'Durch die drei mittleren Gassen muss er direkt laufen, durch Gasse 1 und 5 darf er auch ' +
    'über die lange Bande. ' +
    'Gelingt beides, zählt ein Punkt, höchstens fünf je Durchgang. Danach werden Kugel und ' +
    'Weißer wieder aufgesetzt, ob es gelungen ist oder nicht. ' +
    'Worum es geht: Eine Kugel fest an der Bande fällt nur, wenn der Weiße Kugel und Bande ' +
    'etwa zugleich trifft – genau zugleich geht nicht. Ob er zuerst die Bande oder zuerst die ' +
    'Kugel trifft, verändert seinen Lauf deutlich, mit Effet, Nachläufer, Rückläufer oder ' +
    'Stoppball noch mehr. Hier lernt man, genau das zu unterscheiden. ' +
    'Drei Durchgänge á 5 Stöße. Gewertet wird zusammen mit „Bälle Press Bande 3“: 3,33 Punkte ' +
    'im Schnitt aller sechs Durchgänge sind 100\u00a0%.',
}

/**
 * Endlos-Uebung (SFA-Teil 2). Gemessen am grossen Bild der Uebung (5,24
 * Pixel je Zoll laengs, an den Diamanten geeicht): alle fuenf Kugeln auf
 * der Laengsmitte, 5 bei 3,5, 7 bei 24,9, 9 bei 50,1, 8 bei 75,2 und 6 bei
 * 96,6. Laut Text liegen 5 und 6 eine Kugelbreite vor der kurzen Bande -
 * die Zeichnung zeigt die Luecke als leeren Kreis -, 7 und 8 auf den beiden
 * Punkten, 9 auf dem Mittelpunkt. Wie bei der Endlos-Positionsuebung von
 * Teil 1 gelten die Seiten der Zeichnung: 7 links, 8 rechts. Der Weisse
 * liegt da, wo ihn das Buch zeichnet (9,8 / 17,3): ein Beispiel, denn die
 * Uebung beginnt mit Ball in Hand. Keine Wege - die Taschen sagt der
 * Spieler an, das Buch zeichnet keine.
 */
const ENDLOS_UEBUNG: LayoutSpec = {
  slug: 'endlos-uebung',
  level: 'B',
  since: 69,
  name: 'Endlos-Übung',
  description:
    'Fünf Kugeln auf der Längsmitte: 5 und 6 je eine Kugelbreite vor den kurzen Banden, 7 und ' +
    '8 auf den beiden Punkten, 9 auf dem Mittelpunkt. Der Reihe nach – 5, 6, 7, 8, 9 – in die ' +
    'angesagte Tasche versenken. Nach der 9 werden alle fünf wieder aufgesetzt, und es geht ' +
    'von dort weiter, wo der Weiße liegen blieb. Bis zu 15 Kugeln je Durchgang.',
  balls: [
    { id: 'w', kind: 'cue', x: 9.8, y: 17.3 },
    { id: 'o5', kind: 'object', number: 5, x: 3 * R, y: TABLE.width / 2 },
    { id: 'o6', kind: 'object', number: 6, x: TABLE.length - 3 * R, y: TABLE.width / 2 },
    { id: 'o7', kind: 'object', number: 7, x: TABLE.headSpot.x, y: TABLE.width / 2 },
    { id: 'o8', kind: 'object', number: 8, x: TABLE.footSpot.x, y: TABLE.width / 2 },
    { id: 'o9', kind: 'object', number: 9, x: TABLE.length / 2, y: TABLE.width / 2 },
  ],
  paths: [],
  fields: [],
  countMax: 15,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Kein Tempo vorgegeben. Das Buch rechnet die Uebung zum grossen
  // Positionsbereich; der Weisse muss jede Runde an beide Tischenden.
  speed: 3,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, danach wird jeder Stoß von dort gespielt, wo ' +
    'der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 5, 6, 7, 8, 9, jede in eine ' +
    'angesagte Tasche – alle Taschen sind erlaubt, Banker nicht. Nach der 9 werden alle fünf ' +
    'wieder auf ihre Plätze gesetzt, und es geht weiter: mit der 5, von dort, wo der Weiße ' +
    'nach der 9 liegt. ' +
    'Der Weiße darf keine andere Kugel berühren als die, die gerade gespielt wird, und nicht ' +
    'in eine Tasche fallen. Dann zählt eine dabei versenkte Kugel nicht, und der Durchgang ist ' +
    'zu Ende – ebenso nach einer verfehlten Kugel. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt. Im Test endet ein Durchgang nach 15 ' +
    'Kugeln, das sind drei volle Runden. ' +
    'Worum es geht: das Spiel im großen Positionsbereich, aber ohne Ende. Ein Fehler kostet ' +
    'nicht nur die Kugeln, die noch liegen, sondern alle, die danach noch hätten kommen ' +
    'können – und die letzte Kugel vor einer neuen Runde ist damit mehr wert als sich selbst. ' +
    'Drei Durchgänge; 7 von 15 Punkten je Durchgang sind 100\u00a0%.',
}

// ------------------------------------------ Standardpositionsbaelle (SFA-Teil 2)

/**
 * Die fuenf Standardpositionsbaelle von SFA-Teil 2: wie die Standardbaelle
 * je drei Stoesse, aber ein Punkt zaehlt nur, wenn die Kugel faellt und der
 * Weisse die verlangte Position erreicht. Gemessen an den fuenf kleinen
 * Tischen der Uebung (2,45 Pixel je Zoll, an den Diamanten geeicht); bei der
 * Groesse liegen die Messungen auf etwa einen halben Zoll genau. Wo der Text
 * eine Lage nennt, gilt der Text.
 */
const STANDARDPOSITION_NOTIZ =
  'Standardpositionsbälle sind keine leichten Bälle, sondern solche, die im Spiel oft ' +
  'vorkommen. Kugel und Weißer werden wie gezeichnet aufgesetzt, drei Stöße. Ein Stoß zählt ' +
  'nur, wenn die Kugel fällt und der Weiße die verlangte Position erreicht – beides muss ' +
  'gelingen, sonst ist es ein Fehlstoß. Höchstens drei Punkte; der Weiße darf in keine ' +
  'Tasche fallen. ' +
  // Bis 0.104.0 stand hier "2 von 3 Punkten sind 100 %" - das gilt nur in
  // SFA-Teil 2. Teil 3 verlangt mit denselben fuenf Aufbauten alle drei.
  'Die fünf Standardpositionsbälle sind in den SFA-Teilen zusammen eine Übung: gewertet wird ' +
  'das Mittel aus allen fünf. Den Zielwert setzt der SFA-Teil. ' +
  'Zum Trainieren: immer wieder dieselben Lagen spielen, bis sich ein gleichmäßiger ' +
  'Bewegungsablauf einstellt, und auf das Ziel hinarbeiten, alle fünf gleich beim ersten ' +
  'Versuch zu treffen. ' +
  'Nach den drei Stößen eintragen, wie viele gelungen sind.'

/** Weg des Weissen vom Treffpunkt an `kugel` (Richtung `tasche`) ueber die Punkte `weg`. */
function positionsWeg(id: string, kugel: Ball, tasche: PocketId, weg: Point[]): BallPath {
  return {
    id,
    ballId: null,
    from: ghostBall(kugel, pocketAimPoint(POCKET_BY_ID[tasche])),
    role: 'cue',
    segments: weg.map((to) => ({ to })),
  }
}

/**
 * Ball 1: Weisser auf "1-1" (87,5 / 37,5, gemessen 87,5 / 37,8), Kugel auf
 * Diamant 6 eine Kugelbreite vor der langen Bande (gemessen 75,0 / 46,9).
 * Der Weisse laeuft ueber die obere Bande (76,7) und die untere (41,7) bis
 * 31,7 / 17,2 in die Zone von Diamant 1 bis 3 in beiden Richtungen.
 * Gespiegelt auf der unteren Seite.
 */
const SPB_1 = [
  standardWeiss(1, TABLE.length - DIA, 3 * DIA),
  standardWeiss(2, TABLE.length - DIA, DIA),
  standardKugel(1, 6 * DIA, TABLE.width - 3 * R),
  standardKugel(2, 6 * DIA, 3 * R),
]

/**
 * Ball 2: Weisser auf dem Mittelpunkt, Kugel 1 auf 37,7 / 25,2 (Diamant 3),
 * Kugel 2 press mitten an der rechten kurzen Bande (98,9). Der Weisse
 * laeuft ueber vier Banden - oben 16,6, links 33,2, unten 34,9, oben 85,9 -
 * bis 92,5 / 42,3. Das Buch zeichnet die Zonen als Dreiecke in den rechten
 * Ecken, von der langen Bande bei 78 schraeg bis zur Mitte der kurzen; hier
 * stehen die groessten Rechtecke, die hineinpassen.
 */
const SPB_2 = [
  standardWeiss(undefined, TABLE.length / 2, TABLE.width / 2),
  standardKugel(1, 3 * DIA, TABLE.width / 2),
  standardKugel(2, TABLE.length - R, TABLE.width / 2),
]

/**
 * Ball 3: Kugel auf dem Kopfpunkt (gemessen 24,9 / 25), die Weissen hinter
 * der Kopflinie frei verlegbar, gezeichnet bei 76,2 / 43,3 und 76,2 / 6,2 -
 * hier direkt hinter der Linie auf 3,5 und 0,5 Diamanten. Nach dem Treffer
 * laeuft der Weisse an die lange Bande (16,8 oben, 15,8 unten) und bleibt
 * vor der kurzen Bande liegen (15,3 / 39,8 und 13,9 / 17,4).
 */
const SPB_3 = [
  standardWeiss(1, TABLE.footSpot.x + R, 3.5 * DIA),
  standardWeiss(2, TABLE.footSpot.x + R, 0.5 * DIA),
  standardKugel(1, TABLE.headSpot.x, TABLE.headSpot.y),
]

/**
 * Ball 4: Kugel vor der Mitteltasche (gemessen 49,6 / 46,4 - eine
 * Kugelbreite vor der Bande), der Weisse auf der Linie von der Ecke durch
 * die Kugel, eine Kugelbreite vor der kurzen Bande (gemessen 96,3 / 44,2).
 * Zone ein Diamant im Quadrat hinter der Kugel (gemessen 50,1 bis 62,3 auf
 * 37,4 bis 49,7): ein gestochener Ball. Gespiegelt auf der unteren Seite.
 */
function spb4Weiss(mark: number, kugel: Point, tasche: PocketId): Ball {
  const ziel = pocketAimPoint(POCKET_BY_ID[tasche])
  const x = TABLE.length - 3 * R
  return standardWeiss(mark, x, ziel.y + ((kugel.y - ziel.y) * (x - ziel.x)) / (kugel.x - ziel.x))
}
const SPB_4_KUGELN = [
  standardKugel(1, TABLE.length / 2, TABLE.width - 3 * R),
  standardKugel(2, TABLE.length / 2, 3 * R),
]
const SPB_4 = [spb4Weiss(1, SPB_4_KUGELN[0]!, 'tl'), spb4Weiss(2, SPB_4_KUGELN[1]!, 'bl'), ...SPB_4_KUGELN]

/**
 * Ball 5: Kugeln zwischen den Mitteltaschen auf Diamant 3 und 1 (gemessen
 * 50,2 / 37,5 und 50,2 / 12,3), die Weissen hinter der Kopflinie frei
 * verlegbar, gezeichnet bei 76,4 / 36,2 und 76,4 / 13,6. Der Weisse laeuft
 * an die linke kurze Bande (31,9 und 20,4) und zurueck bis 70,6 / 30,3 und
 * 69,6 / 22,1 in die Zone ab Diamant 5 (gemessen 62,9 bis 100 auf 12,3 bis
 * 37,5).
 */
const SPB_5 = [
  standardWeiss(1, 76.25, 36.25),
  standardWeiss(2, 76.25, 13.75),
  standardKugel(1, TABLE.length / 2, 3 * DIA),
  standardKugel(2, TABLE.length / 2, DIA),
]

const STANDARDPOSITIONSBAELLE: LayoutSpec[] = [
  {
    slug: 'standardpositionsball-1',
    level: 'B',
    since: 70,
    name: 'Standardpositionsball 1',
    description:
      'Die Kugel liegt auf Diamant 6, eine Kugelbreite vor der langen Bande, der Weiße einen ' +
      'Diamanten von der kurzen und einen von der langen Bande. Die Kugel geht an der Bande ' +
      'entlang in die ferne Ecke, der Weiße über zwei Banden quer über den Tisch in die ' +
      'Positionszone. Dreimal, abwechselnd von beiden Seiten.',
    balls: SPB_1,
    paths: [
      ...standardWege(SPB_1, [
        { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
        { weiss: 'w2', kugel: 'o2', tasche: 'bl' },
      ]),
      positionsWeg('position1', SPB_1[2]!, 'tl', [
        { x: 76.7, y: OBEN },
        { x: 41.7, y: UNTEN },
        { x: 31.7, y: 17.2 },
      ]),
      positionsWeg('position2', SPB_1[3]!, 'bl', [
        { x: 76.7, y: UNTEN },
        { x: 41.7, y: OBEN },
        { x: 31.7, y: 32.8 },
      ]),
    ],
    fields: [{ id: 'zone', label: 'Positionszone', x: DIA, y: DIA, w: 2 * DIA, h: 2 * DIA }],
    countMax: 3,
    skills: ['cut', 'position'],
    shotType: 'position',
    difficulty: 5,
    speed: 3,
    coachNotes:
      'Bedingung: Der Weiße muss nach der ersten Bande direkt die Längsmitte kreuzen und in ' +
      'der Positionszone liegen bleiben. ' +
      STANDARDPOSITION_NOTIZ,
  },
  {
    slug: 'standardpositionsball-2',
    level: 'B',
    since: 70,
    name: 'Standardpositionsball 2',
    description:
      'Der Weiße liegt auf dem Mittelpunkt, Kugel 1 einen Diamanten links davon, Kugel 2 fest ' +
      'mitten an der rechten kurzen Bande. Kugel 1 in eine Ecke links, der Weiße über drei oder ' +
      'mehr Banden in eine Zone an den Ecken rechts; dann Kugel 2 in eine Ecke an ihrer Bande.',
    balls: SPB_2,
    paths: [
      ...standardWege(SPB_2, [{ weiss: 'w', kugel: 'o1', tasche: 'bl' }]),
      positionsWeg('position', SPB_2[1]!, 'bl', [
        { x: 16.6, y: OBEN },
        { x: R, y: 33.15 },
        { x: 34.9, y: UNTEN },
        { x: 85.9, y: OBEN },
        { x: 92.5, y: 42.3 },
      ]),
      {
        id: 'tasche-kugel2',
        ballId: 'o2',
        role: 'object',
        segments: [{ to: { x: TABLE.length - R, y: pocketAimPoint(POCKET_BY_ID.tr).y } }],
      },
    ],
    // Im Buch Dreiecke von der langen Bande bei 78 bis zur Mitte der kurzen;
    // hier die groessten Rechtecke, die hineinpassen.
    fields: [
      { id: 'zone-oben', label: 'Zone', x: 89, y: 3 * DIA, w: TABLE.length - 89, h: DIA },
      { id: 'zone-unten', label: 'Zone', x: 89, y: 0, w: TABLE.length - 89, h: DIA },
    ],
    countMax: 3,
    skills: ['cut', 'position'],
    shotType: 'position',
    difficulty: 6,
    speed: 3.5,
    coachNotes:
      'Bedingung: Kugel 1 fällt in eine der Ecken links, der Weiße läuft über drei ' +
      'oder mehr Banden und bleibt in einer der Zonen an den Ecken rechts liegen. Erst dann ' +
      'wird Kugel 2 gespielt, und auch sie muss in eine Ecke an ihrer Bande fallen – nur ' +
      'beides zusammen ist ein Punkt. Im Buch sind die Zonen Dreiecke, die von der langen ' +
      'Bande bei Diamant 6¼ schräg bis zur Mitte der kurzen Bande reichen; die Rechtecke hier ' +
      'sind der Kern davon. ' +
      STANDARDPOSITION_NOTIZ,
  },
  {
    slug: 'standardpositionsball-3',
    level: 'B',
    since: 70,
    name: 'Standardpositionsball 3',
    description:
      'Die Kugel liegt auf dem Punkt bei Diamant 2, der Weiße frei verlegbar rechts der Linie ' +
      'durch Diamant 6. Die Kugel geht in eine Ecke links; danach darf der Weiße die linke ' +
      'kurze Bande nicht berühren. Dreimal, abwechselnd in beide Ecken.',
    balls: SPB_3,
    paths: [
      ...standardWege(SPB_3, [
        { weiss: 'w1', kugel: 'o1', tasche: 'bl' },
        { weiss: 'w2', kugel: 'o1', tasche: 'tl' },
      ]),
      positionsWeg('position1', SPB_3[2]!, 'bl', [
        { x: 16.8, y: OBEN },
        { x: 15.3, y: 39.8 },
      ]),
      positionsWeg('position2', SPB_3[2]!, 'tl', [
        { x: 15.8, y: UNTEN },
        { x: 13.9, y: 17.4 },
      ]),
    ],
    fields: [],
    countMax: 3,
    skills: ['cut', 'position'],
    shotType: 'position',
    difficulty: 5,
    speed: 2,
    coachNotes:
      'Der Weiße ist rechts der Linie durch Diamant 6 frei verlegbar. Bedingung: Nach dem ' +
      'Versenken darf er die linke kurze Bande nicht berühren. ' +
      STANDARDPOSITION_NOTIZ,
  },
  {
    slug: 'standardpositionsball-4',
    level: 'B',
    since: 70,
    name: 'Standardpositionsball 4',
    description:
      'Die Kugel liegt vor der Mitteltasche, eine Kugelbreite vor der langen Bande; der Weiße ' +
      'eine Kugelbreite vor der kurzen Bande, in gerader Linie mit Kugel und Ecke. Die Kugel ' +
      'geht in die ferne Ecke, der Weiße bleibt gestochen in der Zone gleich hinter ihr. ' +
      'Dreimal, abwechselnd von beiden Seiten.',
    balls: SPB_4,
    paths: standardWege(SPB_4, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
      { weiss: 'w2', kugel: 'o2', tasche: 'bl' },
    ]),
    fields: [
      { id: 'zone-oben', label: 'Zone', x: TABLE.length / 2, y: 3 * DIA, w: DIA, h: DIA },
      { id: 'zone-unten', label: 'Zone', x: TABLE.length / 2, y: 0, w: DIA, h: DIA },
    ],
    countMax: 3,
    skills: ['stun', 'position'],
    shotType: 'position',
    difficulty: 5,
    speed: 3,
    coachNotes:
      'Bedingung: Der Weiße bleibt in der Zone hinter der Kugel liegen – ein gestochener Ball, ' +
      'der Weiße läuft nach dem Treffer kaum weiter. ' +
      STANDARDPOSITION_NOTIZ,
  },
  {
    slug: 'standardpositionsball-5',
    level: 'B',
    since: 70,
    name: 'Standardpositionsball 5',
    description:
      'Die Kugel liegt zwischen den Mitteltaschen, einen Diamanten neben der Längsmitte, der ' +
      'Weiße frei verlegbar rechts der Linie durch Diamant 6. Die Kugel geht in die Ecke links, ' +
      'der Weiße an die linke kurze Bande und zurück in die Zone rechts – ohne eine lange Bande. ' +
      'Dreimal, abwechselnd von beiden Seiten.',
    balls: SPB_5,
    paths: [
      ...standardWege(SPB_5, [
        { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
        { weiss: 'w2', kugel: 'o2', tasche: 'bl' },
      ]),
      positionsWeg('position1', SPB_5[2]!, 'tl', [
        { x: R, y: 31.9 },
        { x: 70.6, y: 30.3 },
      ]),
      positionsWeg('position2', SPB_5[3]!, 'bl', [
        { x: R, y: 20.4 },
        { x: 69.6, y: 22.1 },
      ]),
    ],
    fields: [{ id: 'zone', label: 'Positionszone', x: 5 * DIA, y: DIA, w: 3 * DIA, h: 2 * DIA }],
    countMax: 3,
    skills: ['draw', 'position'],
    shotType: 'position',
    difficulty: 6,
    speed: 3,
    coachNotes:
      'Der Weiße ist rechts der Linie durch Diamant 6 frei verlegbar – selbst einschätzen, mit ' +
      'wie viel Winkel oder Effet die Position zu erreichen ist. Bedingung: Der Weiße läuft an ' +
      'die linke kurze Bande und zurück in die Positionszone, ohne eine der langen Banden zu ' +
      'berühren. ' +
      STANDARDPOSITION_NOTIZ,
  },
]

/**
 * 9-Ball-Situation 2 (SFA-Teil 2). Gemessen am grossen Bild der Uebung
 * (5,24 Pixel je Zoll laengs, 5,06 quer, an den Diamanten geeicht): der
 * Weisse 62,4 / 25,0 · 1 87,4 / 12,5 · 2 12,4 / 1,2 · 3 12,4 / 48,9 ·
 * 4 49,9 / 25,0 · 5 24,9 / 25,0 · 6 74,9 / 25,0 · 7 98,9 / 37,5 ·
 * 8 98,9 / 12,4 · 9 1,2 / 25,0. Alles liegt auf Diamanten oder Punkten,
 * 2, 3, 7, 8 und 9 fest an der Bande.
 */
const NEUN_BALL_SITUATION_2: LayoutSpec = {
  slug: 'neun-ball-situation-2',
  level: 'B',
  since: 71,
  name: '9-Ball-Situation 2',
  description:
    'Eine festgelegte 9-Ball-Lage mit allen neun Kugeln, fünf davon fest an der Bande. Nach ' +
    'den 9-Ball-Regeln abräumen: immer zuerst die niedrigste Kugel treffen, Kombinationen und ' +
    'Glück zählen. Der Weiße liegt zu Beginn, wo er gezeichnet ist.',
  balls: [
    { id: 'w', kind: 'cue', x: 5 * DIA, y: TABLE.width / 2 },
    { id: 'o1', kind: 'object', number: 1, x: 7 * DIA, y: DIA },
    { id: 'o2', kind: 'object', number: 2, x: DIA, y: R },
    { id: 'o3', kind: 'object', number: 3, x: DIA, y: TABLE.width - R },
    { id: 'o4', kind: 'object', number: 4, x: TABLE.length / 2, y: TABLE.width / 2 },
    { id: 'o5', kind: 'object', number: 5, x: TABLE.headSpot.x, y: TABLE.headSpot.y },
    { id: 'o6', kind: 'object', number: 6, x: TABLE.footSpot.x, y: TABLE.footSpot.y },
    { id: 'o7', kind: 'object', number: 7, x: TABLE.length - R, y: 3 * DIA },
    { id: 'o8', kind: 'object', number: 8, x: TABLE.length - R, y: DIA },
    { id: 'o9', kind: 'object', number: 9, x: R, y: TABLE.width / 2 },
  ],
  paths: [],
  fields: [],
  countMax: 9,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Kein Tempo vorgegeben; die Kugeln liegen ueber den ganzen Tisch.
  speed: 2.5,
  coachNotes:
    'Kugeln und Weißer werden so genau wie möglich wie gezeichnet aufgesetzt; Linkshänder ' +
    'dürfen die Lage gespiegelt aufbauen. Es geht vom Weißen aus los, ohne Ball in Hand; ' +
    'danach weiter von dort, wo er liegen bleibt. ' +
    'Es gelten die 9-Ball-Regeln der WPA: immer zuerst die niedrigste Kugel auf dem Tisch ' +
    'treffen. Glück, Kombinationen und das Berühren anderer Kugeln sind erlaubt. ' +
    'Wer komplett abräumt oder die 9 regelgerecht versenkt, bekommt 9 Punkte; sonst zählt ' +
    'jede korrekt versenkte Kugel einen Punkt. Ein Fehler oder Foul beendet die Aufnahme. ' +
    'Jeder Durchgang beginnt wieder mit der ganzen Lage. ' +
    'Worum es geht: Feste Lagen zeigen ehrlich, was man kann und was nicht – und was nicht ' +
    'klappt, lässt sich gezielt üben, bis die Lösung gefunden ist. Hier liegen die Haken bei ' +
    'einem günstigen Winkel auf die 2, um gut zur 3 zu kommen, und am Schluss bei der ' +
    'Position von der 8 über den ganzen Tisch auf die 9. ' +
    'Drei Durchgänge; 6 von 9 Punkten je Durchgang sind 100\u00a0%. ' +
    'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
}

/**
 * Geradlinigkeit und Fokussierung 1 (Technik-Level 2, im Buch "Straight &
 * Focus drill 1"). Gemessen in der Zeichnung (3,50 Pixel je Zoll laengs,
 * 3,36 quer, an den Diamanten geeicht): 15 Kugeln auf der Laengsmitte in
 * drei Fuenfergruppen - links 3,4 / 8,8 / 14,0 / 19,5 / 25,0, in der Mitte
 * 37,4 / 43,8 / 49,9 / 56,4 / 62,6, rechts 75,1 / 80,4 / 85,8 / 91,3 /
 * 96,7. Die aeusseren Gruppen reichen vom Punkt gleichmaessig bis eine
 * Kugelbreite vor die kurze Bande, die mittlere liegt auf halben
 * Diamanten. Links geht alles in die Ecke oben links, Mitte in die
 * Mitteltasche oben, rechts in die Ecke oben rechts. Der Weisse liegt fest
 * an der unteren langen Bande, auf der Geraden von der Tasche durch die
 * Kugel; gezeichnet ist er fuer die erste Kugel jeder Gruppe - alle 15
 * zugleich gehen nicht, manche Lagen liegen ineinander.
 */
const FOKUS_SCHRITT = (TABLE.headSpot.x - 3 * R) / 4

function fokusKugel(nr: number): Ball {
  const k = (nr - 1) % 5
  const x =
    nr <= 5
      ? 3 * R + FOKUS_SCHRITT * k
      : nr <= 10
        ? 3 * DIA + (DIA / 2) * k
        : TABLE.footSpot.x + FOKUS_SCHRITT * k
  return standardKugel(nr, x, TABLE.width / 2)
}

function fokusTasche(nr: number): PocketId {
  return nr <= 5 ? 'tl' : nr <= 10 ? 'tm' : 'tr'
}

/** Der Weisse zur Kugel `nr`: fest an der unteren Bande, gerade hinter der Kugel. */
function fokusWeiss(mark: number, nr: number): Ball {
  const k = fokusKugel(nr)
  const z = pocketAimPoint(POCKET_BY_ID[fokusTasche(nr)])
  return standardWeiss(mark, k.x + ((k.x - z.x) * (k.y - R)) / (z.y - k.y), R)
}

const FOKUS_ERSTE = [1, 6, 11]
const FOKUS_BALLS = [
  ...FOKUS_ERSTE.map((nr, i) => fokusWeiss(i + 1, nr)),
  ...Array.from({ length: 15 }, (_, i) => fokusKugel(i + 1)),
]

const GERADLINIGKEIT_FOKUSSIERUNG_1: LayoutSpec = {
  slug: 'geradlinigkeit-fokussierung-1',
  level: 'B',
  since: 72,
  name: 'Geradlinigkeit und Fokussierung 1',
  description:
    '15 Kugeln auf der Längsmitte, in drei Gruppen zu fünf. Jede wird gerade versenkt, der ' +
    'Weiße liegt dafür jedes Mal fest an der langen Bande: die linke Gruppe in die Ecke oben ' +
    'links, die mittlere in die Mitteltasche oben, die rechte in die Ecke oben rechts. Alle ' +
    '15 der Reihe nach, bis zum ersten Fehler.',
  balls: FOKUS_BALLS,
  paths: standardWege(
    FOKUS_BALLS,
    FOKUS_ERSTE.map((nr, i) => ({ weiss: `w${i + 1}`, kugel: `o${nr}`, tasche: fokusTasche(nr) })),
  ),
  fields: [],
  countMax: 15,
  skills: ['stun'],
  shotType: 'cut',
  difficulty: 5,
  speed: 2,
  // Der Weisse liegt fest an der Bande, der Stoss fuehrt von ihr weg: flach
  // geht das Queue nicht an. Das ist die "Spezialbruecke" des Buchs - die
  // Erhoehung gehoert zur Uebung und haelt die Pruefung auf Machbarkeit still.
  elevation: 10,
  coachNotes:
    'Für jede Kugel wird der Weiße fest an die lange Bande gelegt, genau auf die Gerade von der ' +
    'Tasche durch die Kugel. Gespielt wird der Reihe nach, von links nach rechts oder ' +
    'umgekehrt; die Taschen bleiben: die linken fünf in die Ecke oben links, die mittleren in ' +
    'die Mitteltasche oben, die rechten in die Ecke oben rechts. Das Bild zeigt den Weißen nur ' +
    'für die erste Kugel jeder Gruppe. ' +
    'Ein Fehler beendet die Aufnahme. Für die nächste werden alle Kugeln neu aufgesetzt, und es ' +
    'geht mit der zuletzt verschossenen weiter. ' +
    'Jede versenkte Kugel zählt einen Punkt, höchstens 15 je Durchgang. Ein festes Ziel gibt ' +
    'es nicht – es wird nach Anspruch gesetzt, etwa dreimal über 7,5 in fünf Durchgängen. ' +
    'Worum es geht: Die Kugeln an den Enden sind verhältnismäßig leicht; die quer über den ' +
    'halben Tisch sind es nicht, und die Lage des Weißen an der Bande verlangt so manche ' +
    'Spezialbrücke mit leicht erhöhtem Queue. Eine Übung für einen geraden Stoß und die Konzentration bis zur letzten ' +
    'Kugel.',
}

/**
 * Winkelball und Fokussierung 1 (Technik-Level 2, im Buch "Angle & Focus
 * drill 1"). Gemessen in der Zeichnung (3,51 Pixel je Zoll laengs, 3,38
 * quer): links Kugel 1 bei 12,8 / 25, 2 bei 2,7 / 25, 3 bei 18,6 / 37,5,
 * 4 bei 12,5 / 46,7, 5 bei 25,4 / 25; rechts gespiegelt 87,4 / 97,7 /
 * 81,5 / 87,2 / 74,9. Gesetzt auf das Raster: 1 einen Diamanten vor der
 * kurzen Bande auf der Mitte, 2 und 4 eine Kugelbreite vor der Bande - das
 * zeigen die gestrichelten Kugeln im Buch -, 3 auf anderthalb Diamanten
 * und der Diamantlinie 37,5, 5 auf dem Punkt. Kugel 2 rueckt dabei um 0,7
 * bzw. 1,1 Zoll gegenueber der Zeichnung, Kugel 4 zeigt die Kugelbreite
 * genau. Der Weisse liegt fest an der unteren Langbande auf Diamant 2 bzw.
 * 6 (gemessen 25,4 / 1,24 und 75,1), die Kugeln gehen in die Ecke oben
 * auf ihrer Seite.
 */
const WINKEL_FOKUS_LINKS: [number, number, number, number?][] = [
  [1, DIA, TABLE.width / 2],
  [2, 3 * R, TABLE.width / 2, 1],
  [3, 1.5 * DIA, 3 * DIA],
  [4, DIA, TABLE.width - 3 * R, 1],
  [5, TABLE.headSpot.x, TABLE.headSpot.y],
]

function winkelFokusKugel(seite: 'l' | 'r', [nr, x, y, gap]: [number, number, number, number?]): Ball {
  return {
    id: `${seite}${nr}`,
    kind: 'object',
    number: nr,
    x: seite === 'l' ? x : TABLE.length - x,
    y,
    ...(gap ? { railGap: gap } : {}),
  }
}

const WINKEL_FOKUS_BALLS = [
  standardWeiss(1, TABLE.headSpot.x, R),
  standardWeiss(2, TABLE.footSpot.x, R),
  ...WINKEL_FOKUS_LINKS.map((k) => winkelFokusKugel('l', k)),
  ...WINKEL_FOKUS_LINKS.map((k) => winkelFokusKugel('r', k)),
]

const WINKEL_FOKUSSIERUNG_1: LayoutSpec = {
  slug: 'winkel-fokussierung-1',
  level: 'B',
  since: 73,
  name: 'Winkelball und Fokussierung 1',
  description:
    'Zwei Gruppen zu fünf Kugeln, je eine an jedem Ende. Der Weiße liegt fest an der langen ' +
    'Bande auf Diamant 2 bzw. 6, genau zwischen Ecke und Mitteltasche; jede Kugel geht mit ' +
    'eigenem Winkel in die Ecke oben auf ihrer Seite. 1 bis 5, dann in derselben Aufnahme die ' +
    'andere Gruppe.',
  balls: WINKEL_FOKUS_BALLS,
  paths: standardWege(WINKEL_FOKUS_BALLS, [
    ...[1, 2, 3, 4, 5].map((nr) => ({ weiss: 'w1', kugel: `l${nr}`, tasche: 'tl' as const })),
    ...[1, 2, 3, 4, 5].map((nr) => ({ weiss: 'w2', kugel: `r${nr}`, tasche: 'tr' as const })),
  ]),
  fields: [],
  countMax: 10,
  skills: ['cut', 'stun'],
  shotType: 'cut',
  difficulty: 5,
  speed: 2,
  // Wie bei Geradlinigkeit und Fokussierung 1: der Weisse fest an der
  // Bande, der Stoss fuehrt von ihr weg - gespielt mit erhoehtem Queue.
  elevation: 10,
  coachNotes:
    'Der Weiße liegt für jeden Stoß fest an der langen Bande, auf Diamant 2 für die linke ' +
    'Gruppe, auf Diamant 6 für die rechte – immer genau in der Mitte zwischen Ecke und ' +
    'Mitteltasche. Die Kugeln einer Gruppe gehen der Reihe nach von 1 bis 5 in die Ecke oben ' +
    'auf ihrer Seite; mit welcher Gruppe man anfängt, ist egal. Nach der fünften Kugel geht ' +
    'es in derselben Aufnahme mit der anderen Gruppe weiter. ' +
    'Ein Fehler beendet die Aufnahme. Jede versenkte Kugel zählt einen Punkt, höchstens 10 ' +
    'je Durchgang. Ein festes Ziel gibt es nicht – es wird nach Anspruch gesetzt, etwa ' +
    'dreimal über 5,0 in fünf Durchgängen. ' +
    'Worum es geht: Winkel richtig einschätzen, und das mit dem Weißen an der Bande – ' +
    'Spezialbrücke mit leicht erhöhtem Queue. Das verlangt Konzentration bis zur letzten ' +
    'Kugel.',
}

/**
 * Alternative 9-Ball-Uebung (Technik-Level 2, im Buch "Alternative 9-Ball
 * Situation"). Gemessen in der Zeichnung (3,50 Pixel je Zoll laengs, 3,38
 * quer, an den Diamanten geeicht): der Weisse 62,6 / 25,0 · 1 76,4 / 16,2 ·
 * 2 76,2 / 34,1 · 3 25,1 / 25,0 · 4 50,1 / 25,0 · 5 25,2 / 37,7 ·
 * 6 25,1 / 12,6 · 7 62,5 / 49,1 · 8 62,6 / 1,4 · 9 1,2 / 25,0. Die 1 und
 * die 2 liegen laut Buch in Linie vom Weissen zu den Ecken rechts; ihr
 * Rand beruehrt die Linie durch Diamant 6. 7, 8 und 9 liegen fest an der
 * Bande, alles uebrige auf Diamanten und Punkten. Das Dreieck um die 3 im
 * Buch zeigt nur die Rackposition.
 */
const ALT_NEUN_WEISS = { x: 5 * DIA, y: TABLE.width / 2 }

/** Auf der Linie vom Weissen zur Ecke, mit dem Rand an der Linie durch Diamant 6. */
function altNeunInLinie(tasche: PocketId): Point {
  const z = pocketAimPoint(POCKET_BY_ID[tasche])
  const x = TABLE.footSpot.x + R
  return { x, y: ALT_NEUN_WEISS.y + ((z.y - ALT_NEUN_WEISS.y) * (x - ALT_NEUN_WEISS.x)) / (z.x - ALT_NEUN_WEISS.x) }
}

const ALTERNATIVE_NEUN_BALL: LayoutSpec = {
  slug: 'alternative-neun-ball-situation',
  level: 'B',
  since: 74,
  name: 'Alternative 9-Ball-Übung',
  description:
    'Eine festgelegte 9-Ball-Lage mit allen neun Kugeln: die 1 und die 2 in Linie vom Weißen ' +
    'zu den Ecken rechts, drei Kugeln fest an der Bande. Nach den 9-Ball-Regeln abräumen: ' +
    'immer zuerst die niedrigste Kugel treffen, Kombinationen und Glück zählen. Der Weiße ' +
    'liegt zu Beginn, wo er gezeichnet ist.',
  balls: [
    { id: 'w', kind: 'cue', ...ALT_NEUN_WEISS },
    { id: 'o1', kind: 'object', number: 1, ...altNeunInLinie('br') },
    { id: 'o2', kind: 'object', number: 2, ...altNeunInLinie('tr') },
    { id: 'o3', kind: 'object', number: 3, x: TABLE.headSpot.x, y: TABLE.headSpot.y },
    { id: 'o4', kind: 'object', number: 4, x: TABLE.length / 2, y: TABLE.width / 2 },
    { id: 'o5', kind: 'object', number: 5, x: 2 * DIA, y: 3 * DIA },
    { id: 'o6', kind: 'object', number: 6, x: 2 * DIA, y: DIA },
    { id: 'o7', kind: 'object', number: 7, x: 5 * DIA, y: TABLE.width - R },
    { id: 'o8', kind: 'object', number: 8, x: 5 * DIA, y: R },
    { id: 'o9', kind: 'object', number: 9, x: R, y: TABLE.width / 2 },
  ],
  paths: [],
  fields: [],
  countMax: 9,
  skills: ['position'],
  shotType: 'position',
  difficulty: 6,
  // Kein Tempo vorgegeben; die Kugeln liegen ueber den ganzen Tisch.
  speed: 2.5,
  coachNotes:
    'Kugeln und Weißer werden so genau wie möglich wie gezeichnet aufgesetzt; die 1 und die 2 ' +
    'liegen jeweils in Linie mit dem Weißen zu den Ecken rechts. Es geht vom Weißen aus los, ' +
    'ohne Ball in Hand; danach weiter von dort, wo er liegen bleibt. ' +
    'Es gelten die 9-Ball-Regeln der WPA: immer zuerst die niedrigste Kugel auf dem Tisch ' +
    'treffen. Glück, Kombinationen und das Berühren anderer Kugeln sind erlaubt. ' +
    'Wer komplett abräumt oder die 9 regelgerecht versenkt, bekommt 9 Punkte; sonst zählt ' +
    'jede korrekt versenkte Kugel einen Punkt. Ein Fehler oder Foul beendet die Aufnahme. ' +
    'Jeder Durchgang beginnt wieder mit der ganzen Lage. Ein festes Ziel gibt es nicht – es ' +
    'wird nach Anspruch gesetzt, etwa dreimal in Folge über 6,0 in fünf Durchgängen. ' +
    'Worum es geht: Gelingt die Lage nicht auf Anhieb, ist das die eigentliche Übung – wo ' +
    'liegen die Probleme? Wer sich damit auseinandersetzt, kommt weiter. Einstieg und ' +
    'Mittelteil sind vor allem Tempokontrolle, der Schluss ist sperriger.',
}

/**
 * Endlos Press Bande (Technik-Level 2, im Buch "Endless Frozen Rail Drill
 * 4x centre diamond"). Gemessen in der Zeichnung (3,50 Pixel je Zoll
 * laengs, 3,38 quer, an den Diamanten geeicht): 6 bei 25,0 / 49,3, 7 bei
 * 75,3 / 1,9, 8 und 9 auf denselben Diamanten an der anderen Bande; der
 * Kugelrand beruehrt jeweils die Bandenlinie. Alle vier liegen also fest an
 * den langen Banden auf Diamant 2 und 6, gespielt ueber Kreuz: 6 oben links,
 * 7 unten rechts, 8 oben rechts, 9 unten links. Der Weisse 53,1 / 44,3,
 * gesetzt auf das Viertel-Diamant-Raster.
 */
const ENDLOS_PRESS_BANDE: LayoutSpec = {
  slug: 'endlos-press-bande',
  level: 'B',
  since: 75,
  name: 'Endlos Press Bande',
  description:
    'Vier Kugeln liegen fest an den langen Banden, auf Diamant 2 und 6 oben und unten. Der ' +
    'Reihe nach – 6, 7, 8, 9 – versenken; nach der 9 werden alle vier wieder aufgesetzt, und ' +
    'es geht von dort weiter, wo der Weiße liegen blieb. Bis zu 12 Kugeln je Durchgang.',
  balls: [
    { id: 'w', kind: 'cue', x: 4.25 * DIA, y: 3.5 * DIA },
    { id: 'o6', kind: 'object', number: 6, x: 2 * DIA, y: OBEN },
    { id: 'o7', kind: 'object', number: 7, x: 6 * DIA, y: UNTEN },
    { id: 'o8', kind: 'object', number: 8, x: 6 * DIA, y: OBEN },
    { id: 'o9', kind: 'object', number: 9, x: 2 * DIA, y: UNTEN },
  ],
  paths: [],
  fields: [],
  countMax: 12,
  skills: ['position', 'rail'],
  shotType: 'position',
  difficulty: 6,
  speed: 3,
  coachNotes:
    'Die vier Kugeln fest an die Bande legen, wie gezeichnet. Es geht vom Weißen aus los; ' +
    'danach wird jeder Stoß von dort gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen ' +
    'der Reihe nach, 6, 7, 8, 9. Nach der 9 werden alle vier wieder aufgesetzt, und die ' +
    'Aufnahme geht weiter – auf die 9 also schon Position für die 6 spielen. Theoretisch ' +
    'endlos; ein Fehler beendet die Aufnahme. ' +
    'Jede versenkte Kugel zählt einen Punkt, höchstens 12 je Durchgang – drei volle Runden. ' +
    'Ein festes Ziel gibt es nicht – es wird nach Anspruch gesetzt, etwa dreimal in Folge über ' +
    '7,0 in fünf Durchgängen. ' +
    'Worum es geht: Stellungsspiel auf Kugeln an der Bande, über den ganzen Tisch und ohne ' +
    'Ende. Der wichtigste Stoß ist die 9, denn mit ihr beginnt die nächste Runde.',
}

/**
 * Standardpositionen fuer Fortgeschrittene (Technik-Level 2, Technik-
 * Uebungsblatt 8): acht Drills mit je einem Weissen, einer Kugel, einer
 * Tasche und einer Positionszone. Andere Lagen als die Standard-Position
 * aus Technik-Level 1, oft mit Bandenwegen ueber den ganzen Tisch.
 *
 * Gemessen in den acht kleinen Tischen des Blatts (2,4 Pixel je Zoll in
 * beiden Richtungen, am Mittelpunkt und den Diamanten jedes Tischs
 * ausgerichtet); die Lagen sind auf das Raster gerundet und liegen
 * hoechstens 0,9 Zoll neben der Messung. Gestrichelte Kugeln im Blatt
 * heissen eine Kugelbreite Abstand zur Bande (railGap 1).
 *
 * Die Zonen von Drill 1 bis 3 sind im Blatt rechtwinklige Dreiecke in der
 * Ecke. Die App kennt nur Rechtecke; ersetzt wird jedes Dreieck durch das
 * groesste Rechteck, das hineinpasst: halbe Schenkel, im rechten Winkel.
 */
interface FortgeschrittenePosition {
  weiss: Point
  weissGap?: number
  kugel: Point
  kugelGap?: number
  tasche: PocketId
  /**
   * Die Kugel liegt fest an der Bande und geht an ihr entlang in die Ecke
   * (Drill 7). Der Treffpunkt liegt dann gerade hinter ihr auf der Bande:
   * auf die Mitte der Muendung gerechnet kaeme der Weisse neben die
   * Spielflaeche (siehe PRESS_DREI_TREFFPUNKT und DrillSpec.cheat in build.ts).
   */
  anBande?: boolean
  /** Die naechste Kugel an der Bande, auf die die Zone zielt (Drill 1 bis 3). */
  naechste?: { kugel: Point; tasche: PocketId }
  zone: Omit<TargetField, 'id' | 'label'>
  /** Weg des Weissen ab dem Treffpunkt; Drill 8 ist ein Stoppball und hat keinen. */
  weg?: Point[]
  description: string
  stosspunkt: string
  /** Was ueber die Lage hinaus zu beachten ist, als ganzer Satz. */
  zusatz?: string
  skills: SkillTag[]
  difficulty: number
  speed: number
}

const FORTGESCHRITTEN_RECHTS = { x: TABLE.length - R, y: TABLE.width / 2 }

const FORTGESCHRITTENE_POSITIONEN: FortgeschrittenePosition[] = [
  {
    // Gemessen: Weisser 25,3 / 12,1, Kugel 17,4 / 24,6, naechste 98,9 / 25,1;
    // Dreieck 75 bis 100 auf 30 bis 50, Weg ueber 36,8 unten und 86,4 oben.
    weiss: { x: 2 * DIA, y: DIA },
    kugel: { x: 17.5, y: 25 },
    tasche: 'tl',
    naechste: { kugel: FORTGESCHRITTEN_RECHTS, tasche: 'br' },
    zone: { x: 87.5, y: 40, w: 12.5, h: 10 },
    weg: [{ x: 37, y: UNTEN }, { x: 86.5, y: OBEN }, { x: 95, y: 43 }],
    description:
      'Die Kugel liegt auf der Längsmitte zwischen linker Bande und Punkt, der Weiße schräg ' +
      'darunter. Schnitt in die Ecke oben links; der Weiße läuft über die untere und die obere ' +
      'Bande in die Ecke oben rechts – von dort geht die Kugel an der rechten Bande in die Ecke ' +
      'unten rechts.',
    stosspunkt: 'unterhalb der Mitte, leicht links',
    skills: ['cut', 'draw', 'position'],
    difficulty: 6,
    speed: 3.5,
  },
  {
    // Gemessen: Weisser 27,4 / 11,9, Kugel 17,1 / 24,9, naechste 98,9 / 25,1;
    // Dreieck 75 bis 100 auf 0 bis 24; Weg ueber linke Bande (36,3), obere
    // (12,5) und untere Bande (86,8).
    weiss: { x: 27.5, y: 12 },
    kugel: { x: 17.5, y: 25 },
    tasche: 'tl',
    naechste: { kugel: FORTGESCHRITTEN_RECHTS, tasche: 'tr' },
    zone: { x: 87.5, y: 0, w: 12.5, h: 12 },
    weg: [{ x: R, y: 36.25 }, { x: DIA, y: OBEN }, { x: 86.75, y: UNTEN }, { x: 93.75, y: 8.5 }],
    description:
      'Kugel und Weißer liegen fast wie bei Drill 1. Schnitt in die Ecke oben links; der Weiße ' +
      'läuft über die linke, die obere und die untere Bande in die Ecke unten rechts – von dort ' +
      'geht die Kugel an der rechten Bande in die Ecke oben rechts.',
    stosspunkt: 'mittig',
    skills: ['cut', 'position'],
    difficulty: 7,
    speed: 4,
  },
  {
    // Gemessen: Weisser 1,9 / 11,8, Kugel 3,5 / 24,6 (gestrichelt zur Bande),
    // naechste 98,9 / 25,3; Dreieck wie Drill 2, Weg ueber 73,2 unten.
    weiss: { x: 2, y: 12 },
    kugel: { x: 3 * R, y: TABLE.width / 2 },
    kugelGap: 1,
    tasche: 'tl',
    naechste: { kugel: FORTGESCHRITTEN_RECHTS, tasche: 'tr' },
    zone: { x: 87.5, y: 0, w: 12.5, h: 12 },
    weg: [{ x: 73, y: UNTEN }, { x: 94, y: 9.5 }],
    description:
      'Die Kugel liegt eine Kugelbreite vor der linken Bande auf der Mitte, der Weiße dicht an ' +
      'derselben Bande darunter. Die Kugel geht fast gerade an der Bande entlang in die Ecke ' +
      'oben links; der Weiße läuft quer über den Tisch an die untere Bande und in die Ecke unten ' +
      'rechts.',
    stosspunkt: 'leicht unterhalb der Mitte',
    skills: ['draw', 'sidespin', 'position'],
    difficulty: 7,
    speed: 4,
  },
  {
    // Gemessen: Weisser 76,4 / 14,6 (mit "?": quer frei), Kugel 50,0 / 12,5;
    // Zone 62,5 bis 100 auf 12,9 bis 37,6, Weg ueber 19,2 links.
    weiss: { x: 76.5, y: 14.5 },
    kugel: { x: TABLE.length / 2, y: DIA },
    tasche: 'bl',
    zone: { x: 5 * DIA, y: DIA, w: 3 * DIA, h: 2 * DIA },
    weg: [{ x: R, y: 19.25 }, { x: 69.5, y: 24.5 }],
    description:
      'Die Kugel liegt einen Diamanten vor der unteren Bande, genau unter der Mitteltasche; der ' +
      'Weiße rechts davon, gut zwei Diamanten weiter. Schnitt in die Ecke unten links; der Weiße ' +
      'läuft an die linke Bande und zurück in die Positionszone rechts.',
    stosspunkt: 'oberhalb der Mitte (Nachläufer)',
    zusatz: 'Den Weißen auf seiner Linie quer frei setzen, so dass der Schnitt passt.',
    skills: ['cut', 'follow'],
    difficulty: 5,
    speed: 3.5,
  },
  {
    // Gemessen: Weisser 50,0 / 12,4, Kugel 25,1 / 45,3 (gestrichelt zur
    // Bande); Zone 62,5 bis 86,8 auf 13 bis 49,6, Weg ueber 26,8 oben und
    // 62,2 unten.
    weiss: { x: TABLE.length / 2, y: DIA },
    kugel: { x: 2 * DIA, y: TABLE.width - 3 * R },
    kugelGap: 1,
    tasche: 'tl',
    zone: { x: 5 * DIA, y: DIA, w: 2 * DIA, h: 3 * DIA },
    weg: [{ x: 27, y: OBEN }, { x: 62, y: UNTEN }, { x: 71, y: 18.5 }],
    description:
      'Die Kugel liegt eine Kugelbreite vor der oberen Bande auf Diamant 2, der Weiße einen ' +
      'Diamanten vor der unteren Bande unter der Mitteltasche. Schnitt in die Ecke oben links; ' +
      'der Weiße läuft an die obere Bande, quer über den Tisch an die untere und von dort in ' +
      'die Positionszone rechts.',
    stosspunkt: 'unterhalb der Mitte, rechts',
    skills: ['cut', 'draw', 'sidespin'],
    difficulty: 6,
    speed: 3.5,
  },
  {
    // Gemessen: Weisser 76,25 / 3,75 (mit "?": quer frei), Kugel auf dem
    // linken Punkt; Zone 3,3 bis 30,6 ueber die ganze Breite, Weg zur
    // unteren Bande bei 18,3 und zurueck.
    weiss: { x: 76.25, y: 3.75 },
    kugel: { x: TABLE.headSpot.x, y: TABLE.headSpot.y },
    tasche: 'tl',
    zone: { x: DIA / 4, y: 0, w: 27.5, h: TABLE.width },
    weg: [{ x: 21.5, y: 18.5 }, { x: 18.5, y: UNTEN }, { x: 17.5, y: 11.5 }],
    description:
      'Die Kugel liegt auf dem linken Punkt, der Weiße weit rechts dicht vor der unteren Bande. ' +
      'Schnitt in die Ecke oben links; der Weiße zieht an die untere Bande und bleibt im Streifen ' +
      'vor der linken Bande – ohne die linke Bande zu berühren.',
    stosspunkt: 'unterhalb der Mitte (Rückläufer)',
    zusatz:
      'Den Weißen auf seiner Linie quer frei setzen. Berührt der Weiße die linke kurze Bande, ' +
      'gibt es keinen Positionspunkt.',
    skills: ['cut', 'draw'],
    difficulty: 6,
    speed: 3,
  },
  {
    // Gemessen: Weisser 62,8 / 2,9 (gestrichelt zur Bande), Kugel 37,5 /
    // 0,4 fest an der unteren Bande; Zone 87,9 bis 99,7 auf 12,9 bis 49,4.
    weiss: { x: 5 * DIA, y: 3 * R },
    weissGap: 1,
    kugel: { x: 3 * DIA, y: UNTEN },
    tasche: 'bl',
    anBande: true,
    zone: { x: 7 * DIA, y: DIA, w: DIA, h: 3 * DIA },
    weg: [{ x: 41.5, y: 3 }, { x: 91, y: 23 }],
    description:
      'Die Kugel liegt fest an der unteren Bande auf Diamant 3, der Weiße eine Kugelbreite vor ' +
      'derselben Bande auf Diamant 5. Die Kugel geht an der Bande entlang in die Ecke unten ' +
      'links; der Weiße kommt zurück und läuft quer in die Zone vor der rechten Bande.',
    stosspunkt: 'unterhalb der Mitte (Rückläufer)',
    skills: ['draw', 'rail'],
    difficulty: 6,
    speed: 3.5,
  },
  {
    // Gemessen: Weisser 96,8 / 6,9 (gestrichelt zur rechten Bande), Kugel
    // 49,9 / 3,9; Zone 50,3 bis 62,1 auf 0,4 bis 11,8. Der Weisse bleibt
    // dort stehen, wo die Kugel lag.
    weiss: { x: TABLE.length - 3 * R, y: 7 },
    weissGap: 1,
    kugel: { x: TABLE.length / 2, y: 3.75 },
    tasche: 'bl',
    zone: { x: 4 * DIA, y: 0, w: DIA, h: DIA },
    description:
      'Die Kugel liegt knapp vor der unteren Bande unter der Mitteltasche, der Weiße eine ' +
      'Kugelbreite vor der rechten Bande, fast in Linie. Ein langer Ball an der Bande entlang ' +
      'in die Ecke unten links; der Weiße bleibt stehen.',
    stosspunkt: 'leicht unterhalb der Mitte (Stoppball)',
    skills: ['stun'],
    difficulty: 5,
    speed: 3,
  },
]

function fortgeschrittenSpec(p: FortgeschrittenePosition, i: number): LayoutSpec {
  const nr = i + 1
  const balls: Ball[] = [
    { id: 'w', kind: 'cue', ...p.weiss, ...(p.weissGap ? { railGap: p.weissGap } : {}) },
    standardKugel(1, p.kugel.x, p.kugel.y, p.kugelGap),
    ...(p.naechste ? [standardKugel(2, p.naechste.kugel.x, p.naechste.kugel.y)] : []),
  ]
  const ziel = pocketAimPoint(POCKET_BY_ID[p.tasche])
  const richtung = Math.sign(p.kugel.x - ziel.x)
  const treffpunkt = p.anBande
    ? { x: p.kugel.x + richtung * TABLE.ballDiameter, y: p.kugel.y }
    : ghostBall(p.kugel, ziel)
  const wege: BallPath[] = p.anBande
    ? [
        { id: 'weg1', ballId: 'w', role: 'cue', segments: [{ to: treffpunkt }] },
        { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: { x: ziel.x, y: p.kugel.y } }] },
      ]
    : standardWege(balls, [{ weiss: 'w', kugel: 'o1', tasche: p.tasche }])
  return {
    slug: `standardposition-fortgeschritten-${nr}`,
    level: 'C',
    since: 76,
    name: `Standardposition für Fortgeschrittene ${nr}`,
    description: p.description,
    balls,
    paths: [
      ...wege,
      ...(p.naechste
        ? [{ id: 'naechste', ballId: 'o2', role: 'object' as const, segments: [{ to: grossZiel(p.naechste.tasche) }] }]
        : []),
      ...(p.weg
        ? [{ id: 'position', ballId: null, from: treffpunkt, role: 'cue' as const, segments: p.weg.map((to) => ({ to })) }]
        : []),
    ],
    // In den schmalen Zonen haette "Positionszone" keinen Platz.
    fields: [{ id: 'zone', label: p.zone.w < 15 ? 'Zone' : 'Positionszone', ...p.zone }],
    countMax: 20,
    skills: p.skills,
    shotType: 'position',
    difficulty: p.difficulty,
    speed: p.speed,
    coachNotes:
      `Drill ${nr} von 8. Weißen und Kugel wie gezeichnet aufsetzen, Stoßpunkt laut Zeichnung: ` +
      `${p.stosspunkt}. ` +
      (p.zusatz ? `${p.zusatz} ` : '') +
      (p.naechste ? 'Die zweite Kugel an der Bande zeigt, wofür die Position gut ist; sie wird nicht gespielt. ' : '') +
      'Ein Durchgang sind zehn Stöße aus derselben Lage. Jede versenkte Kugel zählt einen Punkt, ' +
      'jede erreichte Position einen weiteren – aber nur zusammen mit der versenkten Kugel. ' +
      'Höchstens 20 Punkte je Durchgang. Position heißt: Die Mitte des Weißen liegt in der Zone. ' +
      'Alle Drills auch spiegelbildlich auf der anderen Tischseite üben. ' +
      'Als langfristige Kontrolle etwa einmal im Monat alle acht Drills spielen. Zielempfehlung: ' +
      '80\u00a0% der Kugeln versenkt, davon 80\u00a0% mit Position – gut 14 von 20 Punkten. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  }
}

/**
 * Spielball-Richtungsuebung 1 (Technik-Level 2, im Buch "3. Standard
 * Richtungsuebung"). Gemessen in der Zeichnung (3,50 Pixel je Zoll laengs,
 * 3,40 quer, an den Diamanten geeicht): Kugel A 12,5 / 37,5; die Ziele 1
 * bis 4 fest an der unteren Bande bei 49,8 / 62,4 / 74,9 / 87,2, Ziel 5
 * bei 98,4 / 1,8 in der Muendung der Ecke unten rechts, 6 und 7 fest an
 * der rechten Bande bei 12,6 und 24,9. Das Feld fuer den Weissen reicht
 * von 12,4 bis 24,8 auf 0 bis 12,4: ein Diamant im Quadrat unter A.
 *
 * Kugel A traegt in der App die 8: Die Ziele behalten ihre Nummern 1 bis 7
 * aus dem Buch, und eine Kugel ohne Nummer saehe aus wie der Weisse.
 */
const RICHTUNG_FELD: TargetField = {
  id: 'hand',
  x: DIA,
  y: 0,
  w: DIA,
  h: DIA,
  label: 'Ball in Hand',
  labelAtRail: true,
}
const RICHTUNG_A: Point = { x: DIA, y: 3 * DIA }
const RICHTUNG_ZIELE: Point[] = [
  { x: 4 * DIA, y: UNTEN },
  { x: 5 * DIA, y: UNTEN },
  { x: 6 * DIA, y: UNTEN },
  { x: 7 * DIA, y: UNTEN },
  { x: 98.4, y: 1.8 },
  { x: TABLE.length - R, y: DIA },
  { x: TABLE.length - R, y: TABLE.width / 2 },
]
const RICHTUNG_TREFFPUNKT = ghostBall(RICHTUNG_A, pocketAimPoint(POCKET_BY_ID.tl))

/** Der Weg des Weissen vom Treffpunkt an A bis an die Zielkugel - dorthin, wo er sie beruehrt. */
function richtungWeg(ziel: Point, i: number): BallPath {
  const dx = ziel.x - RICHTUNG_TREFFPUNKT.x
  const dy = ziel.y - RICHTUNG_TREFFPUNKT.y
  const l = Math.hypot(dx, dy)
  const d = TABLE.ballDiameter
  return {
    id: `ziel${i + 1}`,
    ballId: null,
    from: RICHTUNG_TREFFPUNKT,
    role: 'cue',
    segments: [{ to: { x: ziel.x - (dx / l) * d, y: ziel.y - (dy / l) * d } }],
  }
}

const SPIELBALL_RICHTUNG_1: LayoutSpec = {
  slug: 'spielball-richtung-1',
  level: 'B',
  since: 77,
  name: 'Spielball-Richtungsübung 1',
  description:
    'Kugel A – hier die 8 – liegt einen Diamanten vor der linken Bande auf der Diamantlinie ' +
    'oben und geht ' +
    'jedes Mal in die Ecke oben links. Danach soll der Weiße der Reihe nach eine der sieben ' +
    'Kugeln an der unteren und der rechten Bande treffen – von der Mitteltasche bis zur ' +
    'Mitte der rechten Bande. Der Weiße wird im Feld unter A frei aufgesetzt.',
  balls: [
    { id: 'w', kind: 'cue', x: RICHTUNG_FELD.x + RICHTUNG_FELD.w / 2, y: RICHTUNG_FELD.h / 2 },
    { id: 'oA', kind: 'object', number: 8, ...RICHTUNG_A },
    ...RICHTUNG_ZIELE.map((z, i): Ball => ({ id: `z${i + 1}`, kind: 'obstacle', number: i + 1, ...z })),
  ],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: RICHTUNG_TREFFPUNKT }] },
    { id: 'tasche', ballId: 'oA', role: 'object', segments: [{ to: grossZiel('tl') }] },
    ...RICHTUNG_ZIELE.map(richtungWeg),
  ],
  fields: [RICHTUNG_FELD],
  countMax: 7,
  skills: ['carom', 'position'],
  shotType: 'carom',
  difficulty: 6,
  speed: 3,
  coachNotes:
    'Den Weißen im Feld unter A frei aufsetzen. Kugel A muss immer korrekt in die Ecke oben ' +
    'links fallen; dann soll der Weiße die Zielkugel treffen – der Reihe nach, mit Kugel 1 ' +
    'beginnend. Für jeden Stoß A neu aufsetzen. ' +
    'Im Training jede Zielkugel so lange spielen, bis die Karambolage gelingt, gern auch zwei- ' +
    'oder dreimal in Folge. Auch einmal versuchen, die Übung ganz ohne Effet zu spielen. ' +
    'Im Test ist ein Durchgang ein Stoß je Zielkugel, von 1 bis 7. Jede Karambolage mit ' +
    'versenkter A zählt einen Punkt, höchstens 7 je Durchgang. Ein festes Ziel gibt es nicht – ' +
    'es wird nach Anspruch gesetzt, etwa dreimal in Folge im Schnitt über 4,5 in fünf ' +
    'Durchgängen. ' +
    'Worum es geht: Den Weg des Weißen nach dem Treffer gezielt in eine Richtung lenken – ' +
    'mit Tempo, Stoßpunkt und der Wahl der Lage im Feld.',
}

/**
 * Spielball-Richtungsuebung 2 (Technik-Level 2, im Buch "4. Standard
 * Richtungsuebung"). Gemessen in der Zeichnung (3,50 Pixel je Zoll laengs,
 * 3,38 quer): Kugel A 12,4 / 37,75 wie in Uebung 1; Ziel 1 fest an der
 * rechten Bande bei 38,3, Ziel 2 bei 98,5 / 48,85 in der Muendung der Ecke
 * oben rechts, 3 bis 5 fest an der oberen Bande bei 87,5 / 74,9 / 62,5. Der
 * Weisse 76,4 / 26,9, frei rechts der Linie durch Diamant 6.
 *
 * Der Weisse laeuft nach dem Treffer an die linke und die untere Bande und
 * dann zum Ziel. Gezeichnet ist der Grundweg ohne Effet, gerechnet als
 * Spiegelung an beiden Banden: links bei 21,5 bis 27,6, unten bei 19,5 bis
 * 42,3. Das Buch streut die Bandenpunkte weiter (links 12,4 bis 28, unten
 * 7,6 bis 38,5) - dort spielen Stosspunkt und Tempo mit.
 */
const RICHTUNG_ZWEI_FELD: TargetField = {
  id: 'hand',
  x: 6 * DIA,
  y: 0,
  w: 2 * DIA,
  h: TABLE.width,
  label: 'Ball in Hand',
  labelAtRail: true,
}
const RICHTUNG_ZWEI_ZIELE: Point[] = [
  { x: TABLE.length - R, y: 3 * DIA },
  { x: 98.4, y: OBEN },
  { x: 7 * DIA, y: OBEN },
  { x: 6 * DIA, y: OBEN },
  { x: 5 * DIA, y: OBEN },
]

/** Ueber die linke und die untere Bande an das Ziel - bis dorthin, wo der Weisse es beruehrt. */
function richtungZweiWeg(ziel: Point, i: number): BallPath {
  const g = RICHTUNG_TREFFPUNKT
  // Das Ziel an der unteren Bande gespiegelt, und das Spiegelbild noch an der linken.
  const unten = { x: ziel.x, y: 2 * R - ziel.y }
  const beide = { x: 2 * R - ziel.x, y: unten.y }
  const links = { x: R, y: g.y + ((beide.y - g.y) * (g.x - R)) / (g.x - beide.x) }
  const bande = { x: R + ((unten.x - R) * (links.y - R)) / (links.y - unten.y), y: R }
  const dx = ziel.x - bande.x
  const dy = ziel.y - bande.y
  const l = Math.hypot(dx, dy)
  const d = TABLE.ballDiameter
  return {
    id: `ziel${i + 1}`,
    ballId: null,
    from: g,
    role: 'cue',
    segments: [{ to: links }, { to: bande }, { to: { x: ziel.x - (dx / l) * d, y: ziel.y - (dy / l) * d } }],
  }
}

const SPIELBALL_RICHTUNG_2: LayoutSpec = {
  slug: 'spielball-richtung-2',
  level: 'B',
  since: 78,
  name: 'Spielball-Richtungsübung 2',
  description:
    'Kugel A – hier die 8 – liegt wie in Übung 1 einen Diamanten vor der linken Bande auf der ' +
    'Diamantlinie oben und geht jedes Mal in die Ecke oben links. Danach soll der Weiße über ' +
    'die linke und die untere Bande der Reihe nach eine der fünf Kugeln oben rechts treffen. ' +
    'Der Weiße wird rechts der Linie durch Diamant 6 frei aufgesetzt.',
  balls: [
    { id: 'w', kind: 'cue', x: 76.5, y: 27 },
    { id: 'oA', kind: 'object', number: 8, ...RICHTUNG_A },
    ...RICHTUNG_ZWEI_ZIELE.map((z, i): Ball => ({ id: `z${i + 1}`, kind: 'obstacle', number: i + 1, ...z })),
  ],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: RICHTUNG_TREFFPUNKT }] },
    { id: 'tasche', ballId: 'oA', role: 'object', segments: [{ to: grossZiel('tl') }] },
    ...RICHTUNG_ZWEI_ZIELE.map(richtungZweiWeg),
  ],
  fields: [RICHTUNG_ZWEI_FELD],
  countMax: 5,
  skills: ['carom', 'rail', 'position'],
  shotType: 'carom',
  difficulty: 7,
  speed: 3.5,
  coachNotes:
    'Den Weißen rechts der Linie durch Diamant 6 frei aufsetzen. Kugel A muss immer korrekt in ' +
    'die Ecke oben links fallen; dann soll der Weiße über zwei Banden – erst links, dann unten ' +
    '– die Zielkugel treffen, der Reihe nach, mit Kugel 1 beginnend. Für jeden Stoß A neu ' +
    'aufsetzen. Die gezeichneten Wege sind der Grundweg ohne Effet; Stoßpunkt und Tempo ' +
    'verschieben die Bandenpunkte. ' +
    'Im Training jede Zielkugel so lange spielen, bis die Karambolage gelingt, gern auch zwei- ' +
    'oder dreimal in Folge. ' +
    'Im Test ist ein Durchgang ein Stoß je Zielkugel, von 1 bis 5. Jede Karambolage mit ' +
    'versenkter A zählt einen Punkt, höchstens 5 je Durchgang. Ein festes Ziel gibt es nicht – ' +
    'es wird nach Anspruch gesetzt, etwa dreimal in Folge im Schnitt über 3,5 in fünf ' +
    'Durchgängen.',
}

/**
 * Stoss-Geradlinigkeit mit Speed 4 (SFA-Teil 3). Gemessen am Bild der Uebung
 * (29,0 Pixel je Diamant laengs, 28,2 quer): die Gassen auf Diamant 2 auf den
 * Linien 37,5 / 25 / 12,5, halbe Gassenweite 3,37, die Weissen auf Diamant 6
 * - derselbe Aufbau wie bei Speed 2 und 3. Das Zielfeld ist der weisse
 * Bereich von Diamant 6 bis an die rechte Bande; die Pfeile enden bei rund
 * 97, hier wie bei Speed 2 in der Mitte des Feldes. Das Buch nennt das Feld
 * "Kopffeld". Das Dreieck im Bild gehoert nicht zur Uebung.
 */
function geradeWegSpeed4(nr: number): BallPath {
  const y = GERADE_Y[nr - 1]!
  // Vier Wege knapp nebeneinander, alle noch innerhalb der Gasse.
  return {
    id: `weg${nr}`,
    ballId: `w${nr}`,
    role: 'route',
    segments: [
      { to: { x: KOPFBANDE, y: y - 0.5 } },
      { to: { x: FUSSBANDE, y: y - 1 } },
      { to: { x: KOPFBANDE, y: y - 1.5 } },
      { to: { x: 7 * DIA, y: y - 2 } },
    ],
  }
}

const GERADLINIGKEIT_SPEED_4: LayoutSpec = {
  slug: 'stoss-geradlinigkeit-speed-4',
  level: 'B',
  since: 79,
  name: 'Stoß-Geradlinigkeit Speed 4',
  description:
    'Drei Weiße liegen auf Diamant 6, je einer auf einer Längs-Diamant-Linie; auf Diamant 2 ' +
    'steht vor jedem eine Gasse aus zwei Kugeln. Der Weiße läuft mit Speed 4 durch die Gasse ' +
    'an die linke Bande, zurück an die rechte, noch einmal an die linke und ein viertes Mal ' +
    'hindurch, bis er im Zielfeld rechts von Diamant 6 liegen bleibt.',
  balls: [...[1, 2, 3].map(geradeWeisser), ...[1, 2, 3].flatMap(geradeGasse)],
  paths: [1, 2, 3].map(geradeWegSpeed4),
  fields: [
    {
      id: 'ziel',
      x: 6 * DIA,
      y: 0,
      w: 2 * DIA,
      h: TABLE.width,
      label: 'Speed 4',
      // Wie bei Speed 2: zwischen dem ersten und dem zweiten Weg.
      labels: [{ text: 'Speed 4', at: { x: 7 * DIA, y: 2.5 * DIA } }],
    },
  ],
  countMax: 3,
  skills: ['position'],
  shotType: 'position',
  difficulty: 6,
  speed: 4,
  coachNotes:
    'Ein Durchgang sind die drei Weißen, einer nach dem anderen, effetfrei mit Speed 4. ' +
    'Ein Punkt für jeden Stoß, bei dem der Weiße viermal durch seine Gasse läuft – an die ' +
    'linke Bande, an die rechte, wieder an die linke – und im Zielfeld rechts von Diamant 6 ' +
    'liegen bleibt; die Kugelmitte entscheidet. ' +
    'Foul ohne Punkt: eine Gassenkugel berührt, auf einem der vier Wege, der Weiße gefallen ' +
    'oder außerhalb des Zielfelds liegen geblieben. Verschobene Gassenkugeln vor dem nächsten ' +
    'Stoß zurücklegen. ' +
    'Lässt der Tisch keine drei Gassen nebeneinander zu, in einer Gasse dreimal stoßen. ' +
    'Vier Durchgänge; 1,5 von 3 Punkten je Durchgang sind 100\u00a0%, das Beste ist 3-3-3-3.',
}

/**
 * Ruecklaeufer, im Buch "Draw-Drill" (SFA-Teil 3). Gemessen am Bild der Uebung
 * (29,0 Pixel je Diamant laengs, 27,75 quer): je drei Kugeln auf der Linie
 * der Mitteltaschen, oben bei 47,2 / 43,5 / 39,8, unten bei 9,0 / 5,5 / 1,9;
 * die Weissen auf Diamant 7. Hier liegen die Kugeln wie im Text eine halbe
 * Kugelbreite von der Bande und voneinander, die Weissen genau auf der
 * Geraden aus Tasche und Kugel. Die Positionszone ist der weisse Bereich ab
 * 81,5 - Diamant 6 1/2 wie beim Ruecklauf in die Zone. Die Pfeile enden bei
 * rund 97; hier endet der Rueckweg bei Diamant 7 1/2, vor der Bande, die der
 * Weisse nicht beruehren darf.
 */
const RUECKLAEUFER_ENDE = 7.5 * DIA

function ruecklaeuferKugel(nr: number): Ball {
  const k = ((nr - 1) % 3) + 1
  const abstand = R + 0.5 * TABLE.ballDiameter + (k - 1) * 1.5 * TABLE.ballDiameter
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: 4 * DIA,
    y: nr <= 3 ? TABLE.width - abstand : abstand,
  }
}

/** Ein Punkt auf der Geraden aus Taschen-Zielpunkt und Kugel `nr`, bei `x`. */
function ruecklaeuferGerade(nr: number, x: number): Point {
  const k = ruecklaeuferKugel(nr)
  const ziel = pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])
  const t = (x - ziel.x) / (k.x - ziel.x)
  return { x, y: ziel.y + (k.y - ziel.y) * t }
}

const RUECKLAEUFER: LayoutSpec = {
  slug: 'ruecklaeufer',
  level: 'B',
  since: 80,
  name: 'Rückläufer',
  description:
    'Je drei Kugeln liegen oben und unten auf der Linie der Mitteltaschen, eine halbe ' +
    'Kugelbreite von der langen Bande und voneinander. Der Weiße steht auf Diamant 7 gerade ' +
    'dahinter. Mit Zugball fällt die Kugel in die Ecke links, und der Weiße läuft zurück in ' +
    'die Positionszone, ohne die rechte Bande zu berühren.',
  balls: [
    ...[1, 2, 3, 4, 5, 6].map(
      (nr): Ball => ({ id: `w${nr}`, kind: 'cue', mark: nr, ...ruecklaeuferGerade(nr, 7 * DIA) }),
    ),
    ...[1, 2, 3, 4, 5, 6].map(ruecklaeuferKugel),
  ],
  paths: [
    ...[1, 2, 3, 4, 5, 6].map(
      (nr): BallPath => ({
        id: `ruecklauf${nr}`,
        ballId: null,
        from: ghostBall(ruecklaeuferKugel(nr), pocketAimPoint(POCKET_BY_ID[eckTasche(nr)])),
        role: 'cue',
        segments: [{ to: ruecklaeuferGerade(nr, RUECKLAEUFER_ENDE) }],
      }),
    ),
    ...[1, 2, 3, 4, 5, 6].map(
      (nr): BallPath => ({
        id: `tasche${nr}`,
        ballId: `o${nr}`,
        role: 'object',
        segments: [{ to: pocketAimPoint(POCKET_BY_ID[eckTasche(nr)]) }],
      }),
    ),
  ],
  fields: [
    {
      id: 'zone',
      x: RUECKLAUF_ZONE_X,
      y: 0,
      w: TABLE.length - RUECKLAUF_ZONE_X,
      h: TABLE.width,
      label: 'Positionszone',
      // Wie im Bild: zwischen den beiden Gruppen.
      labels: [{ text: 'Positionszone', at: { x: 7.25 * DIA, y: TABLE.width / 2 } }],
    },
  ],
  countMax: 12,
  skills: ['draw'],
  shotType: 'position',
  difficulty: 6,
  // Der Weisse laeuft nach dem Treffer gut vierzig Zoll zurueck.
  speed: 3,
  coachNotes:
    'Ein Durchgang sind die sechs Kugeln in freier Reihenfolge, jede mit Zugball in ihre ' +
    'Ecke links. Der Weiße darf vor jedem Stoß auf der Linie von Diamant 7 verlegt werden, ' +
    'muss aber genau auf der Geraden von Weißem, Kugel und Tasche stehen. ' +
    'Je Kugel gibt es bis zu zwei Punkte: einen für den Treffer, wenn die Kugel fällt, und ' +
    'einen für die Position, wenn die Mitte des Weißen danach in der Positionszone liegt. ' +
    'Einen Positionspunkt gibt es nur zusammen mit dem Treffer. ' +
    'Keinen Positionspunkt gibt es, wenn der Weiße die rechte Bande berührt, beim Rücklauf ' +
    'eine benachbarte Kugel trifft oder in eine der rechten Ecken fällt. Eine lange Bande ' +
    'darf er nur bei den beiden bandennahen Kugeln, 1 und 4, berühren. ' +
    'Der Rücklauf muss deutlich zu sehen sein, sonst zählt auch der Trefferpunkt nicht. ' +
    'Drei Durchgänge á 6 Kugeln; 10 von 12 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Kleiner Positionsbereich 5, im Buch "Small Position Drill 5" (SFA-Teil 3,
 * Uebung 3a). Gemessen am Bild der Uebung (29,1 Pixel je Diamant laengs,
 * 28,1 quer): Kugel 1 bis 8 auf der Laengsmitte bei 2,5 / 5,7 / 8,8 / 12,0 /
 * 15,2 / 18,4 / 21,7 / 25,0, Kugel 9 bis 15 in einer Spalte bei 27,3 auf
 * 28,6 / 31,8 / 34,9 / 38,2 / 41,4 / 44,7 / 48,0. Hier liegt Kugel 1 eine
 * halbe Kugelbreite von der Bande, Kugel 8 auf dem Punkt bei Diamant 2, und
 * die Spalte wie im Text eine Kugelbreite daneben: ihre innere Kante fluchtet
 * mit der aeusseren von Kugel 8. Alle Abstaende 3,25. Alle 15 gehen in die
 * Ecke oben links. Der Weisse liegt da, wo ihn das Buch zeichnet (4,1 /
 * 18,0): ein Beispiel, denn die Uebung beginnt mit Ball in Hand. Sein Weg
 * endet wie im Bild bei 16,3 / 16,4.
 */
const POSITION_FUENF_SCHRITT = (2 * DIA - TABLE.ballDiameter) / 7

function positionFuenfKugel(nr: number): Ball {
  return nr <= 8
    ? { id: `o${nr}`, kind: 'object', number: nr, x: TABLE.ballDiameter + POSITION_FUENF_SCHRITT * (nr - 1), y: TABLE.width / 2 }
    : {
        id: `o${nr}`,
        kind: 'object',
        number: nr,
        x: 2 * DIA + TABLE.ballDiameter,
        y: TABLE.width / 2 + POSITION_FUENF_SCHRITT * (nr - 8),
      }
}

const KLEINER_POSITIONSBEREICH_5: LayoutSpec = {
  slug: 'kleiner-positionsbereich-5',
  level: 'B',
  since: 81,
  name: 'Kleiner Positionsbereich 5',
  description:
    'Fünfzehn Kugeln vor der Ecke oben links: 1 bis 8 auf der Längsmitte, von der linken Bande ' +
    'bis zum Punkt bei Diamant 2, 9 bis 15 in einer Spalte eine Kugelbreite daneben hinauf ' +
    'zur langen Bande. Alle fünfzehn der Reihe nach in die Ecke oben links. Gestoßen wird von ' +
    'dort, wo der Weiße liegen bleibt; nur der erste Stoß kommt aus der Hand.',
  balls: [
    { id: 'w', kind: 'cue', x: 4.1, y: 18 },
    ...Array.from({ length: 15 }, (_, i) => positionFuenfKugel(i + 1)),
  ],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [
        { to: ghostBall(positionFuenfKugel(1), POSITION_DREI_TASCHE) },
        { to: { x: 16.3, y: 16.4 } },
      ],
    },
    { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: POSITION_DREI_TASCHE }] },
  ],
  fields: [],
  countMax: 15,
  skills: ['position'],
  shotType: 'position',
  difficulty: 6,
  // Wie beim kleinen Positionsbereich 3: im Schnitt etwa Speed 2.
  speed: 2,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 15, alle ' +
    'direkt in die Ecke oben links; Banker sind nicht erlaubt. ' +
    'Der Weiße darf beliebig viele Banden berühren, aber keine andere Kugel als die, die ' +
    'gerade gespielt wird. Berührt er eine andere oder fällt er, ist der Durchgang zu Ende, ' +
    'und eine dabei versenkte Kugel zählt nicht mehr. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünfzehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder von vorn mit allen fünfzehn Kugeln. ' +
    'Auf die genaue Lage achten: Die Spalte liegt eine Kugelbreite neben Kugel 8, nicht auf ' +
    'ihrer Linie. ' +
    'Kurze Wege des Weißen und wenig Tempo sind der einfachste Weg, aber nicht Pflicht. ' +
    'Drei Durchgänge á 15 Kugeln; 10 von 15 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Kleiner Positionsbereich 6, im Buch "Small Position Drill 6" (SFA-Teil 3,
 * Uebung 3b). Gemessen am Bild der Uebung (29,0 Pixel je Diamant laengs,
 * 28,0 quer): fuenfzehn Kugeln in einer Spalte quer ueber den Tisch auf
 * Diamant 3 (37,3), von 47,8 bis 2,45, je 3,24 auseinander; Kugel 8 in der
 * Mitte, wie der Text empfiehlt. Hier je 3,25 und an beiden Banden eine
 * halbe Kugelbreite Luft. Der Weisse liegt da, wo ihn das Buch zeichnet
 * (30,0 / 45,3): ein Beispiel, die Uebung beginnt mit Ball in Hand. Das Bild
 * zeigt Kugel 1 in die Ecke oben rechts; eine Ecke links oder rechts ist
 * frei waehlbar.
 */
function positionSechsKugel(nr: number): Ball {
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: 3 * DIA,
    y: TABLE.width / 2 + POSITION_FUENF_SCHRITT * (8 - nr),
  }
}

const POSITION_SECHS_TASCHE = pocketAimPoint(POCKET_BY_ID.tr)

const KLEINER_POSITIONSBEREICH_6: LayoutSpec = {
  slug: 'kleiner-positionsbereich-6',
  level: 'B',
  since: 82,
  name: 'Kleiner Positionsbereich 6',
  description:
    'Fünfzehn Kugeln in einer Spalte quer über den Tisch auf Diamant 3, von der oberen bis ' +
    'zur unteren Bande, Kugel 8 in der Mitte. Alle fünfzehn der Reihe nach in eine Ecke links ' +
    'oder rechts, frei wählbar. Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der ' +
    'erste Stoß kommt aus der Hand.',
  balls: [
    { id: 'w', kind: 'cue', x: 30, y: 45.3 },
    ...Array.from({ length: 15 }, (_, i) => positionSechsKugel(i + 1)),
  ],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(positionSechsKugel(1), POSITION_SECHS_TASCHE) }],
    },
    { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: POSITION_SECHS_TASCHE }] },
  ],
  fields: [],
  countMax: 15,
  skills: ['position'],
  shotType: 'position',
  difficulty: 6,
  // Wie beim kleinen Positionsbereich 5.
  speed: 2,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 15, direkt ' +
    'in eine Ecktasche – ob links oder rechts, ist bei jeder Kugel frei wählbar. Banker sind ' +
    'nicht erlaubt. ' +
    'Der Weiße darf beliebig viele Banden berühren, aber keine andere Kugel als die, die ' +
    'gerade gespielt wird. Berührt er eine andere oder fällt er, ist der Durchgang zu Ende, ' +
    'und eine dabei versenkte Kugel zählt nicht mehr. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünfzehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder von vorn mit allen fünfzehn Kugeln. ' +
    'Die 8 in die Mitte, die Vollen auf die eine, die Halben auf die andere Seite: so lässt ' +
    'sich leicht zählen und gleichmäßig aufbauen. ' +
    'Drei Durchgänge á 15 Kugeln; 10 von 15 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Grosser Positionsbereich 5, im Buch "Big Position Drill 5" (SFA-Teil 3,
 * Uebung 4a). Gemessen am Bild der Uebung (31,8 Pixel je Diamant laengs,
 * 31,3 quer): links auf Diamant 2 (25,1) Kugel 1 bei 29,3, Kugel 3 auf dem
 * Punkt, 5 bis 15 darunter bei 21,5 / 17,8 / 13,9 / 10,3 / 6,5 / 2,7; rechts
 * auf Diamant 6 (75,4) Kugel 2 auf dem Punkt, 4 bis 14 darueber bei 29,0 /
 * 32,7 / 36,4 / 40,1 / 43,8 / 47,4. Hier je eine Stufe von (25 - 2,25) / 6:
 * vom Punkt bis eine halbe Kugelbreite vor die Bande, wie der Text es fuer
 * 14 und 15 sagt. Kugel 1 liegt eine Stufe ueber der 3; ihr Weg in die Ecke
 * unten links geht 0,24 an der 3 vorbei. Die ungeraden gehen unten links,
 * die geraden oben rechts. Der Weisse liegt da, wo ihn das Buch zeichnet
 * (27,3 / 37,8): ein Beispiel, die Uebung beginnt mit Ball in Hand. Sein Weg
 * endet wie die Pfeilspitze bei etwa 70 / 13,5.
 */
const GROSS_FUENF_STUFE = (TABLE.width / 2 - 2 * R) / 6

function grossFuenfKugel(nr: number): Ball {
  if (nr === 1) {
    return { id: 'o1', kind: 'object', number: 1, x: TABLE.headSpot.x, y: TABLE.width / 2 + GROSS_FUENF_STUFE }
  }
  const links = nr % 2 === 1
  // 3 und 2 auf den Punkten, je zwei Nummern eine Stufe weiter.
  const weit = GROSS_FUENF_STUFE * Math.floor((nr - 2) / 2)
  return {
    id: `o${nr}`,
    kind: 'object',
    number: nr,
    x: links ? TABLE.headSpot.x : TABLE.footSpot.x,
    y: links ? TABLE.width / 2 - weit : TABLE.width / 2 + weit,
  }
}

function grossFuenfTasche(nr: number): Point {
  return pocketAimPoint(POCKET_BY_ID[nr % 2 === 1 ? 'bl' : 'tr'])
}

const GROSSER_POSITIONSBEREICH_5: LayoutSpec = {
  slug: 'grosser-positionsbereich-5',
  level: 'B',
  since: 83,
  name: 'Großer Positionsbereich 5',
  description:
    'Fünfzehn Kugeln in zwei Spalten: links auf Diamant 2 die ungeraden – 3 auf dem Punkt, 1 ' +
    'darüber, 5 bis 15 darunter bis kurz vor die untere Bande –, rechts auf Diamant 6 die ' +
    'geraden – 2 auf dem Punkt, 4 bis 14 darüber bis kurz vor die obere Bande. Alle fünfzehn ' +
    'der Reihe nach direkt versenken, die ungeraden in die Ecke unten links, die geraden in ' +
    'die Ecke oben rechts. Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der erste ' +
    'Stoß kommt aus der Hand.',
  balls: [
    { id: 'w', kind: 'cue', x: 27.3, y: 37.8 },
    ...Array.from({ length: 15 }, (_, i) => grossFuenfKugel(i + 1)),
  ],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(grossFuenfKugel(1), grossFuenfTasche(1)) }, { to: { x: 70, y: 13.5 } }],
    },
    ...[1, 2].map((nr) => ({
      id: `tasche${nr}`,
      ballId: `o${nr}`,
      role: 'object' as const,
      segments: [{ to: grossFuenfTasche(nr) }],
    })),
  ],
  fields: [],
  countMax: 15,
  skills: ['position'],
  shotType: 'position',
  difficulty: 6,
  // Das Buch nennt fuer den grossen Positionsbereich im Schnitt etwa Speed 3.
  speed: 3,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 15, und ' +
    'nur in die bezeichneten Ecken: die ungeraden unten links, die geraden oben rechts. ' +
    'Eine Kugel über die Bande zu versenken ist nicht erlaubt, eine Vorbande des Weißen ' +
    'schon. Kombinationen sind nicht erlaubt, Sprungstöße schon. ' +
    'Berührt der Weiße eine andere Kugel oder fällt er, ist der Durchgang zu Ende, und eine ' +
    'dabei versenkte Kugel zählt nicht mehr. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünfzehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder von vorn mit allen fünfzehn Kugeln. ' +
    'Kennzeichen des großen Positionsbereichs: lange Wege des Weißen, mehr Tempo, längere ' +
    'Stöße. Eigene Lösungen sind ausdrücklich erwünscht. ' +
    'Drei Durchgänge á 15 Kugeln; 10 von 15 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Grosser Positionsbereich 6, im Buch "Big Position Drill 6" (SFA-Teil 3,
 * Uebung 4b). Gemessen am Bild der Uebung (31,9 Pixel je Diamant laengs,
 * 30,6 quer): alle Kugeln auf der Laengsmitte. Links Kugel 3 auf dem Punkt
 * (25,0), Kugel 1 rechts daneben bei 28,95, 5 bis 15 nach links bei 21,1 /
 * 17,0 / 13,7 / 9,75 / 5,95 / 2,3; rechts Kugel 2 auf dem Punkt (75,0), 4
 * bis 14 nach rechts bei 78,7 / 82,4 / 86,2 / 90,1 / 93,7 / 97,6. Hier
 * dieselbe Stufe wie bei Teil 5, laengs: vom Punkt bis eine halbe
 * Kugelbreite vor die kurze Bande. Die ungeraden duerfen in beide Ecken
 * links, die geraden in beide rechts; das Bild zeichnet Kugel 1 nach unten
 * links und Kugel 2 nach oben rechts. Der Weisse liegt da, wo ihn das Buch
 * zeichnet (33,3 / 33,9): ein Beispiel, die Uebung beginnt mit Ball in Hand.
 * Sein Weg endet wie die Pfeilspitze bei 69,5 / 12,8.
 */
function grossSechsKugel(nr: number): Ball {
  const links = nr % 2 === 1
  // 3 und 2 auf den Punkten, die 1 eine Stufe rechts der 3, die uebrigen
  // je zwei Nummern eine Stufe weiter nach aussen.
  const x =
    nr === 1
      ? TABLE.headSpot.x + GROSS_FUENF_STUFE
      : links
        ? TABLE.headSpot.x - GROSS_FUENF_STUFE * Math.floor((nr - 2) / 2)
        : TABLE.footSpot.x + GROSS_FUENF_STUFE * Math.floor((nr - 2) / 2)
  return { id: `o${nr}`, kind: 'object', number: nr, x, y: TABLE.width / 2 }
}

const GROSSER_POSITIONSBEREICH_6: LayoutSpec = {
  slug: 'grosser-positionsbereich-6',
  level: 'B',
  since: 84,
  name: 'Großer Positionsbereich 6',
  description:
    'Fünfzehn Kugeln auf der Längsmitte: links die ungeraden – 3 auf dem Punkt, 1 gleich ' +
    'rechts daneben, 5 bis 15 bis kurz vor die linke Bande –, rechts die geraden – 2 auf dem ' +
    'Punkt, 4 bis 14 bis kurz vor die rechte Bande. Alle fünfzehn der Reihe nach direkt ' +
    'versenken, die ungeraden in eine Ecke links, die geraden in eine Ecke rechts. Gestoßen ' +
    'wird von dort, wo der Weiße liegen bleibt; nur der erste Stoß kommt aus der Hand.',
  balls: [
    { id: 'w', kind: 'cue', x: 33.3, y: 33.9 },
    ...Array.from({ length: 15 }, (_, i) => grossSechsKugel(i + 1)),
  ],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [
        { to: ghostBall(grossSechsKugel(1), pocketAimPoint(POCKET_BY_ID.bl)) },
        { to: { x: 69.5, y: 12.8 } },
      ],
    },
    { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: pocketAimPoint(POCKET_BY_ID.bl) }] },
    { id: 'tasche2', ballId: 'o2', role: 'object', segments: [{ to: pocketAimPoint(POCKET_BY_ID.tr) }] },
  ],
  fields: [],
  countMax: 15,
  skills: ['position'],
  shotType: 'position',
  difficulty: 6,
  // Das Buch nennt fuer den grossen Positionsbereich im Schnitt etwa Speed 3.
  speed: 3,
  coachNotes:
    'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach wird jeder Stoß von dort ' +
    'gespielt, wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 15: die ' +
    'ungeraden in eine der beiden Ecken links, die geraden in eine der beiden Ecken rechts. ' +
    'Eine Kugel über die Bande zu versenken ist nicht erlaubt, eine Vorbande des Weißen ' +
    'schon. Kombinationen sind nicht erlaubt, Sprungstöße schon. ' +
    'Berührt der Weiße eine andere Kugel oder fällt er, ist der Durchgang zu Ende, und eine ' +
    'dabei versenkte Kugel zählt nicht mehr. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünfzehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder von vorn mit allen fünfzehn Kugeln. ' +
    'Kennzeichen des großen Positionsbereichs: lange Wege des Weißen, mehr Tempo, längere ' +
    'Stöße. Eigene Lösungen sind ausdrücklich erwünscht. ' +
    'Drei Durchgänge á 15 Kugeln; 10 von 15 Punkten je Durchgang sind 100\u00a0%.',
}

/**
 * Winkel-Reihe 1, im Buch "Angle Drill 1" (SFA-Teil 3, Uebung 5a). Gemessen
 * am Bild der Uebung (127,5 Pixel je Diamant im vierfach vergroesserten
 * Bild): sieben Kugeln auf der Laengsmitte, 3 bei 49,8, 4 bei 43,5, 5 bei
 * 37,1, 6 bei 31,0, 7 bei 24,9, 8 bei 18,6, 9 bei 12,2 - jeder halbe Diamant
 * von der Tischmitte bis Diamant 1. Der Weisse auf dem Punkt rechts (74,8).
 * Die ungeraden gehen in die Ecke oben links, die geraden unten links; vom
 * Weissen aus wird der Schnitt von 26 Grad (Kugel 3) bis 65 Grad (Kugel 9)
 * immer duenner.
 */
function winkelReiheKugel(nr: number): Ball {
  return { id: `o${nr}`, kind: 'object', number: nr, x: (4 - (nr - 3) / 2) * DIA, y: TABLE.width / 2 }
}

function winkelReiheTasche(nr: number): Point {
  return pocketAimPoint(POCKET_BY_ID[nr % 2 === 1 ? 'tl' : 'bl'])
}

const WINKEL_REIHE_NR = [3, 4, 5, 6, 7, 8, 9]

const WINKEL_REIHE_1: LayoutSpec = {
  slug: 'winkel-reihe-1',
  level: 'B',
  since: 85,
  name: 'Winkel-Reihe 1',
  description:
    'Sieben Kugeln, 3 bis 9, liegen auf der Längsmitte, jeden halben Diamanten eine – von der ' +
    'Tischmitte bis Diamant 1. Der Weiße steht vor jedem Stoß auf dem Punkt rechts. Die ' +
    'ungeraden gehen in die Ecke oben links, die geraden in die Ecke unten links; von Kugel 3 ' +
    'bis 9 wird der Schnitt immer dünner.',
  balls: [
    { id: 'w', kind: 'cue', x: TABLE.footSpot.x, y: TABLE.footSpot.y },
    ...WINKEL_REIHE_NR.map(winkelReiheKugel),
  ],
  paths: WINKEL_REIHE_NR.map(
    (nr): BallPath => ({
      id: `tasche${nr}`,
      ballId: `o${nr}`,
      role: 'object',
      segments: [{ to: winkelReiheTasche(nr) }],
    }),
  ),
  fields: [],
  countMax: 7,
  skills: ['cut', 'thinCut'],
  shotType: 'cut',
  difficulty: 5,
  speed: 2,
  coachNotes:
    'Der Weiße kommt vor jedem Stoß zurück auf den Punkt rechts. Gespielt wird der Reihe ' +
    'nach, mit Kugel 3 beginnend: die ungeraden in die Ecke oben links, die geraden in die ' +
    'Ecke unten links. Nach jedem Treffer geht es mit der nächsten Kugel weiter, bis eine ' +
    'nicht fällt – dann ist der Durchgang zu Ende. Jeder Treffer zählt einen Punkt, höchstens ' +
    'sieben je Durchgang. ' +
    'Der nächste Durchgang beginnt mit der verschossenen Kugel, nicht wieder mit der 3: sie ' +
    'wird neu aufgesetzt, die schon gefallenen davor nicht. Ist vorher abgeräumt worden, ' +
    'werden von vorn so viele Kugeln ab der 3 neu aufgesetzt, dass wieder sieben Treffer ' +
    'möglich sind – wurde etwa ab der 6 abgeräumt, kommen 3, 4 und 5 dazu. ' +
    'Der Weiße soll keine andere Kugel berühren und nicht fallen. Beides ist je einmal ' +
    'ungestraft; beim zweiten Mal ist der Durchgang zu Ende. ' +
    'Drei Durchgänge á bis zu 7 Stöße. Den Zielwert setzt der SFA-Teil.',
}

/**
 * Winkel-Kreuz, im Buch "Angle Drill 2" (SFA-Teil 3, Uebung 5b). Gemessen
 * am Bild der Uebung (127,5 Pixel je Diamant laengs, 122,5 quer, im
 * vierfach vergroesserten Bild): Kugel 1 bei 37,5 / 37,65, 2 bei 62,4 /
 * 37,6, 3 bei 37,5 / 12,3, 4 bei 62,4 / 12,5 - auf den Diamantkreuzungen um
 * die Tischmitte. Die vier Weissen bei 37,3 und 62,5 an den langen Banden,
 * gemessen bei 49,4 und 1,4: fest an der Bande. Jede Kugel kommt von der
 * Weissen schraeg gegenueber in die naechste Ecke, alle mit demselben
 * Schnitt (38,6 Grad).
 */
const WINKEL_KREUZ = [
  standardWeiss(1, 5 * DIA, R),
  standardWeiss(2, 3 * DIA, R),
  standardWeiss(3, 5 * DIA, OBEN),
  standardWeiss(4, 3 * DIA, OBEN),
  standardKugel(1, 3 * DIA, 3 * DIA),
  standardKugel(2, 5 * DIA, 3 * DIA),
  standardKugel(3, 3 * DIA, DIA),
  standardKugel(4, 5 * DIA, DIA),
]
const WINKEL_KREUZ_TASCHEN: PocketId[] = ['tl', 'tr', 'bl', 'br']

const WINKEL_KREUZ_SPEC: LayoutSpec = {
  slug: 'winkel-kreuz',
  level: 'B',
  since: 86,
  name: 'Winkel-Kreuz',
  description:
    'Vier Kugeln liegen im Quadrat um die Tischmitte, auf Diamant 3 und 5. Jede wird von einem ' +
    'Weißen fest an der langen Bande schräg gegenüber in die nächste Ecke gespielt – alle mit ' +
    'demselben Schnitt. Die Wege der Weißen bilden ein Kreuz.',
  balls: WINKEL_KREUZ,
  paths: standardWege(
    WINKEL_KREUZ,
    WINKEL_KREUZ_TASCHEN.map((tasche, i) => ({ weiss: `w${i + 1}`, kugel: `o${i + 1}`, tasche })),
  ),
  fields: [],
  countMax: 4,
  skills: ['cut'],
  shotType: 'cut',
  difficulty: 5,
  speed: 2,
  // Der Weisse liegt fest an der Bande, der Stoss fuehrt von ihr weg: wie
  // bei "Geradlinigkeit und Fokussierung 1" leicht erhoeht.
  elevation: 10,
  coachNotes:
    'Für jede Kugel liegt der Weiße an seiner Stelle fest an der langen Bande, schräg ' +
    'gegenüber: für Kugel 1 unten rechts, für 2 unten links, für 3 oben rechts, für 4 oben ' +
    'links. Gespielt wird der Reihe nach, mit Kugel 1 beginnend, jede in die Ecke an ihrer ' +
    'Seite. Das Queue dafür leicht erhöhen. ' +
    'Nach jedem Treffer geht es mit der nächsten Kugel weiter, bis eine nicht fällt – dann ' +
    'ist der Durchgang zu Ende. Jeder Treffer zählt einen Punkt, höchstens vier je Durchgang. ' +
    'Der nächste Durchgang beginnt mit der verschossenen Kugel, nicht wieder mit der 1. Ist ' +
    'vorher abgeräumt worden, werden von vorn so viele Kugeln neu aufgesetzt, dass wieder ' +
    'vier Treffer möglich sind – wurde etwa ab der 3 abgeräumt, kommen 1 und 2 dazu. ' +
    'Der Weiße soll keine andere Kugel berühren und nicht fallen. Beides ist je einmal ' +
    'ungestraft; beim zweiten Mal ist der Durchgang zu Ende. ' +
    'Alle vier Stöße haben denselben Schnitt: eigentlich immer derselbe Ball. ' +
    'Drei Durchgänge á bis zu 4 Stöße. Den Zielwert setzt der SFA-Teil.',
}

/**
 * Lange Baelle 1, im Buch "Long Shot Drill 1" (SFA-Teil 3, Uebung 6a).
 * Gemessen am Bild der Uebung (31,9 Pixel je Diamant laengs, 30,5 quer):
 * fuenfzehn Kugeln quer auf Diamant 6 (75,2), von 47,95 bis 2,05, je 3,28
 * auseinander; Kugel 8 in der Mitte. Hier wie gezeichnet eine halbe
 * Kugelbreite von den Banden, je 3,25. Der Text empfiehlt eine ganze
 * Kugelbreite Luft; gewaehlt ist die Zeichnung. 1 bis 8 gehen in die Ecke
 * oben links, 9 bis 15 unten links. Der Weisse liegt fest an der rechten
 * Bande auf der Geraden aus Tasche und Kugel. Die Stellen fuer 5 und 9, 6
 * und 10, 7 und 11, 8 und 12 ueberdecken sich - im Bild ebenso -, darum
 * liegen nur die Weissen fuer 1 und 15 als Kugeln da, die Anfaenge der
 * Aufnahmen; fuer alle fuenfzehn steht die Ziellinie von ihrer Stelle.
 */
const LANGE_SCHRITT = (TABLE.width - 2 * TABLE.ballDiameter) / 14

function langeKugel(nr: number): Ball {
  return standardKugel(nr, TABLE.footSpot.x, TABLE.width - TABLE.ballDiameter - LANGE_SCHRITT * (nr - 1))
}

function langeTasche(nr: number): PocketId {
  return nr <= 8 ? 'tl' : 'bl'
}

/** Die Stelle des Weissen zur Kugel `nr`: fest an der rechten Bande, gerade hinter der Kugel. */
function langeWeissOrt(nr: number): Point {
  const k = langeKugel(nr)
  const z = pocketAimPoint(POCKET_BY_ID[langeTasche(nr)])
  const x = TABLE.length - R
  return { x, y: k.y + ((k.y - z.y) * (x - k.x)) / (k.x - z.x) }
}

const LANGE_NR = Array.from({ length: 15 }, (_, i) => i + 1)

const LANGE_BAELLE_1: LayoutSpec = {
  slug: 'lange-baelle-1',
  level: 'B',
  since: 87,
  name: 'Lange Bälle 1',
  description:
    'Fünfzehn Kugeln quer über den Tisch auf Diamant 6, Kugel 8 in der Mitte. Jede wird gerade ' +
    'über den langen Weg versenkt, der Weiße liegt dafür jedes Mal fest an der rechten Bande, ' +
    'genau hinter der Kugel: 1 bis 8 in die Ecke oben links, 9 bis 15 in die Ecke unten ' +
    'links. Alle fünfzehn der Reihe nach, bis zum ersten Fehler.',
  balls: [
    { id: 'w1', kind: 'cue', mark: 1, ...langeWeissOrt(1) },
    { id: 'w15', kind: 'cue', mark: 2, ...langeWeissOrt(15) },
    ...LANGE_NR.map(langeKugel),
  ],
  paths: LANGE_NR.flatMap((nr): BallPath[] => {
    const tasche = langeTasche(nr)
    const ziel = ghostBall(langeKugel(nr), pocketAimPoint(POCKET_BY_ID[tasche]))
    const aussen = nr === 1 || nr === 15
    return [
      aussen
        ? { id: `weg${nr}`, ballId: `w${nr}`, role: 'cue', segments: [{ to: ziel }] }
        : { id: `weg${nr}`, ballId: null, from: langeWeissOrt(nr), role: 'cue', segments: [{ to: ziel }] },
      { id: `tasche${nr}`, ballId: `o${nr}`, role: 'object', segments: [{ to: grossZiel(tasche) }] },
    ]
  }),
  fields: [],
  countMax: 15,
  skills: ['cut'],
  shotType: 'cut',
  difficulty: 6,
  speed: 3,
  // Der Weisse liegt fest an der Bande, der Stoss fuehrt von ihr weg: wie
  // bei den Winkel-Uebungen leicht erhoeht.
  elevation: 10,
  coachNotes:
    'Für jede Kugel wird der Weiße fest an die rechte Bande gelegt, genau auf die Gerade von ' +
    'der Tasche durch die Kugel. Das Queue dafür leicht erhöhen. Kugel 1 bis 7 gehen in die ' +
    'Ecke oben links, 9 bis 15 in die Ecke unten links, die 8 wahlweise in eine der beiden. ' +
    'Die Aufnahmen beginnen im Wechsel oben und unten: einmal mit Kugel 1, einmal mit 15. ' +
    'Gespielt wird der Reihe nach, bis eine Kugel nicht fällt – dann ist die Aufnahme zu ' +
    'Ende. Jeder Treffer zählt einen Punkt, höchstens fünfzehn je Durchgang. ' +
    'Das Bild zeigt den Weißen nur für die erste Kugel von oben und von unten; seine Stelle ' +
    'für jede andere Kugel zeigt deren Ziellinie. ' +
    'Schwierige lange Kugeln sicher zu versenken gehört zum Wichtigsten im Pool-Billard. ' +
    'Drei Durchgänge á bis zu 15 Stöße. Den Zielwert setzt der SFA-Teil.',
}

/**
 * Lange Baelle 2, im Buch "Long Shot Drill 2" (SFA-Teil 3, Uebung 6b).
 * Gemessen am Bild der Uebung (31,9 Pixel je Diamant laengs, 30,5 quer):
 * fuenf Kugeln auf Diamant 2 (25,0) - 5 bei 46,6 und 6 bei 3,4, je eine
 * Kugelbreite Luft zur Bande, wie der Text sagt; 7 bei 35,8 und 8 bei 14,2
 * mittig dazwischen; 9 auf dem Punkt. Der Weisse immer an derselben Stelle,
 * fest an der rechten Bande auf der Mitte (98,1). 5 und 7 gehen in die Ecke
 * oben links, 6 und 8 unten links, die 9 wahlweise in eine der beiden.
 */
const LANG_ZWEI_RAND = R + TABLE.ballDiameter

function langZweiKugel(nr: number): Ball {
  const y =
    nr === 5
      ? TABLE.width - LANG_ZWEI_RAND
      : nr === 6
        ? LANG_ZWEI_RAND
        : nr === 7
          ? (TABLE.width - LANG_ZWEI_RAND + TABLE.width / 2) / 2
          : nr === 8
            ? (LANG_ZWEI_RAND + TABLE.width / 2) / 2
            : TABLE.width / 2
  return standardKugel(nr, TABLE.headSpot.x, y)
}

const LANG_ZWEI_WEGE: [number, PocketId][] = [
  [5, 'tl'],
  [6, 'bl'],
  [7, 'tl'],
  [8, 'bl'],
  [9, 'tl'],
  [9, 'bl'],
]

const LANGE_BAELLE_2: LayoutSpec = {
  slug: 'lange-baelle-2',
  level: 'B',
  since: 88,
  name: 'Lange Bälle 2',
  description:
    'Fünf Kugeln auf Diamant 2: die 9 auf dem Punkt, 5 und 6 eine Kugelbreite vor den langen ' +
    'Banden, 7 und 8 mittig dazwischen. Der Weiße liegt immer fest an der rechten Bande auf ' +
    'der Mitte. Der Reihe nach, 5 bis 9, jede lang in eine Ecke links – die 9 wahlweise in die ' +
    'obere oder untere.',
  balls: [
    { id: 'w', kind: 'cue', x: TABLE.length - R, y: TABLE.width / 2 },
    ...[5, 6, 7, 8, 9].map(langZweiKugel),
  ],
  // Wie im Buchbild fuehrt von der einen Stelle des Weissen ein Weg zu
  // jeder Kugel, zur 9 zwei - einer je Tasche.
  paths: LANG_ZWEI_WEGE.flatMap(([nr, tasche]): BallPath[] => [
    {
      id: `weg${nr}-${tasche}`,
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(langZweiKugel(nr), pocketAimPoint(POCKET_BY_ID[tasche])) }],
    },
    {
      id: `tasche${nr}-${tasche}`,
      ballId: `o${nr}`,
      role: 'object',
      segments: [{ to: grossZiel(tasche) }],
    },
  ]),
  fields: [],
  countMax: 5,
  skills: ['cut'],
  shotType: 'cut',
  difficulty: 6,
  speed: 3,
  // Der Weisse liegt fest an der Bande: wie bei Teil a leicht erhoeht.
  elevation: 10,
  coachNotes:
    'Der Weiße kommt vor jedem Stoß zurück an seine Stelle, fest an der rechten Bande auf der ' +
    'Mitte; das Queue dafür leicht erhöhen. Gespielt wird der Reihe nach, mit Kugel 5 ' +
    'beginnend: 5 und 7 in die Ecke oben links, 6 und 8 in die Ecke unten links, die 9 ' +
    'wahlweise in eine der beiden. ' +
    'Nach jedem Treffer geht es mit der nächsten Kugel weiter, bis eine nicht fällt – dann ' +
    'ist der Durchgang zu Ende. Jeder Treffer zählt einen Punkt, höchstens fünf je Durchgang. ' +
    'Der nächste Durchgang beginnt mit der verschossenen Kugel. Alle Kugeln werden wieder ' +
    'aufgebaut, gespielt wird aber höchstens fünfmal: wer ab der 7 beginnt und 7, 8 und 9 ' +
    'trifft, spielt mit 5 und 6 weiter, die 6 ist dann die letzte. Ist vorher abgeräumt ' +
    'worden, beginnt der nächste Durchgang wieder mit der 5. ' +
    'Berührt der Weiße eine andere Kugel, ist das erlaubt; sie kommt zurück auf ihren Platz. ' +
    'Drei Durchgänge á bis zu 5 Stöße. Den Zielwert setzt der SFA-Teil.',
}

/**
 * 9-Ball-Situation 3 (SFA-Teil 3, Uebung 7a). Gemessen am Bild der Uebung
 * (31,9 Pixel je Diamant laengs, 30,5 quer): der Weisse 49,9 / 12,5 ·
 * 1 97,1 / 1,8 · 2 12,5 / 25,0 · 3 98,7 / 25,0 · 4 49,8 / 25,0 ·
 * 5 1,3 / 25,0 · 6 25,0 / 0,6 · 7 18,8 / 49,1 · 8 37,6 / 49,1 ·
 * 9 24,9 / 25,0. Alles liegt auf Diamanten oder Punkten, 3, 5, 6, 7 und 8
 * fest an der Bande. Die 1 liegt nach dem Text "genau mittig zwischen den
 * beiden Ecktaschenecken" - in der Mitte der Muendung unten rechts, im Bild
 * gut einen Zoll davon entfernt.
 */
const NEUN_BALL_SITUATION_3: LayoutSpec = {
  slug: 'neun-ball-situation-3',
  level: 'B',
  since: 89,
  name: '9-Ball-Situation 3',
  description:
    'Eine festgelegte 9-Ball-Lage mit allen neun Kugeln: die 1 mitten in der Mündung der ' +
    'Ecktasche unten rechts, fünf weitere fest an der Bande. Nach den 9-Ball-Regeln abräumen: ' +
    'immer zuerst die niedrigste Kugel treffen, Kombinationen und Glück zählen. Der Weiße ' +
    'liegt zu Beginn, wo er gezeichnet ist.',
  balls: [
    { id: 'w', kind: 'cue', x: TABLE.length / 2, y: DIA },
    { id: 'o1', kind: 'object', number: 1, ...POCKET_BY_ID.br.center },
    { id: 'o2', kind: 'object', number: 2, x: DIA, y: TABLE.width / 2 },
    { id: 'o3', kind: 'object', number: 3, x: TABLE.length - R, y: TABLE.width / 2 },
    { id: 'o4', kind: 'object', number: 4, x: TABLE.length / 2, y: TABLE.width / 2 },
    { id: 'o5', kind: 'object', number: 5, x: R, y: TABLE.width / 2 },
    { id: 'o6', kind: 'object', number: 6, x: 2 * DIA, y: R },
    { id: 'o7', kind: 'object', number: 7, x: 1.5 * DIA, y: TABLE.width - R },
    { id: 'o8', kind: 'object', number: 8, x: 3 * DIA, y: TABLE.width - R },
    { id: 'o9', kind: 'object', number: 9, x: TABLE.headSpot.x, y: TABLE.headSpot.y },
  ],
  paths: [],
  fields: [],
  countMax: 9,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Kein Tempo vorgegeben; die Kugeln liegen ueber den ganzen Tisch.
  speed: 2.5,
  coachNotes:
    'Kugeln und Weißer werden so genau wie möglich wie gezeichnet aufgesetzt; die 1 genau ' +
    'mittig zwischen die beiden Backen der Ecktasche. Weiße Kreidestifte oder Schneiderkreide ' +
    'helfen, die Stellen zu markieren. Es geht vom Weißen aus los, ohne Ball in Hand; danach ' +
    'weiter von dort, wo er liegen bleibt. ' +
    'Es gelten die 9-Ball-Regeln der WPA: immer zuerst die niedrigste Kugel auf dem Tisch ' +
    'treffen. Glück, Kombinationen und das Berühren anderer Kugeln mit dem Weißen sind ' +
    'erlaubt. Mit einem Foul versenkte Kugeln zählen nicht. ' +
    'Wer komplett abräumt oder die 9 regelgerecht versenkt – auch per Kombination –, bekommt ' +
    '9 Punkte; sonst zählt jede korrekt versenkte Kugel einen Punkt. Ein Fehler oder Foul ' +
    'beendet die Aufnahme. Jeder Durchgang beginnt wieder mit der ganzen Lage. ' +
    'Drei Durchgänge. Den Zielwert setzt der SFA-Teil.',
}

/**
 * 9-Ball-Situation 4 (SFA-Teil 3, Uebung 7b). Gemessen am Bild der Uebung
 * (32 Pixel je Diamant laengs, 30,5 quer): der Weisse 50,0 / 25,0 ·
 * 1 87,3 / 1,0 · 2 75,0 / 25,0 · 3 74,8 / 37,8 · 4 25,0 / 25,0 ·
 * 5 98,6 / 25,0 · 6 37,5 / 3,4 · 7 25,0 / 3,5 · 8 25,0 / 37,8 ·
 * 9 1,4 / 25,0. Alles liegt auf Diamanten oder Punkten, 1, 5 und 9 fest an
 * der Bande; die 6 und die 7 nach dem Text "genau eine (Billard-)
 * Kugelbreite von der Bande entfernt".
 */
const NEUN_BALL_SITUATION_4: LayoutSpec = {
  slug: 'neun-ball-situation-4',
  level: 'B',
  since: 90,
  name: '9-Ball-Situation 4',
  description:
    'Eine festgelegte 9-Ball-Lage mit allen neun Kugeln, drei davon fest an der Bande, die 6 ' +
    'und die 7 eine Kugelbreite davor. Nach den 9-Ball-Regeln abräumen: immer zuerst die ' +
    'niedrigste Kugel treffen, Kombinationen und Glück zählen. Der Weiße liegt zu Beginn in ' +
    'der Tischmitte.',
  balls: [
    { id: 'w', kind: 'cue', x: TABLE.length / 2, y: TABLE.width / 2 },
    { id: 'o1', kind: 'object', number: 1, x: 7 * DIA, y: R },
    { id: 'o2', kind: 'object', number: 2, x: TABLE.footSpot.x, y: TABLE.footSpot.y },
    { id: 'o3', kind: 'object', number: 3, x: 6 * DIA, y: 3 * DIA },
    { id: 'o4', kind: 'object', number: 4, x: TABLE.headSpot.x, y: TABLE.headSpot.y },
    { id: 'o5', kind: 'object', number: 5, x: TABLE.length - R, y: TABLE.width / 2 },
    { id: 'o6', kind: 'object', number: 6, x: 3 * DIA, y: R + TABLE.ballDiameter },
    { id: 'o7', kind: 'object', number: 7, x: 2 * DIA, y: R + TABLE.ballDiameter },
    { id: 'o8', kind: 'object', number: 8, x: 2 * DIA, y: 3 * DIA },
    { id: 'o9', kind: 'object', number: 9, x: R, y: TABLE.width / 2 },
  ],
  paths: [],
  fields: [],
  countMax: 9,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Kein Tempo vorgegeben; die Kugeln liegen ueber den ganzen Tisch.
  speed: 2.5,
  coachNotes:
    'Kugeln und Weißer werden so genau wie möglich wie gezeichnet aufgesetzt; die 6 und die 7 ' +
    'genau eine Kugelbreite von der Bande entfernt. Linkshänder dürfen die Lage seitenverkehrt ' +
    'aufbauen. Weiße Kreidestifte oder Schneiderkreide helfen, die Stellen zu markieren. Es ' +
    'geht vom Weißen aus los, ohne Ball in Hand; danach weiter von dort, wo er liegen bleibt. ' +
    'Es gelten die 9-Ball-Regeln der WPA: immer zuerst die niedrigste Kugel auf dem Tisch ' +
    'treffen. Glück, Kombinationen und das Berühren anderer Kugeln mit dem Weißen sind ' +
    'erlaubt. Mit einem Foul versenkte Kugeln zählen nicht. ' +
    'Wer komplett abräumt oder die 9 regelgerecht versenkt – auch per Kombination –, bekommt ' +
    '9 Punkte; sonst zählt jede korrekt versenkte Kugel einen Punkt. Ein Fehler oder Foul ' +
    'beendet die Aufnahme. Jeder Durchgang beginnt wieder mit der ganzen Lage. ' +
    'Drei Durchgänge. Den Zielwert setzt der SFA-Teil.',
}

/**
 * Bandenbaelle, im Buch "8. Bank Shot Drill" (SFA-Teil 3, Uebung 8).
 * Gemessen am Bild der Uebung (32 Pixel je Diamant laengs): je vier Kugeln
 * oben und unten bei 6,3 / 18,7 / 31,3 / 43,9 - genau zwischen den
 * Diamanten - und bei 46,4 bzw. 3,4, nach dem Text eine Kugelbreite von der
 * Bande. Die Ringe zwischen Kugel und Bande im Bild zeigen nur die Stelle,
 * an der sie fest anlaege. Das Bild zeigt als Beispiel die Kugel oben
 * links quer ueber die obere Bande in die Ecke unten links, den Weissen vom
 * Kopfpunkt aus Ball in Hand. Dorthin verdeckt aber die Kugel unten links
 * den Weg (sie liegt 0,2 Zoll neben der Linie), und in die Mitteltasche
 * unten waere dieselbe Kugel vom Kopfpunkt aus mit 87 Grad zu duenn. Das
 * Beispiel hier ist deshalb die Kugel oben bei 43,75, vom Kopfpunkt aus
 * quer ueber die obere Bande in die Mitteltasche unten - frei und mit gut
 * 30 Grad Schnitt. Die Reihenfolge ist frei; gezaehlt wird von der
 * Tischmitte nach aussen, damit die Beispielkugel die 1 ist.
 */
const BANDEN_X = [3.5, 2.5, 1.5, 0.5].map((n) => n * DIA)
const BANDEN_ABSTAND = R + TABLE.ballDiameter

const BANDENBAELLE_KUGELN: Ball[] = [
  ...BANDEN_X.map((x, i) => standardKugel(i + 1, x, TABLE.width - BANDEN_ABSTAND)),
  ...BANDEN_X.map((x, i) => standardKugel(i + 5, x, BANDEN_ABSTAND)),
]

/** Wo die Kugel 1 die obere Bande trifft, um zurueck in die Mitteltasche unten zu laufen. */
function bandenPunkt(): Point {
  const k = BANDENBAELLE_KUGELN[0]!
  const ziel = grossZiel('bm')
  const bande = TABLE.width - R
  const spiegel = { x: ziel.x, y: 2 * bande - ziel.y }
  const t = (bande - k.y) / (spiegel.y - k.y)
  return { x: k.x + (spiegel.x - k.x) * t, y: bande }
}

const BANDENBAELLE: LayoutSpec = {
  slug: 'bandenbaelle',
  level: 'B',
  since: 91,
  name: 'Bandenbälle',
  description:
    'Acht Kugeln auf der linken Tischhälfte, je vier vor den langen Banden, genau zwischen ' +
    'den Diamanten und eine Kugelbreite von der Bande. Mit Ball in Hand alle acht über die ' +
    'Bande versenken, jede angesagt, in beliebiger Reihenfolge und in jede Tasche. Das Bild ' +
    'zeigt ein Beispiel: die Kugel 1 quer über die obere Bande in die Mitteltasche unten.',
  balls: [{ id: 'w', kind: 'cue', x: TABLE.headSpot.x, y: TABLE.headSpot.y }, ...BANDENBAELLE_KUGELN],
  paths: [
    {
      id: 'weg1',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(BANDENBAELLE_KUGELN[0]!, bandenPunkt()) }],
    },
    {
      id: 'bande1',
      ballId: 'o1',
      role: 'object',
      segments: [{ to: bandenPunkt(), rail: true }, { to: grossZiel('bm') }],
    },
  ],
  fields: [],
  countMax: 8,
  skills: ['bank'],
  shotType: 'bank',
  difficulty: 6,
  speed: 3,
  coachNotes:
    'Die Kugeln liegen zwischen den Diamanten, jede eine Kugelbreite von der Bande. Start mit ' +
    'Ball in Hand, dann wird abgeräumt – nur mit Bandenbällen, jeder vorher angesagt. Alle ' +
    'Taschen sind spielbar, die Reihenfolge ist beliebig. Der Weiße darf keine andere ' +
    'Objektkugel berühren. ' +
    'Jeder angesagte Bandenball, der fällt, zählt einen Punkt, höchstens acht je Durchgang. ' +
    'Nach einem Fehler ist der Durchgang zu Ende, der nächste beginnt wieder mit allen acht. ' +
    'Eine der schnellsten Übungen überhaupt. ' +
    'Drei Durchgänge. Den Zielwert setzt der SFA-Teil.',
}

/**
 * Baelle Press Bande 5, im Buch "Frozen Rail 5" (SFA-Teil 3, Uebung 10a).
 * Gemessen am Bild der Uebung (32 Pixel je Diamant laengs, 30,5 quer):
 * fuenfzehn Kugeln fest an der Bande, alle auf Diamanten - oben auf 1, 3,
 * 5, 7 (12,7 / 37,7 / 62,7 / 87,3), unten auf 1, 2, 3, 5, 6, 7 (12,5 /
 * 25,0 / 37,7 / 62,5 / 74,8 / 87,1), rechts auf 1, 2, 3 der kurzen Bande
 * (12,7 / 25,0 / 37,7), links auf 1 und 3 (12,7 / 37,7). Der Weisse auf dem
 * Mittelpunkt. Das Bild zeigt als Beispiel die Kugel unten auf Diamant 7
 * an der Bande entlang in die Ecke unten rechts; sie ist hier die 1, die
 * uebrigen folgen gegen den Uhrzeigersinn.
 */
const PRESS_FUENF: readonly Point[] = [
  ...[7, 6, 5, 3, 2, 1].map((d) => ({ x: d * DIA, y: R })),
  ...[1, 2, 3].map((d) => ({ x: TABLE.length - R, y: d * DIA })),
  ...[7, 5, 3, 1].map((d) => ({ x: d * DIA, y: TABLE.width - R })),
  ...[3, 1].map((d) => ({ x: R, y: d * DIA })),
]

/** Treffpunkt des Weissen an Kugel 1: an der Bande entlang, Kugel und Bande zugleich. */
const PRESS_FUENF_TREFFPUNKT: Point = { x: 7 * DIA - TABLE.ballDiameter, y: R }

const PRESS_BANDE_5: LayoutSpec = {
  slug: 'press-bande-5',
  level: 'B',
  since: 93,
  name: 'Bälle Press Bande 5',
  description:
    'Fünfzehn Kugeln liegen fest an der Bande, alle auf Diamanten: vier oben, sechs unten, ' +
    'drei an der rechten und zwei an der linken kurzen Bande. Der Weiße startet auf dem ' +
    'Mittelpunkt. Alle fünfzehn in beliebiger Reihenfolge direkt in die vier Ecktaschen ' +
    'versenken.',
  balls: [
    { id: 'w', kind: 'cue', x: TABLE.length / 2, y: TABLE.width / 2 },
    ...PRESS_FUENF.map((k, i) => ({ id: `o${i + 1}`, kind: 'object' as const, number: i + 1, ...k })),
  ],
  // Das Beispiel aus dem Bild: Kugel 1 an der unteren Bande entlang in die
  // Ecke unten rechts. Reihenfolge und Ecke waehlt sonst der Spieler.
  paths: [
    { id: 'weiss', ballId: 'w', role: 'cue', segments: [{ to: PRESS_FUENF_TREFFPUNKT }] },
    {
      id: 'tasche1',
      ballId: 'o1',
      role: 'object',
      segments: [{ to: { x: pocketAimPoint(POCKET_BY_ID.br).x, y: R } }],
    },
  ],
  fields: [],
  countMax: 15,
  skills: ['position'],
  shotType: 'position',
  difficulty: 6,
  // Kein Tempo vorgegeben. Die Kugeln liegen rund um den ganzen Tisch.
  speed: 2.5,
  coachNotes:
    'Kein Ball in Hand: der Weiße startet auf dem Mittelpunkt, danach wird jeder Stoß von dort ' +
    'gespielt, wo er liegen bleibt. Die Reihenfolge ist beliebig; jede Kugel muss direkt in ' +
    'eine der Ecktaschen an ihrer Bande fallen. ' +
    'Keine Bandenbälle, keine Kombinationen, und der Weiße darf keine unbeteiligte Kugel ' +
    'berühren – sonst ist die Aufnahme zu Ende, und eine dabei versenkte Kugel zählt nicht ' +
    'mehr. Erlaubt sind Vorbande und Sprungstoß. Fällt der Weiße, ist die Aufnahme ebenfalls ' +
    'zu Ende, und die dabei versenkte Kugel zählt nicht. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünfzehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder mit allen Kugeln und dem Weißen auf dem Mittelpunkt. ' +
    'Eine Kugel fest an der Bande fällt nur, wenn der Weiße Kugel und Bande etwa zugleich ' +
    'trifft. ' +
    'Drei Durchgänge á bis zu 15 Kugeln. Den Zielwert setzt der SFA-Teil.',
}

/**
 * Baelle Press Bande 6, im Buch "Frozen Rail 6" (SFA-Teil 3, Uebung 10b).
 * Gemessen am Bild der Uebung (32 Pixel je Diamant laengs, 30,75 quer):
 * zwoelf Kugeln fest an der Bande auf Diamanten - oben 1, 6, 5, 2 auf 1, 3,
 * 5, 7 (12,7 / 37,7 / 62,5 / 87,3), unten 4, 8, 7, 3 ebenso (13,1 / 37,7 /
 * 62,7 / 87,7), links 10 und 9 auf 3 und 1 der kurzen Bande (37,4 / 12,4),
 * rechts 11 und 12 (38,2 / 13,0) - und drei auf der Laengsmitte: 14, 15, 13
 * bei 37,7 / 50,2 / 62,7 (25,2). Gespielt wird mit Ball in Hand; der Kreis
 * mit Fragezeichen neben Kugel 1 (27,7 / 45,1) schlaegt vor, wo der Weisse
 * fuer die 1 liegen kann. Dort liegt er hier, mit dem Weg der 1 an der
 * oberen Bande entlang in die Ecke oben links.
 */
const PRESS_BANDE_SECHS: Record<number, Point> = {
  1: { x: DIA, y: TABLE.width - R },
  2: { x: 7 * DIA, y: TABLE.width - R },
  3: { x: 7 * DIA, y: R },
  4: { x: DIA, y: R },
  5: { x: 5 * DIA, y: TABLE.width - R },
  6: { x: 3 * DIA, y: TABLE.width - R },
  7: { x: 5 * DIA, y: R },
  8: { x: 3 * DIA, y: R },
  9: { x: R, y: DIA },
  10: { x: R, y: 3 * DIA },
  11: { x: TABLE.length - R, y: 3 * DIA },
  12: { x: TABLE.length - R, y: DIA },
  13: { x: 5 * DIA, y: TABLE.width / 2 },
  14: { x: 3 * DIA, y: TABLE.width / 2 },
  15: { x: TABLE.length / 2, y: TABLE.width / 2 },
}

/** Treffpunkt des Weissen an Kugel 1: an der Bande entlang, Kugel und Bande zugleich. */
const PRESS_SECHS_TREFFPUNKT: Point = { x: DIA + TABLE.ballDiameter, y: TABLE.width - R }

const PRESS_BANDE_6: LayoutSpec = {
  slug: 'press-bande-6',
  level: 'B',
  since: 94,
  name: 'Bälle Press Bande 6',
  description:
    'Zwölf Kugeln liegen fest an der Bande auf Diamanten, drei weitere auf der Längsmitte. ' +
    'Mit Ball in Hand alle fünfzehn der Reihe nach direkt versenken, von 1 bis 15. Das Bild ' +
    'zeigt einen Vorschlag, wo der Weiße für die 1 liegen kann.',
  balls: [
    { id: 'w', kind: 'cue', x: 27.7, y: 45.1 },
    ...Array.from({ length: 15 }, (_, i) => ({
      id: `o${i + 1}`,
      kind: 'object' as const,
      number: i + 1,
      ...PRESS_BANDE_SECHS[i + 1]!,
    })),
  ],
  paths: [
    { id: 'weiss', ballId: 'w', role: 'cue', segments: [{ to: PRESS_SECHS_TREFFPUNKT }] },
    {
      id: 'tasche1',
      ballId: 'o1',
      role: 'object',
      segments: [{ to: { x: pocketAimPoint(POCKET_BY_ID.tl).x, y: TABLE.width - R } }],
    },
  ],
  fields: [],
  countMax: 15,
  skills: ['position'],
  shotType: 'position',
  difficulty: 7,
  // Kein Tempo vorgegeben. Die Kugeln liegen rund um den ganzen Tisch.
  speed: 2.5,
  coachNotes:
    'Start mit Ball in Hand. Die Reihenfolge ist einzuhalten: 1 bis 15, jede direkt versenkt. ' +
    'Keine Bandenbälle, keine Kombinationen, und der Weiße darf keine unbeteiligte Kugel ' +
    'berühren – sonst ist die Aufnahme zu Ende, und eine dabei versenkte Kugel zählt nicht ' +
    'mehr. Erlaubt sind Vorbande und Sprungstoß. Fällt der Weiße, ist die Aufnahme ebenfalls ' +
    'zu Ende, und die dabei versenkte Kugel zählt nicht. ' +
    'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünfzehn je Durchgang. Jeder ' +
    'Durchgang beginnt wieder mit allen Kugeln und Ball in Hand. Hoher Anspruch. ' +
    'Drei Durchgänge á bis zu 15 Kugeln. Den Zielwert setzt der SFA-Teil.',
}

/**
 * Zugball-Dosierung (Technik-Level 3, "Draw Shot Dosage"). Gemessen am
 * Buchbild (2,4 Pixel je Zoll, an den Diamanten geeicht): Kugel 1 bei
 * 13,75 / 3,9, der Weisse gut einen Diamanten rechts dahinter bei 27,3 /
 * 4,4. Die Kugel geht mit leichtem Schnitt in die Ecke unten links, der
 * Weisse laeuft mit Zugball nach rechts zurueck in sechs Zonen. Jede Zone ist
 * zwei Kugelbreiten breit, die Mitten auf Diamant 3 bis 7 und bei 96 dicht
 * vor der rechten Bande. Unten beginnen sie eine Kugelbreite ueber der Bande,
 * oben enden sie an der schraegen gestrichelten Linie des Bildes: gemessen
 * 14,5 / 16,4 / 18,0 / 20,7 / 23,0 / 23,0. Je weiter der Rueckweg, desto
 * groesser die Zone, weil der Weisse beim Schnitt nach oben abweicht.
 * Der Pfeil mit Fragezeichen im Bild: Der Weisse darf auf der Senkrechten bis
 * an die Schraege verlegt werden (gestrichelter Kreis bei 27,3 / 12,6).
 */
const ZUG_DOSIS_MITTEN = [3 * DIA, 4 * DIA, 5 * DIA, 6 * DIA, 7 * DIA, 96]
const ZUG_DOSIS_OBEN = [14.5, 16.5, 18, 20.75, 23, 23]
const ZUG_DOSIS_KUGEL: Point = { x: 13.75, y: 3.9 }
const ZUG_DOSIS_WEISS: Point = { x: 27.3, y: 4.4 }

const ZUGBALL_DOSIERUNG: LayoutSpec = {
  slug: 'zugball-dosierung',
  level: 'B',
  since: 95,
  name: 'Zugball-Dosierung',
  description:
    'Kugel 1 liegt knapp vier Zoll vor der unteren Bande, kurz rechts von Diamant 1, und geht ' +
    'in die Ecke unten links. Der Weiße liegt gut einen Diamanten weiter rechts dahinter. Mit ' +
    'Zugball läuft er nach rechts zurück – sechsmal, jedes Mal in die nächste Zone. Die Zonen ' +
    'liegen auf Diamant 3 bis 7 und dicht vor der rechten Bande und werden nach rechts höher.',
  balls: [
    { id: 'w', kind: 'cue', ...ZUG_DOSIS_WEISS },
    { id: 'o1', kind: 'object', number: 1, ...ZUG_DOSIS_KUGEL },
  ],
  paths: [
    {
      id: 'weiss',
      ballId: 'w',
      role: 'cue',
      segments: [
        { to: ghostBall(ZUG_DOSIS_KUGEL, pocketAimPoint(POCKET_BY_ID.bl)) },
        // Zurueck bis in Zone 6, wie im Bild knapp ueber der Stosslinie.
        { to: { x: ZUG_DOSIS_MITTEN[5]!, y: 6 } },
      ],
    },
    { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: pocketAimPoint(POCKET_BY_ID.bl) }] },
  ],
  fields: ZUG_DOSIS_MITTEN.map((mitte, i) => ({
    id: `zone${i + 1}`,
    x: mitte - TABLE.ballDiameter,
    y: TABLE.ballDiameter,
    w: 2 * TABLE.ballDiameter,
    h: ZUG_DOSIS_OBEN[i]! - TABLE.ballDiameter,
    label: String(i + 1),
  })),
  countMax: 6,
  skills: ['draw'],
  shotType: 'position',
  difficulty: 6,
  // Kein Tempo vorgegeben. Bis Zone 6 laeuft der Weisse rund 80 Zoll zurueck.
  speed: 3,
  coachNotes:
    'Kugel 1 und den Weißen wie gezeichnet aufsetzen; vor jedem Stoß liegen beide wieder an ' +
    'ihrem Platz. Der Weiße darf auf der Senkrechten nach oben verlegt werden, bis gut acht ' +
    'Zoll über seinen Punkt – je höher, desto stärker der Schnitt. ' +
    'Ein Durchgang sind sechs Stöße mit Zugball: der erste in Zone 1, der zweite in Zone 2 und ' +
    'so weiter bis Zone 6. Jeder Stoß zählt einen Punkt, wenn die Kugel in die Ecke unten ' +
    'links fällt und die Mitte des Weißen danach in der richtigen Zone liegt – wie im Billard ' +
    'üblich entscheidet die Mitte über drinnen und draußen. Höchstens 6 Punkte je Durchgang. ' +
    'Die Frage dahinter: Wie viele Zugbälle lassen sich genau dosieren? Deutlich unterhalb ' +
    'der Mitte treffen, ohne Effet zur Seite; die Weite kommt aus dem Tempo. ' +
    'Fünf Durchgänge á 6 Stöße. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
}

/**
 * Ueber die Bande (Technik-Level 3, im Buch "Bank shot drill 2"). Gemessen
 * am Buchbild (2,57 Pixel je Zoll, an den Bandenkanten geeicht): zehn Kugeln
 * auf der Laengsmitte, je 6 Zoll auseinander und spiegelgleich zur
 * Tischmitte - links bei 14,0 / 20,0 / 26,0 / 32,0 / 38,05, rechts bei 62,3
 * / 68,2 / 74,1 / 80,2 / 86,3. Gezaehlt wird von der Mitte nach aussen, damit
 * die Beispielkugel des Bildes die 1 ist: Sie laeuft ueber die obere Bande
 * in die Mitteltasche unten. Das Buch zeichnet den Bandenpunkt bei 44,0; der
 * gerade Spiegelweg in die Tasche trifft die Bande gut zwei Zoll weiter
 * links, und dem folgt die Zeichnung hier. Der Weisse liegt da, wo ihn
 * das Buch zeichnet (38,1 / 16,4), ein Beispiel, denn gestartet wird mit
 * Ball in Hand; nach dem Treffer laeuft er nach links unten weg (Pfeilspitze
 * bei 29,0 / 15,7).
 */
const UEBER_BANDE_ABSTAENDE = [12, 18, 24, 30, 36]
const UEBER_BANDE_KUGELN: Ball[] = [
  ...UEBER_BANDE_ABSTAENDE.map((a, i) => standardKugel(i + 1, TABLE.length / 2 - a, TABLE.width / 2)),
  ...UEBER_BANDE_ABSTAENDE.map((a, i) => standardKugel(i + 6, TABLE.length / 2 + a, TABLE.width / 2)),
]

/** Wo Kugel 1 die obere Bande trifft, um zurueck in die Mitteltasche unten zu laufen. */
function ueberBandePunkt(): Point {
  const k = UEBER_BANDE_KUGELN[0]!
  const ziel = grossZiel('bm')
  const bande = TABLE.width - R
  const spiegel = { x: ziel.x, y: 2 * bande - ziel.y }
  const t = (bande - k.y) / (spiegel.y - k.y)
  return { x: k.x + (spiegel.x - k.x) * t, y: bande }
}

const UEBER_DIE_BANDE: LayoutSpec = {
  slug: 'ueber-die-bande',
  level: 'B',
  since: 96,
  name: 'Über die Bande',
  description:
    'Zehn Kugeln liegen auf der Längsmitte, je fünf links und rechts der Tischmitte, 6 Zoll ' +
    'auseinander. Mit Ball in Hand alle zehn über die Bande versenken, jede angesagt, in ' +
    'beliebiger Reihenfolge und in jede Tasche – mit so wenigen Stößen wie möglich. Das Bild ' +
    'zeigt ein Beispiel: die Kugel 1 über die obere Bande in die Mitteltasche unten.',
  balls: [{ id: 'w', kind: 'cue', x: 38.1, y: 16.4 }, ...UEBER_BANDE_KUGELN],
  paths: [
    {
      id: 'weg1',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(UEBER_BANDE_KUGELN[0]!, ueberBandePunkt()) }, { to: { x: 29, y: 15.7 } }],
    },
    {
      id: 'bande1',
      ballId: 'o1',
      role: 'object',
      segments: [{ to: ueberBandePunkt(), rail: true }, { to: grossZiel('bm') }],
    },
  ],
  fields: [],
  // Zehn Kugeln und bis zu zehn gesparte Stoesse.
  countMax: 20,
  skills: ['bank'],
  shotType: 'bank',
  difficulty: 7,
  speed: 3,
  coachNotes:
    'Start mit Ball in Hand. Reihenfolge und Tasche sind frei, aber nur angesagte Bandenbälle ' +
    'zählen; eine falsch versenkte Kugel wird wieder aufgesetzt. Andere Objektkugeln zu ' +
    'berühren ist erlaubt. Gezählt werden die Stöße, die für alle zehn nötig sind; nach 20 ' +
    'Stößen ist die Aufnahme zu Ende. ' +
    'Punkte je Durchgang: jede angesagt über die Bande versenkte Kugel zählt einen Punkt, dazu ' +
    'jeder der 20 Stöße, der übrig bleibt. Alle zehn mit 10 Stößen sind 20 Punkte, alle zehn ' +
    'mit 14 Stößen 16 Punkte, nur sieben Kugeln in 20 Stößen 7 Punkte. ' +
    'Wer über die Bande noch ungeübt ist, nimmt vor jedem Stoß Ball in Hand. ' +
    'Fünf Durchgänge á bis zu 20 Stöße. Nach dem Durchgang eintragen, wie viele Punkte er ' +
    'gebracht hat.',
}

/**
 * Spot on the Wall ("Punkt an der Wand", Workout Banden-Systeme): je fuenf
 * Weisse, die ueber dieselbe Folge von Banden in dieselbe Ecktasche laufen.
 * Gerechnet ist mit einer Bande, die genau spiegelt: Dann gehen alle
 * Ziellinien durch das Spiegelbild der Tasche hinter der ersten Bande - den
 * Punkt an der Wand. Eine echte Bande spiegelt nicht genau; der Hinweis
 * sagt deshalb, den eigenen Punkt mit einem Probestoss zu suchen.
 */
type SpotBande = 'oben' | 'unten' | 'links' | 'rechts'

/** Spiegelt einen Punkt an der Linie, auf der die Kugelmitte an der Bande liegt. */
function spotSpiegel(p: Point, bande: SpotBande): Point {
  if (bande === 'oben') return { x: p.x, y: 2 * (TABLE.width - R) - p.y }
  if (bande === 'unten') return { x: p.x, y: 2 * R - p.y }
  if (bande === 'rechts') return { x: 2 * (TABLE.length - R) - p.x, y: p.y }
  return { x: 2 * R - p.x, y: p.y }
}

/** Der Punkt an der Wand: die Tasche, an den Banden von hinten nach vorn gespiegelt. */
function spotPunkt(ziel: Point, banden: SpotBande[]): Point {
  return banden.reduceRight(spotSpiegel, ziel)
}

/** Die Bandenpunkte von `start` aus, der Reihe nach, und zuletzt die Tasche. */
function spotBahn(start: Point, ziel: Point, banden: SpotBande[]): Point[] {
  const punkte: Point[] = []
  let p = start
  let bild = spotPunkt(ziel, banden)
  for (const bande of banden) {
    const t =
      bande === 'oben' || bande === 'unten'
        ? ((bande === 'oben' ? TABLE.width - R : R) - p.y) / (bild.y - p.y)
        : ((bande === 'rechts' ? TABLE.length - R : R) - p.x) / (bild.x - p.x)
    p = { x: p.x + (bild.x - p.x) * t, y: p.y + (bild.y - p.y) * t }
    punkte.push(p)
    bild = spotSpiegel(bild, bande)
  }
  return [...punkte, ziel]
}

interface SpotKick {
  banden: SpotBande[]
  tasche: PocketId
  starts: Point[]
}

const SPOT_KICKS: SpotKick[] = [
  {
    banden: ['oben'],
    tasche: 'bl',
    starts: [3, 4, 5, 6, 7].map((n) => ({ x: n * DIA, y: DIA / 2 })),
  },
  {
    banden: ['oben', 'rechts'],
    tasche: 'bl',
    starts: [
      { x: DIA, y: 2 * DIA },
      { x: DIA, y: 3 * DIA },
      { x: 2 * DIA, y: 2 * DIA },
      { x: 2 * DIA, y: 3 * DIA },
      { x: 3 * DIA, y: 3 * DIA },
    ],
  },
  {
    banden: ['oben', 'rechts', 'unten'],
    tasche: 'tl',
    starts: [
      { x: DIA, y: DIA },
      { x: DIA, y: 2 * DIA },
      { x: 2 * DIA, y: DIA },
      { x: 2 * DIA, y: 2 * DIA },
      { x: 3 * DIA, y: DIA },
    ],
  },
]

const SPOT_TEXTE = [
  {
    description:
      'Fünf Weiße liegen einen halben Diamanten vor der unteren Bande, auf Diamant 3 bis 7. ' +
      'Jede läuft über die obere Bande in die Ecke unten links. Gezielt wird nicht auf die ' +
      'Bande, sondern auf einen festen Punkt dahinter im Raum – den Punkt an der Wand.',
    weg: 'über die obere Bande in die Ecke unten links',
    abstand:
      'Bei einer Bande liegt er etwa eine Tischbreite hinter der oberen Bande, über der Ecke ' +
      'oben links; hier schneiden sich die Linien fast genau in einem Punkt.',
    speed: 2,
    difficulty: 6,
  },
  {
    description:
      'Fünf Weiße liegen in der linken Tischhälfte. Jede läuft erst an die obere Bande, dann ' +
      'an die rechte kurze und von dort quer in die Ecke unten links. Gezielt wird auf einen ' +
      'festen Punkt im Raum hinter der oberen Bande – den Punkt an der Wand.',
    weg: 'über die obere und die rechte Bande in die Ecke unten links',
    abstand:
      'Bei zwei Banden liegt er weit draußen, etwa 1 bis 1,5 Tischlängen hinter der ersten ' +
      'Bande, rechts oben über dem Tisch.',
    speed: 3,
    difficulty: 7,
  },
  {
    description:
      'Fünf Weiße liegen in der linken Tischhälfte. Jede läuft über drei Banden – oben, rechts, ' +
      'unten – in die Ecke oben links. Gezielt wird auf einen festen Punkt im Raum hinter der ' +
      'oberen Bande – den Punkt an der Wand.',
    weg: 'über die obere, die rechte und die untere Bande in die Ecke oben links',
    abstand:
      'Bei drei Banden liegt er etwa 0,75 bis 1,5 Tischbreiten hinter der ersten Bande; das ' +
      'ist eine Näherung, aber eine sehr zuverlässige.',
    speed: 3.5,
    difficulty: 8,
  },
]

function spotSpec(k: SpotKick, i: number): LayoutSpec {
  const n = k.banden.length
  const ziel = pocketAimPoint(POCKET_BY_ID[k.tasche])
  const text = SPOT_TEXTE[i]!
  return {
    slug: `spot-on-the-wall-${n}`,
    level: 'C',
    since: 97,
    name: `Spot on the Wall – ${n} ${n === 1 ? 'Bande' : 'Banden'}`,
    description: text.description,
    balls: k.starts.map((p, j) => ({ id: `w${j + 1}`, kind: 'cue' as const, mark: j + 1, ...p })),
    paths: k.starts.map((p, j) => {
      const bahn = spotBahn(p, ziel, k.banden)
      return {
        id: `kick${j + 1}`,
        ballId: `w${j + 1}`,
        role: 'cue' as const,
        segments: bahn.map((to, m) => (m < bahn.length - 1 ? { to, rail: true } : { to })),
      }
    }),
    fields: [],
    countMax: 5,
    skills: ['kick'],
    shotType: 'kick',
    difficulty: text.difficulty,
    speed: text.speed,
    coachNotes:
      'Die Idee: Die Ziellinien verschiedener Bandenwege in dieselbe Ecke laufen hinter der ' +
      'ersten Bande eng zusammen. Wer diesen Punkt kennt – eine Marke an der Wand, ein Stuhl, ' +
      'ein Lichtschalter –, zielt von fast überall auf ihn und braucht keine Diamanten zu ' +
      'rechnen. ' +
      `Den Punkt finden: Von einer der Stellen einen Probestoß ${text.weg} spielen, bis die ` +
      'Weiße fällt, und die Linie vom Weißen über den Bandenpunkt hinaus in den Raum ' +
      'verlängern. Wo sie einen festen Gegenstand trifft, ist der Punkt. ' +
      `${text.abstand} ` +
      'Dann von allen fünf Stellen auf diesen Punkt zielen, immer mit demselben Tempo und ' +
      'leichtem Laufeffet – Tempo und Effet verändern den Abprallwinkel. Die Zeichnung rechnet ' +
      'mit einer Bande, die genau spiegelt; der echte Punkt liegt etwas anders, darum zählt ' +
      'der eigene Probestoß. ' +
      'Ein Durchgang sind die fünf Stöße. Jede Weiße, die in die Ecke fällt, zählt einen ' +
      'Punkt, höchstens 5 je Durchgang.',
  }
}

const SPOT_ON_THE_WALL: LayoutSpec[] = SPOT_KICKS.map(spotSpec)

/**
 * Positionsuebung (Technik-Level 0): die 9 in die Mitteltasche oben, der
 * Weisse danach durch eine von acht Luecken. Gemessen am Bild (8,5 Pixel je
 * Zoll, an den Diamanten geeicht): die 9 bei 48,9 / 34,1, der Weisse bei
 * 50,3 / 22,6. Kugel 2 bis 6 auf der Diamantlinie 2 bei 46,7 / 36,0 / 25,5 /
 * 14,8 / 3,7 - hier gleichmaessig 10,75 Zoll auseinander -, Kugel 1 und 7
 * auf Diamant 3 bei 46,8 und 3,7. Die acht Luecken: Mitteltasche oben bis 1,
 * 1-2, 2-3, 3-4, 4-5, 5-6, 6-7 und 7 bis Mitteltasche unten; die Wege des
 * Weissen enden jeweils mitten in der Luecke, auf der Linie der Kugeln.
 * Die 9 bekommt order 1: Sie ist die angespielte Kugel, die anderen
 * begrenzen nur den Weg.
 */
const LUECKEN_Y = [0, 1, 2, 3, 4].map((k) => 3.75 + 10.75 * k)
const LUECKEN_NEUN: Point = { x: 48.9, y: 34.1 }
const LUECKEN_ZIELE: Point[] = [
  { x: 43.75, y: LUECKEN_Y[4]! },
  { x: 2.5 * DIA, y: LUECKEN_Y[4]! },
  { x: 2 * DIA, y: (LUECKEN_Y[4]! + LUECKEN_Y[3]!) / 2 },
  { x: 2 * DIA, y: (LUECKEN_Y[3]! + LUECKEN_Y[2]!) / 2 },
  { x: 2 * DIA, y: (LUECKEN_Y[2]! + LUECKEN_Y[1]!) / 2 },
  { x: 2 * DIA, y: (LUECKEN_Y[1]! + LUECKEN_Y[0]!) / 2 },
  { x: 2.5 * DIA, y: LUECKEN_Y[0]! },
  { x: 43.75, y: LUECKEN_Y[0]! },
]

const POSITIONSUEBUNG_LUECKEN: LayoutSpec = {
  slug: 'positionsuebung-luecken',
  level: 'B',
  since: 98,
  name: 'Positionsübung',
  description:
    'Die 9 liegt knapp unter der Mitteltasche oben und geht in diese Tasche, der Weiße liegt ' +
    'knapp einen Diamanten darunter. Sieben Kugeln links davon bilden acht Lücken: fünf auf ' +
    'der Diamantlinie 2, je eine oben und unten auf Diamant 3. Nach jedem Treffer soll der ' +
    'Weiße durch die nächste Lücke laufen, ohne eine Kugel zu berühren.',
  balls: [
    { id: 'w', kind: 'cue', x: 50.3, y: 22.6 },
    { id: 'o9', kind: 'object', number: 9, order: 1, ...LUECKEN_NEUN },
    standardKugel(1, 3 * DIA, LUECKEN_Y[4]!),
    ...[2, 3, 4, 5, 6].map((nr, i) => standardKugel(nr, 2 * DIA, LUECKEN_Y[4 - i]!)),
    standardKugel(7, 3 * DIA, LUECKEN_Y[0]!),
  ],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: ghostBall(LUECKEN_NEUN, grossZiel('tm')) }] },
    { id: 'tasche9', ballId: 'o9', role: 'object', segments: [{ to: grossZiel('tm') }] },
    ...LUECKEN_ZIELE.map((to, i) => ({
      id: `luecke${i + 1}`,
      ballId: null,
      from: ghostBall(LUECKEN_NEUN, grossZiel('tm')),
      role: 'cue' as const,
      segments: [{ to }],
    })),
  ],
  fields: [],
  countMax: 8,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  // Bis in die Luecken unten laeuft der Weisse rund 35 Zoll.
  speed: 2.5,
  coachNotes:
    'Die 9 und den Weißen vor jedem Stoß wie gezeichnet aufsetzen. Ein Durchgang sind acht ' +
    'Stöße, einer je Lücke, der Reihe nach: Mitteltasche oben bis 1, 1–2, 2–3, 3–4, 4–5, 5–6, ' +
    '6–7 und 7 bis Mitteltasche unten. ' +
    'Jeder Stoß zählt einen Punkt, wenn die 9 in die Mitteltasche oben fällt und der Weiße ' +
    'danach durch die richtige Lücke läuft, ohne eine Kugel zu berühren. Höchstens 8 Punkte ' +
    'je Durchgang. ' +
    'Die oberen Lücken brauchen Nachlauf und Effet, die seitlichen einen Stoppball mit Effet, ' +
    'die unteren einen Rückläufer. ' +
    'Drei Durchgänge á 8 Stöße. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
}

/**
 * Positionsuebung Nach- und Ruecklaeufer a und b (Technik-Level 0).
 * Gemessen an beiden Bildern (9,44 Pixel je Zoll, an den Diamanten
 * geeicht): Kugel 1 bei 3,4 / 31,9, der Weisse bei 6,7 / 12,6. Die
 * Zielkugeln 2 bis 8 auf Diamant 1 bis 7 (gemessen 25,2 / 37,6 / 62,6 /
 * 75,05 / 87,8), bei a an der unteren Bande (gemessen y 2,4 bis 2,7), bei b
 * an der oberen (47,5 bis 47,9). So zeichnen diese Bilder eine Kugel, die
 * fest an der Bande liegt (siehe Positionsuebung Winkel, gestrichelte
 * Kugel bei 3,0) - seit 0.115.1 liegen sie deshalb fest daran. Die 1 geht jedes Mal in die Ecke oben links; der
 * Weisse laeuft bei a mit Ruecklaeufer, bei b mit Nachlaeufer der Reihe nach
 * an die 2 bis 8. Gezeichnet sind wie im Bild die Wege zur 2 und zur 3. Die
 * senkrechte Linie auf Diamant 2 begrenzt das Kopffeld: Links davon wird der
 * Weisse frei aufgesetzt.
 */
const NACH_RUECK_KUGEL: Point = { x: 3.4, y: 31.9 }

function nachRueckSpec(teil: 'a' | 'b'): LayoutSpec {
  const zielY = teil === 'a' ? UNTEN : OBEN
  const ziele = [2, 3, 4, 5, 6, 7, 8].map((nr) => standardKugel(nr, (nr - 1) * DIA, zielY))
  const treffpunkt = ghostBall(NACH_RUECK_KUGEL, pocketAimPoint(POCKET_BY_ID.tl))
  const anlauf = (k: Point): Point => {
    const d = Math.hypot(treffpunkt.x - k.x, treffpunkt.y - k.y)
    return {
      x: k.x + ((treffpunkt.x - k.x) * TABLE.ballDiameter) / d,
      y: k.y + ((treffpunkt.y - k.y) * TABLE.ballDiameter) / d,
    }
  }
  const art = teil === 'a' ? 'Rückläufer' : 'Nachläufer'
  const bande = teil === 'a' ? 'unteren' : 'oberen'
  return {
    slug: `nach-rueck-laeufer-${teil}`,
    level: 'B',
    since: 99,
    name: `Positionsübung Nach- und Rückläufer ${teil}`,
    description:
      'Kugel 1 liegt gut eine Kugelbreite vor der linken Bande und geht jedes Mal in die Ecke ' +
      `oben links. Sieben Kugeln, 2 bis 8, liegen fest an der ${bande} Bande auf Diamant 1 ` +
      'bis 7. ' +
      `Mit ${art} soll der Weiße danach der Reihe nach die 2, die 3 und so weiter bis zur 8 ` +
      'treffen.',
    balls: [
      { id: 'w', kind: 'cue', x: 6.7, y: 12.6 },
      standardKugel(1, NACH_RUECK_KUGEL.x, NACH_RUECK_KUGEL.y),
      ...ziele,
    ],
    paths: [
      { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: treffpunkt }] },
      { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: pocketAimPoint(POCKET_BY_ID.tl) }] },
      ...ziele.slice(0, 2).map((k) => ({
        id: `ziel${k.number}`,
        ballId: null,
        from: treffpunkt,
        role: 'cue' as const,
        segments: [{ to: anlauf(k) }],
      })),
    ],
    fields: [],
    countMax: 7,
    skills: [teil === 'a' ? 'draw' : 'follow', 'position'],
    shotType: 'position',
    difficulty: 5,
    speed: 2.5,
    coachNotes:
      'Den Weißen vor jedem Stoß links der Linie durch Diamant 2 frei aufsetzen – je weiter ' +
      'die Zielkugel rechts liegt, desto stärker muss die 1 geschnitten werden. Die 1 liegt ' +
      'vor jedem Stoß wieder auf ihrem Punkt. ' +
      `Ein Durchgang sind sieben Stöße mit ${art}: der erste an die 2, der zweite an die 3 ` +
      'und so weiter bis zur 8. Jeder Stoß zählt einen Punkt, wenn die 1 in die Ecke oben ' +
      'links fällt und der Weiße danach die richtige Zielkugel berührt. Höchstens 7 Punkte je ' +
      'Durchgang. ' +
      (teil === 'a'
        ? 'Deutlich unterhalb der Mitte treffen; die Weite kommt aus dem Tempo. '
        : 'Oberhalb der Mitte treffen; die Weite kommt aus dem Tempo. ') +
      'Drei Durchgänge á 7 Stöße. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  }
}

const NACH_RUECK_LAEUFER: LayoutSpec[] = [nachRueckSpec('a'), nachRueckSpec('b')]

/**
 * Positionsuebung Winkel a und b (Technik-Level 0). Gemessen am Bild (8,48
 * Pixel je Zoll, an den Diamanten geeicht): Die 11 auf Diamant 2 unten, eine
 * Kugelbreite vor der Bande - die gestrichelte Kugel darunter liegt fest an
 * der Bande (gemessen y 3,0, so zeichnet das Bild "fest"). Der Weisse fest an
 * der unteren Bande bei 42,45. Die 11 geht in die Ecke unten links, der
 * Weisse danach an eine Zielkugel. Teil a: 3, 2, 1, 4, 5 auf der Laengsmitte
 * bei 12,7 / 18,9 / 25,2 / 31,4 / 37,3 - hier im Abstand eines halben
 * Diamanten. Teil b an der oberen Bande: 7, 6, 9 auf Diamant 1 bis 3 (12,6 /
 * 24,9 / 37,4, gemessen y 47,6 bis 47,8: fest), die 8 in der Muendung der
 * Ecke oben links (3,1 / 47,2), die 10 in der Muendung der Mitteltasche
 * (49,4 / 47,3). Die 11 bekommt order 1: Sie ist die angespielte Kugel.
 */
const WINKEL_ELF = standardKugel(11, 2 * DIA, R + TABLE.ballDiameter, 1)
const WINKEL_TREFFPUNKT = ghostBall(WINKEL_ELF, pocketAimPoint(POCKET_BY_ID.bl))

function positionWinkelSpec(teil: 'a' | 'b'): LayoutSpec {
  const ziele: Ball[] =
    teil === 'a'
      ? [
          standardKugel(1, 2 * DIA, TABLE.width / 2),
          standardKugel(2, 1.5 * DIA, TABLE.width / 2),
          standardKugel(3, DIA, TABLE.width / 2),
          standardKugel(4, 2.5 * DIA, TABLE.width / 2),
          standardKugel(5, 3 * DIA, TABLE.width / 2),
        ]
      : [
          standardKugel(6, 2 * DIA, OBEN),
          standardKugel(7, DIA, OBEN),
          { id: 'o8', kind: 'object', number: 8, ...POCKET_BY_ID.tl.center },
          standardKugel(9, 3 * DIA, OBEN),
          standardKugel(10, TABLE.length / 2, OBEN),
        ]
  const anlauf = (k: Point): Point => {
    const d = Math.hypot(WINKEL_TREFFPUNKT.x - k.x, WINKEL_TREFFPUNKT.y - k.y)
    return {
      x: k.x + ((WINKEL_TREFFPUNKT.x - k.x) * TABLE.ballDiameter) / d,
      y: k.y + ((WINKEL_TREFFPUNKT.y - k.y) * TABLE.ballDiameter) / d,
    }
  }
  const erste = teil === 'a' ? 1 : 6
  return {
    slug: `positionsuebung-winkel-${teil}`,
    level: 'B',
    since: 100,
    name: `Positionsübung Winkel ${teil}`,
    description:
      'Die 11 liegt auf Diamant 2 eine Kugelbreite vor der unteren Bande und geht in die Ecke ' +
      'unten links; der Weiße liegt fest an derselben Bande, gut einen Diamanten weiter rechts. ' +
      (teil === 'a'
        ? 'Fünf Kugeln, 1 bis 5, liegen auf der Längsmitte zwischen Diamant 1 und 3. '
        : 'Fünf Kugeln, 6 bis 10, liegen an der oberen Bande, von der Ecke oben links bis zur ' +
          'Mitteltasche. ') +
      'Nach jedem Treffer soll der Weiße die nächste von ihnen berühren.',
    balls: [
      { id: 'w', kind: 'cue', x: 42.5, y: R },
      { ...WINKEL_ELF, order: 1 },
      ...ziele,
    ],
    paths: [
      { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: WINKEL_TREFFPUNKT }] },
      { id: 'tasche11', ballId: 'o11', role: 'object', segments: [{ to: pocketAimPoint(POCKET_BY_ID.bl) }] },
      ...ziele.map((k) => ({
        id: `ziel${k.number}`,
        ballId: null,
        from: WINKEL_TREFFPUNKT,
        role: 'cue' as const,
        segments: [{ to: anlauf(k) }],
      })),
    ],
    fields: [],
    countMax: 5,
    skills: ['position', 'sidespin'],
    shotType: 'position',
    difficulty: 5,
    speed: 2.5,
    coachNotes:
      'Die 11 und den Weißen vor jedem Stoß wie gezeichnet aufsetzen; der Weiße liegt immer ' +
      'an derselben Stelle, die Richtung danach kommt nur aus Effet und Tempo. ' +
      `Ein Durchgang sind fünf Stöße, der Reihe nach je einer auf die ${erste} bis ${erste + 4}. ` +
      'Jeder Stoß zählt einen Punkt, wenn die 11 in die Ecke unten links fällt und der Weiße ' +
      'danach die richtige Zielkugel berührt. Höchstens 5 Punkte je Durchgang. ' +
      'Drei Durchgänge á 5 Stöße. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  }
}

const POSITIONSUEBUNG_WINKEL: LayoutSpec[] = [positionWinkelSpec('a'), positionWinkelSpec('b')]

/**
 * Halbkreis Mitteltasche a und b (Technik-Level 0). Gemessen am Bild (10,29
 * Pixel je Zoll, an den Diamanten geeicht): Teil a 1 bis 8 auf einem
 * Halbkreis, der sich zur oberen Mitteltasche oeffnet, der Weisse bei
 * 31,4 / 37,9. Teil b 9 bis 15 auf einem Bogen zur unteren Mitteltasche;
 * das Bild zeigt nur den oberen Weissen, fuer b liegt er gespiegelt unten.
 */
const HALBKREIS: Record<'a' | 'b', [number, number, number][]> = {
  a: [
    [1, 38.9, 41.6],
    [2, 40.5, 37.3],
    [3, 43.2, 33.8],
    [4, 47.2, 32.1],
    [5, 52.0, 31.8],
    [6, 55.8, 34.3],
    [7, 58.0, 37.8],
    [8, 59.3, 41.3],
  ],
  b: [
    [9, 40.4, 7.9],
    [10, 42.9, 11.7],
    [11, 46.3, 14.4],
    [12, 50.6, 16.1],
    [13, 55.1, 14.5],
    [14, 58.4, 11.5],
    [15, 60.3, 7.8],
  ],
}

function halbkreisSpec(teil: 'a' | 'b'): LayoutSpec {
  const kugeln = HALBKREIS[teil].map(([nr, x, y]) => standardKugel(nr, x, y))
  const tasche = teil === 'a' ? 'tm' : 'bm'
  const erste = kugeln[0]!
  const letzte = kugeln.at(-1)!
  const oben = teil === 'a' ? 'oberen' : 'unteren'
  return {
    slug: `halbkreis-mitteltasche-${teil}`,
    level: 'B',
    since: 102,
    name: `Halbkreis Mitteltasche ${teil}`,
    description:
      `${kugeln.length} Kugeln, ${erste.number} bis ${letzte.number}, liegen auf einem Bogen, der ` +
      `sich zur ${oben} Mitteltasche öffnet. Alle der Reihe nach in diese Mitteltasche spielen; ` +
      'gestoßen wird von dort, wo der Weiße liegen bleibt.',
    balls: [{ id: 'w', kind: 'cue', x: 31.4, y: teil === 'a' ? 37.9 : 12.1 }, ...kugeln],
    paths: [
      { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: ghostBall(erste, grossZiel(tasche)) }] },
      {
        id: `tasche${erste.number}`,
        ballId: erste.id,
        role: 'object',
        segments: [{ to: grossZiel(tasche) }],
      },
    ],
    fields: [],
    countMax: kugeln.length,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    speed: 2,
    coachNotes:
      'Der erste Stoß kommt von der gezeichneten Stelle, danach wird jeder Stoß von dort ' +
      `gespielt, wo der Weiße liegen bleibt. Die Kugeln der Reihe nach spielen, ${erste.number} ` +
      `bis ${letzte.number}, jede in die ${oben} Mitteltasche. ` +
      `Jede so versenkte Kugel zählt einen Punkt, höchstens ${kugeln.length} je Durchgang. ` +
      'Ein Fehlstoß beendet den Durchgang, schon erzielte Punkte bleiben stehen: die Kugel ' +
      'fällt nicht oder in eine andere Tasche, der Weiße trifft zuerst eine andere Kugel, oder ' +
      'er fällt. ' +
      'Worum es geht: den Weißen mit kleinen Wegen so legen, dass die nächste Kugel einen ' +
      'leichten Winkel zur Mitteltasche behält. ' +
      `Drei Durchgänge á ${kugeln.length} Kugeln. Nach dem Durchgang eintragen, wie viele ` +
      'Punkte er gebracht hat.',
  }
}

const HALBKREIS_MITTELTASCHE: LayoutSpec[] = [halbkreisSpec('a'), halbkreisSpec('b')]

/**
 * Mal-System kurze Bande (Banden-Systeme). Startwert x Zielwert = Treffpunkt
 * an der linken kurzen Bande. Startwert an der rechten kurzen Bande, 1 bis 4
 * von oben nach unten (4 ist die Ecke unten rechts). Zielwert an der oberen
 * Bande: Mitteltasche 3, Ecke oben rechts 5. Treffpunkt: 10 je Diamant von
 * oben. Gemessen am Bild (10,76 Pixel je Zoll, an den Diamanten geeicht):
 * die beiden Wege aus der Ecke treffen die linke Bande bei y 35,2 (System 12:
 * 35,0) und 24,4 (System 20: 25,0). Fuer die Ecke stimmt das System genau mit
 * der Spiegelung, fuer die Mitteltasche liegt es 0,4 bis 1,7 Zoll hoeher - die
 * Zeichnung folgt dem System, wie das Bild. Je Startwert ein Weisser, einen
 * Diamanten vor der rechten Bande auf der Linie vom Start- zum Treffpunkt.
 */
function malSystemSpec(ziel: 'ecke' | 'mitteltasche'): LayoutSpec {
  const wert = ziel === 'ecke' ? 5 : 3
  const tasche = ziel === 'ecke' ? pocketAimPoint(POCKET_BY_ID.tr) : grossZiel('tm')
  const starts = [1, 2, 3, 4]
  const linie = starts.map((v) => {
    const start = { x: TABLE.length, y: TABLE.width - v * DIA }
    const bande = { x: R, y: TABLE.width - (v * wert * DIA) / 10 }
    const t = (TABLE.length - (TABLE.length - DIA)) / (start.x - bande.x)
    return { weiss: { x: TABLE.length - DIA, y: start.y + (bande.y - start.y) * t }, bande }
  })
  const name = ziel === 'ecke' ? 'Ecke' : 'Mitteltasche'
  const zielText = ziel === 'ecke' ? 'die Ecke oben rechts' : 'die Mitteltasche oben'
  return {
    slug: `mal-system-kurze-bande-${ziel}`,
    level: 'C',
    since: 103,
    name: `Mal-System kurze Bande – ${name}`,
    description:
      'Vier Weiße liegen einen Diamanten vor der rechten kurzen Bande. Jede läuft über die ' +
      `linke kurze Bande in ${zielText}. Den Treffpunkt an der Bande liefert eine ` +
      'Multiplikation: Startwert mal Zielwert.',
    balls: linie.map(({ weiss }, j) => ({ id: `w${j + 1}`, kind: 'cue' as const, mark: j + 1, ...weiss })),
    paths: linie.map(({ bande }, j) => ({
      id: `kick${j + 1}`,
      ballId: `w${j + 1}`,
      role: 'cue' as const,
      segments: [{ to: bande, rail: true }, { to: tasche }],
    })),
    fields: [],
    countMax: 4,
    skills: ['kick'],
    shotType: 'kick',
    difficulty: ziel === 'ecke' ? 6 : 7,
    speed: 2.5,
    coachNotes:
      'Die Regel: Startwert × Zielwert = Treffpunkt an der linken kurzen Bande. ' +
      'Startwert an der rechten kurzen Bande, von oben 1, 2, 3 und 4 in der Ecke unten rechts. ' +
      'Zielwert an der oberen Bande: 0 in der Ecke oben links, 1 und 2 auf Diamant 1 und 2, ' +
      '2,5 auf Diamant 3, 3 in der Mitteltasche, 3,5 / 4 / 4,5 auf Diamant 5 bis 7, 5 in der ' +
      'Ecke oben rechts. Treffpunkt an der linken Bande: 10 je Diamant von oben, 20 in der Mitte. ' +
      'Beispiele: aus der Ecke (4) in die Mitteltasche (3) auf 12, in die Ecke oben rechts (5) ' +
      'auf 20. ' +
      `Hier: Weiße 1 bis 4 liegen auf der Linie von Startwert 1 bis 4 zum Treffpunkt ` +
      `${starts.map((v) => v * wert).join(', ')}. Ruhiges Tempo, ohne Seiteneffet. ` +
      'Ein Durchgang sind die vier Stöße. Jede Weiße, die in die Zieltasche fällt, zählt einen ' +
      'Punkt, höchstens 4 je Durchgang.',
  }
}

const MAL_SYSTEM: LayoutSpec[] = [malSystemSpec('ecke'), malSystemSpec('mitteltasche')]

/**
 * 2-Minuten-Challenge (Technik-Level 0). Gemessen am Bild (7,54 Pixel je
 * Zoll, an den Diamanten geeicht): 1, 3, 4 und 6 je gut einen halben
 * Diamanten vor beiden Banden in den vier Ecken, 2 und 5 vor den
 * Mitteltaschen unten und oben, der Weisse bei 87,0 / 14,0. Die App misst
 * keine Zeit; die zwei Minuten nimmt der Spieler mit einer eigenen Uhr.
 */
const ZWEI_MINUTEN_EINS = standardKugel(1, 93.3, 44.0)

const ZWEI_MINUTEN: LayoutSpec = {
  slug: 'zwei-minuten-challenge',
  level: 'B',
  since: 104,
  name: '2-Minuten-Challenge',
  description:
    'Sechs Kugeln liegen verteilt auf dem Tisch: vier vor den Ecken, zwei vor den ' +
    'Mitteltaschen. In zwei Minuten der Reihe nach von 1 bis 6 versenken, die Tasche ist frei. ' +
    'Gestoßen wird von dort, wo der Weiße liegen bleibt.',
  balls: [
    { id: 'w', kind: 'cue', x: 87.0, y: 14.0 },
    ZWEI_MINUTEN_EINS,
    standardKugel(2, 50.3, 5.6),
    standardKugel(3, 6.2, 44.1),
    standardKugel(4, 6.4, 5.7),
    standardKugel(5, 50.4, 45.2),
    standardKugel(6, 93.9, 6.0),
  ],
  paths: [
    {
      id: 'weg',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: ghostBall(ZWEI_MINUTEN_EINS, pocketAimPoint(POCKET_BY_ID.tr)) }],
    },
    { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: pocketAimPoint(POCKET_BY_ID.tr) }] },
  ],
  fields: [],
  countMax: 6,
  skills: ['position'],
  shotType: 'position',
  difficulty: 5,
  speed: 2.5,
  coachNotes:
    'Die Zeit mit einer eigenen Uhr nehmen, zum Beispiel mit dem Handy: Sie läuft mit dem ' +
    'ersten Stoß. Der erste Stoß kommt von der gezeichneten Stelle, danach wird jeder Stoß ' +
    'von dort gespielt, wo der Weiße liegen bleibt. Die Kugeln der Reihe nach spielen, 1 bis ' +
    '6, in eine beliebige Tasche. ' +
    'Ein Fehlstoß kostet nur Zeit: Die Kugel bleibt liegen, wo sie hingerollt ist, und wird ' +
    'weitergespielt. Fällt der Weiße, geht es mit Ball in Hand weiter. ' +
    'Jede Kugel, die in den zwei Minuten der Reihe nach fällt, zählt einen Punkt, höchstens 6 ' +
    'je Durchgang. ' +
    'Worum es geht: zügig spielen, ohne die Stellung für die nächste Kugel aus dem Blick zu ' +
    'verlieren. ' +
    'Drei Durchgänge. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
}

/**
 * Safe hinter die 9 (Safe-Sicherheitsspiel, Uebung 1.0). Gemessen am Bild
 * (11,0 Pixel je Zoll, an den Diamanten geeicht): der Weisse bei 21,5 /
 * 32,9, die 8 bei 17,5 / 35,95, die 9 bei 11,45 / 38,15. Der Weisse laeuft
 * im Bild bis 13,4 / 37,1 und beruehrt dort die 9. Auf dieser Linie trifft
 * er die 8 mit 0,87 Zoll Versatz (23 Grad Schnitt); die 8 laeuft daraus mit
 * Steigung 1,19 nach links oben (Pfeil im Bild 1,10), spiegelt an der oberen
 * Bande bei x 6,7 und bleibt bei y 43 nahe der linken Bande liegen. Vom
 * ruhenden Weissen aus liegt die 9 dann 0,05 Zoll neben der Linie zur 8.
 */
const SAFE_WEISS: Point = { x: 21.5, y: 32.9 }
const SAFE_ACHT = standardKugel(8, 17.5, 35.95)
const SAFE_NEUN = standardKugel(9, 11.45, 38.15)
const SAFE_WEISS_ENDE: Point = { x: 13.4, y: 37.1 }

/** Wo der Weisse auf dem Weg zu seiner Endlage die 8 trifft. */
function safeTreffpunkt(): Point {
  const dx = SAFE_WEISS_ENDE.x - SAFE_WEISS.x
  const dy = SAFE_WEISS_ENDE.y - SAFE_WEISS.y
  const l = Math.hypot(dx, dy)
  const ux = dx / l
  const uy = dy / l
  const vx = SAFE_ACHT.x - SAFE_WEISS.x
  const vy = SAFE_ACHT.y - SAFE_WEISS.y
  const versatz = vx * uy - vy * ux
  const t = vx * ux + vy * uy - Math.sqrt(TABLE.ballDiameter ** 2 - versatz ** 2)
  return { x: SAFE_WEISS.x + t * ux, y: SAFE_WEISS.y + t * uy }
}

const SAFE_TREFFPUNKT = safeTreffpunkt()
const SAFE_BANDE: Point = (() => {
  const dx = SAFE_ACHT.x - SAFE_TREFFPUNKT.x
  const dy = SAFE_ACHT.y - SAFE_TREFFPUNKT.y
  const oben = TABLE.width - R
  return { x: SAFE_ACHT.x + (dx * (oben - SAFE_ACHT.y)) / dy, y: oben }
})()
const SAFE_ACHT_ENDE: Point = (() => {
  const dx = SAFE_ACHT.x - SAFE_TREFFPUNKT.x
  const dy = SAFE_ACHT.y - SAFE_TREFFPUNKT.y
  const y = 43
  return { x: SAFE_BANDE.x + (dx * (SAFE_BANDE.y - y)) / dy, y }
})()

const SAFE_HINTER_DIE_9: LayoutSpec = {
  slug: 'safe-hinter-die-9',
  level: 'C',
  since: 105,
  name: 'Safe hinter die 9',
  description:
    'Die 8 und die 9 liegen links oben, der Weiße schräg dahinter. Die 8 dünn anspielen: Sie ' +
    'läuft über die obere Bande hinter die 9, der Weiße bleibt dicht an der 9 liegen. Danach ' +
    'ist die 8 vom Weißen aus nicht mehr direkt anzuspielen.',
  balls: [{ id: 'w', kind: 'cue', ...SAFE_WEISS }, SAFE_ACHT, SAFE_NEUN],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: SAFE_TREFFPUNKT }, { to: SAFE_WEISS_ENDE }] },
    {
      id: 'acht',
      ballId: 'o8',
      role: 'object',
      segments: [{ to: SAFE_BANDE, rail: true }, { to: SAFE_ACHT_ENDE }],
    },
  ],
  fields: [
    {
      id: 'weiss',
      x: SAFE_WEISS_ENDE.x - TABLE.ballDiameter,
      y: SAFE_WEISS_ENDE.y - TABLE.ballDiameter,
      w: 2 * TABLE.ballDiameter,
      h: 2 * TABLE.ballDiameter,
      label: '',
      thinFrame: true,
    },
    {
      id: 'acht',
      x: SAFE_ACHT_ENDE.x - R,
      y: SAFE_ACHT_ENDE.y - TABLE.ballDiameter,
      w: 2 * TABLE.ballDiameter,
      h: 2 * TABLE.ballDiameter,
      label: '',
      thinFrame: true,
    },
  ],
  countMax: 10,
  skills: ['safety', 'position'],
  shotType: 'safety',
  difficulty: 6,
  speed: 1.5,
  coachNotes:
    'Kein Einlochen: Ziel ist, dass der Gegner die 8 nicht direkt anspielen kann. Die 8 dünn ' +
    'links anspielen, mit wenig Tempo. Sie läuft an die obere Bande und von dort zurück hinter ' +
    'die 9; ohne die Bande käme sie nicht dahinter. Der Weiße läuft nach dem Treffer weiter ' +
    'und soll dicht an der 9 liegen bleiben. ' +
    'Ein Durchgang sind fünf Stöße aus derselben Lage, je Stoß bis zu 2 Punkte: 1 Punkt, wenn ' +
    'der Weiße höchstens eine Kugelbreite von der 9 entfernt liegt, und 1 Punkt, wenn die 8 ' +
    'vom Weißen aus nicht direkt anzuspielen ist, weil die 9 sie verdeckt. Fällt eine Kugel, ' +
    'zählt der Stoß nichts. Höchstens 10 Punkte je Durchgang. ' +
    'Drei Durchgänge. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
}

/**
 * Safe ueber drei Banden (Safe-Sicherheitsspiel, Uebung 2.0). Gemessen am
 * Bild (9,75 Pixel je Zoll, an den Diamanten geeicht; die Linien als
 * Geraden an die gelben Pixel angepasst): der Weisse bei 31,74 / 25,46, die 8
 * bei 67,44 / 3,65, die 9 bei 60,0 / 4,42. Stoppball voll auf die 8: Der
 * Weisse bleibt am Treffpunkt stehen, die 8 laeuft in Stossrichtung an die
 * untere Bande. Die weiteren Bandenpunkte sind NICHT gespiegelt, sondern wie
 * im Bild gezeichnet: rechts bei y 18,9 (gemessen 19,2 und 18,6), oben bei
 * x 65 (63,7 und 66,4), dann bis 16,45 / 3,7. Gespiegelt kaeme die 8 oben bei
 * 48 an, in der Mitteltasche, und liefe an die linke Bande bei y 20 - nicht
 * hinter die 9. Ob sie am Tisch so laeuft wie gezeichnet, zeigt erst der
 * Tisch.
 */
const DREI_BANDEN_WEISS: Point = { x: 31.74, y: 25.46 }
const DREI_BANDEN_ACHT = standardKugel(8, 67.44, 3.65)
const DREI_BANDEN_NEUN = standardKugel(9, 60.0, 4.42)
const DREI_BANDEN_RICHTUNG = (() => {
  const dx = DREI_BANDEN_ACHT.x - DREI_BANDEN_WEISS.x
  const dy = DREI_BANDEN_ACHT.y - DREI_BANDEN_WEISS.y
  const l = Math.hypot(dx, dy)
  return { x: dx / l, y: dy / l }
})()
const DREI_BANDEN_STOPP: Point = {
  x: DREI_BANDEN_ACHT.x - DREI_BANDEN_RICHTUNG.x * TABLE.ballDiameter,
  y: DREI_BANDEN_ACHT.y - DREI_BANDEN_RICHTUNG.y * TABLE.ballDiameter,
}
const DREI_BANDEN_UNTEN: Point = {
  x: DREI_BANDEN_ACHT.x + (DREI_BANDEN_RICHTUNG.x * (R - DREI_BANDEN_ACHT.y)) / DREI_BANDEN_RICHTUNG.y,
  y: R,
}
const DREI_BANDEN_ENDE: Point = { x: 16.45, y: 3.7 }

const SAFE_UEBER_DREI_BANDEN: LayoutSpec = {
  slug: 'safe-ueber-drei-banden',
  level: 'C',
  since: 106,
  name: 'Safe über drei Banden',
  description:
    'Die 8 und die 9 liegen dicht nebeneinander vor der unteren Bande. Mit einem Stoppball ' +
    'voll auf die 8: Der Weiße bleibt neben der 9 stehen, die 8 läuft über die untere, die ' +
    'rechte und die obere Bande nach links unten. Danach liegt sie hinter der 9 und ist vom ' +
    'Weißen aus nicht mehr direkt anzuspielen.',
  balls: [{ id: 'w', kind: 'cue', ...DREI_BANDEN_WEISS }, DREI_BANDEN_ACHT, DREI_BANDEN_NEUN],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DREI_BANDEN_STOPP }] },
    {
      id: 'acht',
      ballId: 'o8',
      role: 'object',
      segments: [
        { to: DREI_BANDEN_UNTEN, rail: true },
        { to: { x: TABLE.length - R, y: 18.9 }, rail: true },
        { to: { x: 65, y: TABLE.width - R }, rail: true },
        { to: DREI_BANDEN_ENDE },
      ],
    },
  ],
  fields: [
    {
      id: 'weiss',
      x: DREI_BANDEN_STOPP.x - TABLE.ballDiameter,
      y: DREI_BANDEN_STOPP.y - TABLE.ballDiameter,
      w: 2 * TABLE.ballDiameter,
      h: 2 * TABLE.ballDiameter,
      label: '',
      thinFrame: true,
    },
    {
      id: 'acht',
      x: DREI_BANDEN_ENDE.x - DIA / 2,
      y: DREI_BANDEN_ENDE.y - TABLE.ballDiameter,
      w: DIA,
      h: 2 * TABLE.ballDiameter,
      label: '',
      thinFrame: true,
    },
  ],
  countMax: 10,
  skills: ['safety', 'stun'],
  shotType: 'safety',
  difficulty: 7,
  speed: 3,
  coachNotes:
    'Kein Einlochen: Ziel ist, dass der Gegner die 8 nicht direkt anspielen kann. Die 8 voll ' +
    'treffen, mit einem Stoppball – etwas unterhalb der Mitte, so viel Tempo, dass die 8 drei ' +
    'Banden schafft. Der Weiße bleibt am Treffpunkt stehen, direkt rechts neben der 9; die 8 ' +
    'läuft unten, rechts und oben an die Bande und kommt links unten zur Ruhe. Weil die 9 so ' +
    'dicht am Weißen liegt, verdeckt sie fast die ganze linke untere Tischhälfte; das Feld dort ' +
    'zeigt nur die gezeichnete Endlage. Die Bandenpunkte sind wie im Bild gezeichnet; mit genau ' +
    'gespiegelten Winkeln käme die 8 oben an der Mitteltasche an, darum am Tisch prüfen. ' +
    'Ein Durchgang sind fünf Stöße aus derselben Lage, je Stoß bis zu 2 Punkte: 1 Punkt, wenn ' +
    'der Weiße höchstens eine Kugelbreite vom Treffpunkt entfernt stehen bleibt, und 1 Punkt, ' +
    'wenn die 8 vom Weißen aus nicht direkt anzuspielen ist. Fällt eine Kugel, zählt der Stoß ' +
    'nichts. Höchstens 10 Punkte je Durchgang. ' +
    'Drei Durchgänge. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
}

/**
 * Safe-Endlos: Bande gegen Bande (Safe-Sicherheitsspiel, Uebung 3.0).
 * Gemessen am Bild (10,89 Pixel je Zoll, an den Diamanten geeicht; Linien als
 * Geraden an die Pixel angepasst): die 8 bei 2,72 / 19,63, 1,6 Zoll vor der
 * linken Bande, der Weisse bei 51,56 / 18,58. Von rechts getroffen laeuft die
 * 8 zuerst in die linke Bande und erst von dort nach rechts oben - der gelbe
 * Pfeil im Bild laesst diesen kurzen Weg weg. Er verlaesst die Bande unter
 * 57,6 Grad; dazu gehoert ein Schnitt von 57,6 Grad (die gezeichnete
 * Stosslinie, 1,25 Zoll unter der 8, gaebe 34 Grad und oben x 43 statt 20).
 * Damit trifft die 8 oben bei x 18,1 (Bild 20,2), der Weisse die linke Bande
 * bei y 16,0 (Bild 16,2) und gespiegelt die untere bei x 24,5.
 */
const ENDLOS_SAFE_WEISS: Point = { x: 51.56, y: 18.58 }
const ENDLOS_SAFE_ACHT = standardKugel(8, 2.72, 19.63)
const ENDLOS_SAFE_SCHNITT = (57.6 * Math.PI) / 180
/** Laufrichtung der 8 nach dem Treffer: nach links oben, in die linke Bande. */
const ENDLOS_SAFE_RICHTUNG: Point = { x: -Math.cos(ENDLOS_SAFE_SCHNITT), y: Math.sin(ENDLOS_SAFE_SCHNITT) }
const ENDLOS_SAFE_TREFFPUNKT: Point = {
  x: ENDLOS_SAFE_ACHT.x - TABLE.ballDiameter * ENDLOS_SAFE_RICHTUNG.x,
  y: ENDLOS_SAFE_ACHT.y - TABLE.ballDiameter * ENDLOS_SAFE_RICHTUNG.y,
}
const ENDLOS_SAFE_ACHT_LINKS: Point = {
  x: R,
  y: ENDLOS_SAFE_ACHT.y + ((ENDLOS_SAFE_ACHT.x - R) / -ENDLOS_SAFE_RICHTUNG.x) * ENDLOS_SAFE_RICHTUNG.y,
}
const ENDLOS_SAFE_ACHT_OBEN: Point = {
  x: R + ((TABLE.width - R - ENDLOS_SAFE_ACHT_LINKS.y) / ENDLOS_SAFE_RICHTUNG.y) * -ENDLOS_SAFE_RICHTUNG.x,
  y: TABLE.width - R,
}
/** Der Weisse laeuft nach dem Treffer quer zur 8 weiter, nach links unten. */
const ENDLOS_SAFE_WEISS_RICHTUNG: Point = (() => {
  const dx = ENDLOS_SAFE_TREFFPUNKT.x - ENDLOS_SAFE_WEISS.x
  const dy = ENDLOS_SAFE_TREFFPUNKT.y - ENDLOS_SAFE_WEISS.y
  const l = Math.hypot(dx, dy)
  const n = ENDLOS_SAFE_RICHTUNG
  const p = (dx / l) * n.x + (dy / l) * n.y
  const tx = dx / l - p * n.x
  const ty = dy / l - p * n.y
  const lt = Math.hypot(tx, ty)
  return { x: tx / lt, y: ty / lt }
})()
const ENDLOS_SAFE_WEISS_LINKS: Point = {
  x: R,
  y:
    ENDLOS_SAFE_TREFFPUNKT.y +
    ((ENDLOS_SAFE_TREFFPUNKT.x - R) / -ENDLOS_SAFE_WEISS_RICHTUNG.x) * ENDLOS_SAFE_WEISS_RICHTUNG.y,
}
const ENDLOS_SAFE_WEISS_UNTEN: Point = {
  x: R + ((ENDLOS_SAFE_WEISS_LINKS.y - R) / -ENDLOS_SAFE_WEISS_RICHTUNG.y) * -ENDLOS_SAFE_WEISS_RICHTUNG.x,
  y: R,
}
/** "An der Bande": hoechstens eine Kugelbreite Luft zwischen Kugel und Bande. */
const AN_DER_BANDE = R + TABLE.ballDiameter

const SAFE_ENDLOS: LayoutSpec = {
  slug: 'safe-endlos-bande-gegen-bande',
  level: 'C',
  since: 107,
  name: 'Safe-Endlos: Bande gegen Bande',
  description:
    'Die 8 liegt dicht vor der linken Bande, der Weiße in der Tischmitte. Die 8 so anspielen, ' +
    'dass danach beide an einer Bande liegen, an einander gegenüberliegenden – hier die 8 oben, ' +
    'der Weiße unten. Dann geht es von dort aus weiter, immer wieder Bande gegen Bande.',
  balls: [{ id: 'w', kind: 'cue', ...ENDLOS_SAFE_WEISS }, ENDLOS_SAFE_ACHT],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: ENDLOS_SAFE_TREFFPUNKT }] },
    // Der Lauf nach dem Treffer ist ein eigener Weg: Eine Bande im Weg des
    // Weissen nimmt die Pruefung im Baukasten sonst als Anlauf vor dem Treffer.
    {
      id: 'weiss-danach',
      ballId: null,
      from: ENDLOS_SAFE_TREFFPUNKT,
      role: 'cue',
      segments: [{ to: ENDLOS_SAFE_WEISS_LINKS, rail: true }, { to: ENDLOS_SAFE_WEISS_UNTEN }],
    },
    {
      id: 'acht',
      ballId: 'o8',
      role: 'object',
      segments: [{ to: ENDLOS_SAFE_ACHT_LINKS, rail: true }, { to: ENDLOS_SAFE_ACHT_OBEN }],
    },
  ],
  fields: [
    {
      id: 'acht',
      x: ENDLOS_SAFE_ACHT_OBEN.x - DIA,
      y: TABLE.width - AN_DER_BANDE,
      w: 2 * DIA,
      h: AN_DER_BANDE,
      label: '',
      thinFrame: true,
    },
    {
      id: 'weiss',
      x: ENDLOS_SAFE_WEISS_UNTEN.x - DIA,
      y: 0,
      w: 2 * DIA,
      h: AN_DER_BANDE,
      label: '',
      thinFrame: true,
    },
  ],
  countMax: 10,
  skills: ['safety', 'rail'],
  shotType: 'safety',
  difficulty: 6,
  speed: 2.5,
  coachNotes:
    'Kein Einlochen: Nach jedem Stoß sollen die 8 und der Weiße an einander gegenüberliegenden ' +
    'Banden liegen – oben und unten oder links und rechts –, so weit auseinander wie möglich. ' +
    'Der erste Stoß kommt aus der gezeichneten Lage: die 8 knapp unterhalb ihrer Mitte ' +
    'anspielen, gut halb geschnitten. Sie läuft zuerst in die linke Bande und von dort an die ' +
    'obere, der Weiße über die linke Bande an die untere. Danach wird jeder Stoß von dort ' +
    'gespielt, wo die beiden liegen geblieben sind. Die Felder zeigen nur den ersten Stoß; ' +
    'danach zählt jede gegenüberliegende Bande. ' +
    'Ein Stoß gelingt, wenn der Weiße zuerst die 8 trifft, keine Kugel fällt und beide ' +
    'höchstens eine Kugelbreite von ihrer Bande entfernt liegen. Jeder gelungene Stoß zählt ' +
    'einen Punkt; der erste Fehlstoß beendet den Durchgang, schon erzielte Punkte bleiben ' +
    'stehen. Höchstens 10 Punkte je Durchgang. ' +
    'Drei Durchgänge. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
}

/**
 * Safe-Uebungen nach dem PDF "BU Exam VI - Safety Challenge" (Nr. 1 bis 5),
 * im Workout Safe-Sicherheitsspiel Uebung 4.0 bis 8.0. Gemessen an den
 * Bildern aus dem PDF (1651 x 919 Pixel, 14,6 Pixel je Zoll; Nr. 4 1499 x 834,
 * 13,3 Pixel je Zoll; an den Diamantlinien geeicht), Kugeln per Pixel, die
 * Knickpunkte der Wege am Bild abgelesen (etwa 0,4 Zoll genau). Die
 * Bandenpunkte sind wie gezeichnet, nicht gespiegelt. In jedem Bild liegt
 * die Sperrkugel auf der Sichtlinie zwischen dem Weissen und der Kugel, die
 * der Gegner anspielen muss.
 */
const DR_OBEN = TABLE.width - R
const DR_RECHTS = TABLE.length - R

/** Feld um eine Endlage: zwei Kugelbreiten, ganz auf dem Tisch, ohne Aufschrift. */
function endlageFeld(id: string, p: Point): TargetField {
  const d = TABLE.ballDiameter
  return {
    id,
    x: Math.min(Math.max(p.x - d, 0), TABLE.length - 2 * d),
    y: Math.min(Math.max(p.y - d, 0), TABLE.width - 2 * d),
    w: 2 * d,
    h: 2 * d,
    label: '',
    thinFrame: true,
  }
}

/** Geisterball: wo der Weisse steht, wenn er die Kugel Richtung `ziel` schickt. */
function drGeist(k: Point, ziel: Point): Point {
  const dx = ziel.x - k.x
  const dy = ziel.y - k.y
  const l = Math.hypot(dx, dy)
  return { x: k.x - (dx / l) * TABLE.ballDiameter, y: k.y - (dy / l) * TABLE.ballDiameter }
}

const DR_WERTUNG =
  'Ein Durchgang sind fünf Stöße aus derselben Lage, je Stoß bis zu 2 Punkte: 1 Punkt, wenn ' +
  'der Weiße im Feld seiner Endlage liegen bleibt, und 1 Punkt, wenn der Gegner die Kugel, ' +
  'die er spielen müsste, nicht direkt anspielen kann. Fällt eine Kugel, zählt der Stoß ' +
  'nichts. Höchstens 10 Punkte je Durchgang. ' +
  'Drei Durchgänge. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.'

// Nr. 1 - Stop and hide (9-Ball)
const DR1_SIEBEN = standardKugel(7, 74.89, 37.47)
const DR1_OBEN: Point = (() => {
  const w = { x: 79.5, y: 29.73 }
  const dx = DR1_SIEBEN.x - w.x
  const dy = DR1_SIEBEN.y - w.y
  return { x: DR1_SIEBEN.x + (dx * (DR_OBEN - DR1_SIEBEN.y)) / dy, y: DR_OBEN }
})()
const DR1_GEIST = drGeist(DR1_SIEBEN, DR1_OBEN)
const DR1_ENDE: Point = { x: 13.83, y: 20.13 }

const SAFE_STOPPEN_UND_VERSTECKEN: LayoutSpec = {
  slug: 'safe-stoppen-und-verstecken',
  spinMark: { x: 75, y: 18.75 },
  level: 'C',
  since: 109,
  name: 'Stoppen und verstecken',
  description:
    'Die 7 und die 9 liegen rechts oben dicht beieinander, der Weiße schräg darunter. Mit einem ' +
    'Stoppball voll auf die 7: Der Weiße bleibt neben der 9 stehen, die 7 läuft über die obere ' +
    'und die untere Bande nach links. Danach verdeckt die 9 die 7.',
  balls: [{ id: 'w', kind: 'cue', x: 79.5, y: 29.73 }, DR1_SIEBEN, standardKugel(9, 73.42, 34.34)],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR1_GEIST }] },
    {
      id: 'sieben',
      ballId: 'o7',
      role: 'object',
      segments: [{ to: DR1_OBEN, rail: true }, { to: { x: 29.83, y: R }, rail: true }, { to: DR1_ENDE }],
    },
  ],
  fields: [endlageFeld('weiss', DR1_GEIST), endlageFeld('sieben', DR1_ENDE)],
  countMax: 10,
  skills: ['safety', 'stun'],
  shotType: 'safety',
  difficulty: 6,
  speed: 3,
  coachNotes:
    'Kein Einlochen. Die 7 voll in der Mitte treffen, als Stoppball: Der Weiße bleibt dort ' +
    'stehen, wo er die 7 trifft, direkt neben der 9. Genug Tempo, dass die 7 über zwei Banden ' +
    'weit nach links läuft. ' +
    DR_WERTUNG,
}

// Nr. 2 - Two-way, three-rail bank and hide (9-Ball)
const DR2_SIEBEN = standardKugel(7, 22.07, 47.4)
const DR2_OBEN: Point = { x: 19.64, y: DR_OBEN }
const DR2_GEIST = drGeist(DR2_SIEBEN, DR2_OBEN)
const DR2_ENDE: Point = { x: 97.38, y: 47.23 }

const SAFE_DREI_BANDEN_ZWEI_WEGE: LayoutSpec = {
  slug: 'safe-drei-banden-zwei-wege',
  spinMark: { x: 50, y: 43.75 },
  level: 'C',
  since: 109,
  name: 'Drei Banden in zwei Richtungen',
  description:
    'Die 7 und die 9 liegen links oben an der Bande, der Weiße schräg davor. Die 7 fast voll ' +
    'treffen: Sie läuft über die obere, die linke und die untere Bande bis vor die Ecke oben ' +
    'rechts, der Weiße bleibt zwischen 7 und 9 stehen. Fällt die 7, ist das der beste Ausgang; ' +
    'sonst verdeckt die 9 sie.',
  balls: [
    { id: 'w', kind: 'cue', x: 36.16, y: 36.98 },
    DR2_SIEBEN,
    standardKugel(9, 27.37, 46.75),
    standardKugel(8, 1.29, 7.79),
  ],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR2_GEIST }] },
    {
      id: 'sieben',
      ballId: 'o7',
      role: 'object',
      segments: [
        { to: DR2_OBEN, rail: true },
        { to: { x: R, y: 36.16 }, rail: true },
        { to: { x: 29.08, y: R }, rail: true },
        { to: DR2_ENDE },
      ],
    },
  ],
  fields: [endlageFeld('weiss', DR2_GEIST), endlageFeld('sieben', DR2_ENDE)],
  countMax: 10,
  skills: ['safety', 'bank'],
  shotType: 'safety',
  difficulty: 7,
  speed: 3.5,
  coachNotes:
    'Zwei Wege in einem Stoß: Die 7 kann über drei Banden in die Ecke oben rechts fallen – ' +
    'tut sie es nicht, liegt sie weit weg und hinter der 9. Die 7 fast voll treffen, mit ' +
    'Mitte; der Weiße bleibt dicht an der 7 stehen. Fällt die 7 in die Ecke, zählt der Stoß ' +
    'beide Punkte. ' +
    DR_WERTUNG.replace('Fällt eine Kugel, zählt der Stoß nichts. ', 'Fällt eine andere Kugel, zählt der Stoß nichts. '),
}

// Nr. 3 - Roll up and snuggle (9-Ball)
const DR3_SIEBEN = standardKugel(7, 44.12, 42.66)
const DR3_NEUN = standardKugel(9, 36.87, 41.7)
const DR3_ENDE: Point = { x: 24.23, y: 48.54 }
const DR3_GEIST = drGeist(DR3_SIEBEN, DR3_ENDE)
/** Der Weisse rollt bis an die 9: gemessen 2,40 Zoll von ihrer Mitte, hier beruehrend. */
const DR3_WEISS_ENDE: Point = (() => {
  const dx = 39.27 - DR3_NEUN.x
  const dy = 41.59 - DR3_NEUN.y
  const l = Math.hypot(dx, dy)
  return { x: DR3_NEUN.x + (dx / l) * TABLE.ballDiameter, y: DR3_NEUN.y + (dy / l) * TABLE.ballDiameter }
})()

const SAFE_ANROLLEN_UND_ANSCHMIEGEN: LayoutSpec = {
  slug: 'safe-anrollen-und-anschmiegen',
  spin: { x: 0, y: 0.42 },
  spinMark: { x: 50, y: 25 },
  level: 'C',
  since: 109,
  name: 'Anrollen und anschmiegen',
  description:
    'Weiß, 7 und 9 liegen fast in einer Reihe vor der oberen Bande. Die 7 knapp neben der ' +
    'Mitte treffen, mit Nachlauf und wenig Tempo: Sie läuft nach links oben, der Weiße rollt ' +
    'hinterher und bleibt an der 9 liegen. Danach verdeckt die 9 die 7.',
  balls: [{ id: 'w', kind: 'cue', x: 51.88, y: 40.94 }, DR3_SIEBEN, DR3_NEUN],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR3_GEIST }, { to: DR3_WEISS_ENDE }] },
    { id: 'sieben', ballId: 'o7', role: 'object', segments: [{ to: DR3_ENDE }] },
  ],
  fields: [endlageFeld('weiss', DR3_WEISS_ENDE), endlageFeld('sieben', DR3_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 5,
  speed: 1.5,
  coachNotes:
    'Kein Einlochen. Oberhalb der Mitte treffen, ganz weich: Der Weiße rollt der 7 nach und ' +
    'kommt an der 9 zur Ruhe, die 7 läuft bis vor die obere Bande links. Zu viel Tempo, und ' +
    'der Weiße stößt die 9 weg. ' +
    DR_WERTUNG,
}

// Nr. 4 - Equal-separation hide behind blockers (8-Ball)
const DR4_ZEHN: Ball = { ...standardKugel(10, 24.91, 39.84), order: 1 }
const DR4_ZEHN_OBEN: Point = { x: 30.25, y: DR_OBEN }
const DR4_GEIST = drGeist(DR4_ZEHN, DR4_ZEHN_OBEN)
const DR4_WEISS_ENDE: Point = { x: 11.22, y: 25.79 }
const DR4_ZEHN_ENDE: Point = { x: 46.28, y: 27.76 }

const SAFE_GLEICHER_ABSTAND_SPERRKUGELN: LayoutSpec = {
  slug: 'safe-gleicher-abstand-sperrkugeln',
  spin: { x: 0, y: 0.43 },
  spinMark: { x: 37.5, y: 18.75 },
  level: 'C',
  since: 109,
  name: 'Gleicher Abstand, hinter Sperrkugeln versteckt',
  description:
    '8-Ball: Der Gegner muss die 8 spielen, die rechts in der Tischmitte liegt. Die eigene ' +
    'Kugel, die 10, etwas dünner als halbvoll treffen: Sie läuft über die obere Bande in die ' +
    'Tischmitte, der Weiße über die obere und die linke Bande hinter die drei Sperrkugeln.',
  balls: [
    { id: 'w', kind: 'cue', x: 23.33, y: 32.06 },
    DR4_ZEHN,
    standardKugel(11, 14.12, 28.13),
    standardKugel(12, 15.36, 24.58),
    standardKugel(13, 12.5, 21.94),
    standardKugel(8, 87.42, 25.04),
  ],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR4_GEIST }] },
    // Der Lauf nach dem Treffer ist ein eigener Weg - siehe Safe-Endlos.
    {
      id: 'weiss-danach',
      ballId: null,
      from: DR4_GEIST,
      role: 'cue',
      segments: [
        { to: { x: 15.51, y: DR_OBEN }, rail: true },
        { to: { x: R, y: 36.29 }, rail: true },
        { to: DR4_WEISS_ENDE },
      ],
    },
    {
      id: 'zehn',
      ballId: 'o10',
      role: 'object',
      segments: [{ to: DR4_ZEHN_OBEN, rail: true }, { to: DR4_ZEHN_ENDE }],
    },
  ],
  fields: [endlageFeld('weiss', DR4_WEISS_ENDE), endlageFeld('zehn', DR4_ZEHN_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 7,
  speed: 3,
  coachNotes:
    'Kein Einlochen. Etwas dünner als halbvoll treffen, oberhalb der Mitte: Der Weiße läuft ' +
    'über zwei Banden hinter die 11, 12 und 13, die 10 bleibt in der Tischmitte liegen – beide ' +
    'etwa gleich weit von der 8. Der Gegner muss die 8 spielen und sieht sie nicht. ' +
    DR_WERTUNG,
}

// Nr. 5 - Equal-separation to opposite rails (9-Ball)
const DR5_ACHT = standardKugel(8, 95.67, 23.64)
const DR5_ACHT_RECHTS: Point = { x: DR_RECHTS, y: 21.03 }
const DR5_GEIST = drGeist(DR5_ACHT, DR5_ACHT_RECHTS)
const DR5_WEISS_ENDE: Point = { x: 74.07, y: 48.33 }
const DR5_ACHT_ENDE: Point = { x: 73.93, y: 1.77 }

const SAFE_GLEICHER_ABSTAND_BANDEN: LayoutSpec = {
  slug: 'safe-gleicher-abstand-banden',
  spin: { x: 0, y: 0.43 },
  spinMark: { x: 50, y: 37.5 },
  level: 'C',
  since: 109,
  name: 'Gleicher Abstand an gegenüberliegende Banden',
  description:
    'Die 8 liegt dicht vor der rechten Bande, die 9 davor in der Tischmitte. Die 8 etwas ' +
    'dünner als halbvoll treffen: Beide laufen über die rechte Bande auseinander, die 8 an die ' +
    'untere, der Weiße an die obere Bande. Die 9 liegt danach genau dazwischen.',
  balls: [{ id: 'w', kind: 'cue', x: 50, y: 25.09 }, DR5_ACHT, standardKugel(9, 74.24, 22.27)],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR5_GEIST }] },
    {
      id: 'weiss-danach',
      ballId: null,
      from: DR5_GEIST,
      role: 'cue',
      segments: [{ to: { x: DR_RECHTS, y: 28.73 }, rail: true }, { to: DR5_WEISS_ENDE }],
    },
    {
      id: 'acht',
      ballId: 'o8',
      role: 'object',
      segments: [{ to: DR5_ACHT_RECHTS, rail: true }, { to: DR5_ACHT_ENDE }],
    },
  ],
  fields: [endlageFeld('weiss', DR5_WEISS_ENDE), endlageFeld('acht', DR5_ACHT_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 6,
  speed: 3,
  coachNotes:
    'Kein Einlochen. Etwas dünner als halbvoll treffen, oberhalb der Mitte: Die 8 und der ' +
    'Weiße laufen beide über die rechte Bande, die eine an die untere, der andere an die obere ' +
    'Bande – gleich weit auseinander, mit der 9 dazwischen. ' +
    DR_WERTUNG,
}

const DR_DAVE_SAFES_1: LayoutSpec[] = [
  SAFE_STOPPEN_UND_VERSTECKEN,
  SAFE_DREI_BANDEN_ZWEI_WEGE,
  SAFE_ANROLLEN_UND_ANSCHMIEGEN,
  SAFE_GLEICHER_ABSTAND_SPERRKUGELN,
  SAFE_GLEICHER_ABSTAND_BANDEN,
]

// Nr. 6 und 7 - Equal-separation straddle hide / self-hide: derselbe Stoss,
// einmal mit der 9 als Sperre (9-Ball), einmal mit der eigenen 10 (8-Ball).
const DR6_WEISS = { x: 70.85, y: 33.13 }
const DR6_KUGEL_BANDE: Point = { x: 64.29, y: DR_OBEN }
const DR6_KUGEL_ENDE: Point = { x: 61.76, y: 46.75 }
const DR6_WEISS_BANDE: Point = { x: 76.25, y: DR_OBEN }
const DR6_WEISS_ENDE: Point = { x: 78.99, y: 46.61 }

function graetschWege(kugel: Ball): LayoutSpec['paths'] {
  const geist = drGeist(kugel, DR6_KUGEL_BANDE)
  return [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: geist }] },
    {
      id: 'weiss-danach',
      ballId: null,
      from: geist,
      role: 'cue',
      segments: [{ to: DR6_WEISS_BANDE, rail: true }, { to: DR6_WEISS_ENDE }],
    },
    {
      id: 'kugel',
      ballId: kugel.id,
      role: 'object',
      segments: [{ to: DR6_KUGEL_BANDE, rail: true }, { to: DR6_KUGEL_ENDE }],
    },
  ]
}

const DR6_ACHT = standardKugel(8, 69.52, 40.94)
const SAFE_GLEICHER_ABSTAND_NEUN_DAZWISCHEN: LayoutSpec = {
  slug: 'safe-gleicher-abstand-neun-dazwischen',
  spin: { x: 0, y: 0.44 },
  spinMark: { x: 50, y: 25 },
  level: 'C',
  since: 110,
  name: 'Gleicher Abstand, die 9 dazwischen',
  description:
    'Die 8 liegt vor der oberen Bande, die 9 dicht dahinter an der Bande, der Weiße darunter. ' +
    'Die 8 etwas dünner als halbvoll treffen: Sie läuft über die obere Bande nach links, der ' +
    'Weiße über die obere Bande nach rechts. Die 9 liegt danach genau zwischen beiden.',
  balls: [{ id: 'w', kind: 'cue', ...DR6_WEISS }, DR6_ACHT, standardKugel(9, 69.89, 47.13)],
  paths: graetschWege(DR6_ACHT),
  fields: [endlageFeld('weiss', DR6_WEISS_ENDE), endlageFeld('kugel', DR6_KUGEL_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 6,
  speed: 2,
  coachNotes:
    'Kein Einlochen. Etwas dünner als halbvoll, oberhalb der Mitte und weich: Die 8 und der ' +
    'Weiße laufen nach beiden Seiten an die obere Bande, gleich weit von der 9. Zu viel Tempo, ' +
    'und eine der beiden Kugeln kommt hinter der 9 hervor. ' +
    DR_WERTUNG,
}

const DR7_ZEHN: Ball = { ...standardKugel(10, 69.62, 40.8), order: 1 }
const SAFE_GLEICHER_ABSTAND_SELBST: LayoutSpec = {
  slug: 'safe-gleicher-abstand-selbst-versteckt',
  spin: { x: 0, y: 0.42 },
  spinMark: { x: 50, y: 25 },
  level: 'C',
  since: 110,
  name: 'Gleicher Abstand, selbst versteckt',
  description:
    '8-Ball: Der Gegner muss die 8 spielen, die links an der oberen Bande liegt. Die eigene 10 ' +
    'etwas dünner als halbvoll treffen: Sie läuft über die obere Bande nach links, der Weiße ' +
    'nach rechts. Danach steht die 10 zwischen dem Weißen und der 8.',
  balls: [{ id: 'w', kind: 'cue', ...DR6_WEISS }, DR7_ZEHN, standardKugel(8, 21.39, 47.51)],
  paths: graetschWege(DR7_ZEHN),
  fields: [endlageFeld('weiss', DR6_WEISS_ENDE), endlageFeld('kugel', DR6_KUGEL_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 6,
  speed: 2,
  coachNotes:
    'Kein Einlochen. Derselbe Stoß wie bei „Gleicher Abstand, die 9 dazwischen“, nur ist die ' +
    'Sperre die eigene Kugel: Die 10 muss auf der Linie vom Weißen zur 8 liegen bleiben. ' +
    DR_WERTUNG,
}

// Nr. 8 - Short-bridge half-ball-hit hide (8-Ball). Im Bild laeuft die 10
// waagrecht; fuer einen halbvollen Treffer (30 Grad) aus dieser Richtung
// laeuft sie hier 12 Grad nach oben, das Ende liegt knapp 1 Zoll hoeher.
const DR8_ZEHN: Ball = { ...standardKugel(10, 75.47, 46.61), order: 1 }
const DR8_ZEHN_ENDE: Point = { x: 71.22, y: 47.52 }
const DR8_GEIST = drGeist(DR8_ZEHN, DR8_ZEHN_ENDE)
const DR8_WEISS_ENDE: Point = { x: 74.61, y: 46.61 }

const SAFE_KURZE_BRUECKE_HALBVOLL: LayoutSpec = {
  slug: 'safe-kurze-bruecke-halbvoll',
  spin: { x: 0, y: 0.43 },
  spinMark: { x: 75, y: 31.25 },
  level: 'C',
  since: 110,
  name: 'Kurze Brücke, halbvoll versteckt',
  description:
    '8-Ball: Die eigene 10 liegt vor der oberen Bande, der Weiße gut 8 Zoll schräg darunter, ' +
    'die 8 weit links an der Bande. Die 10 halbvoll treffen: Sie rollt ein paar Zoll nach ' +
    'links, der Weiße kommt über die obere Bande dorthin, wo die 10 lag. Danach verdeckt die 10 ' +
    'die 8.',
  balls: [{ id: 'w', kind: 'cue', x: 82.2, y: 42.04 }, DR8_ZEHN, standardKugel(8, 23.88, 48.47)],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR8_GEIST }] },
    {
      id: 'weiss-danach',
      ballId: null,
      from: DR8_GEIST,
      role: 'cue',
      segments: [{ to: { x: 76, y: DR_OBEN }, rail: true }, { to: DR8_WEISS_ENDE }],
    },
    { id: 'zehn', ballId: 'o10', role: 'object', segments: [{ to: DR8_ZEHN_ENDE }] },
  ],
  fields: [endlageFeld('weiss', DR8_WEISS_ENDE), endlageFeld('zehn', DR8_ZEHN_ENDE)],
  countMax: 10,
  skills: ['safety', 'stun'],
  shotType: 'safety',
  difficulty: 6,
  speed: 1,
  coachNotes:
    'Kein Einlochen. Kurze Brücke: Der Weiße liegt nah an der 10, also die Brückenhand nah ' +
    'an den Weißen. Halbvoll, oberhalb der Mitte, ganz weich – beide Kugeln rollen nur ein paar Zoll. ' +
    DR_WERTUNG,
}

// Nr. 9 - Short-bridge full-ball-hit hide (8-Ball): voll, die 10 geht
// gerade weiter an die obere Bande (Bandenpunkt gerechnet, 0,2 Zoll neben
// dem gezeichneten), der Weisse laeuft bis an die Bande nach.
const DR9_WEISS = { x: 81.31, y: 39.36 }
const DR9_ZEHN: Ball = { ...standardKugel(10, 75.47, 46.61), order: 1 }
const DR9_ZEHN_BANDE: Point = {
  x: DR9_ZEHN.x + ((DR9_ZEHN.x - DR9_WEISS.x) * (DR_OBEN - DR9_ZEHN.y)) / (DR9_ZEHN.y - DR9_WEISS.y),
  y: DR_OBEN,
}
const DR9_GEIST = drGeist(DR9_ZEHN, DR9_ZEHN_BANDE)
const DR9_ZEHN_ENDE: Point = { x: 68.32, y: 43.04 }
const DR9_WEISS_ENDE: Point = { x: 75.57, y: 48.47 }

const SAFE_KURZE_BRUECKE_VOLL: LayoutSpec = {
  slug: 'safe-kurze-bruecke-voll',
  spin: { x: 0, y: 0.41 },
  spinMark: { x: 75, y: 31.25 },
  level: 'C',
  since: 110,
  name: 'Kurze Brücke, voll versteckt',
  description:
    '8-Ball: Die eigene 10 liegt vor der oberen Bande, der Weiße gut 9 Zoll schräg darunter, ' +
    'die 8 links unten an der Bande. Die 10 voll treffen, mit etwas Nachlauf: Sie geht über ' +
    'die obere Bande nach links unten, der Weiße läuft bis an die Bande nach. Danach verdeckt ' +
    'die 10 die 8.',
  balls: [{ id: 'w', kind: 'cue', ...DR9_WEISS }, DR9_ZEHN, standardKugel(8, 23.88, 1.6)],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR9_GEIST }] },
    { id: 'weiss-danach', ballId: null, from: DR9_GEIST, role: 'cue', segments: [{ to: DR9_WEISS_ENDE }] },
    {
      id: 'zehn',
      ballId: 'o10',
      role: 'object',
      segments: [{ to: DR9_ZEHN_BANDE, rail: true }, { to: DR9_ZEHN_ENDE }],
    },
  ],
  fields: [endlageFeld('weiss', DR9_WEISS_ENDE), endlageFeld('zehn', DR9_ZEHN_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 6,
  speed: 1.5,
  coachNotes:
    'Kein Einlochen. Kurze Brücke, voll und oberhalb der Mitte: Der Weiße rollt der 10 ' +
    'hinterher bis an die Bande, die 10 kommt von der Bande zurück und legt sich vor die 8. ' +
    DR_WERTUNG,
}

// Nr. 10 - Short-bridge thin-hit lock-up hide (8-Ball)
const DR10_ZEHN: Ball = { ...standardKugel(10, 96.28, 24.85), order: 1 }
const DR10_ZEHN_ENDE: Point = { x: 96.42, y: 22.75 }
const DR10_GEIST = drGeist(DR10_ZEHN, DR10_ZEHN_ENDE)
const DR10_WEISS_ENDE: Point = { x: 97.99, y: 24.81 }

const SAFE_KURZE_BRUECKE_EINGEKLEMMT: LayoutSpec = {
  slug: 'safe-kurze-bruecke-eingeklemmt',
  spin: { x: 0, y: 0.44 },
  spinMark: { x: 81.9, y: 25 },
  level: 'C',
  since: 110,
  name: 'Kurze Brücke, dünn eingeklemmt',
  description:
    '8-Ball: Die eigene 10 liegt dicht vor der rechten Bande, der Weiße gut 6 Zoll schräg ' +
    'darüber, die 8 rechts unten an derselben Bande. Die 10 dünn treffen: Sie rutscht 2 Zoll ' +
    'nach unten, der Weiße bleibt zwischen ihr und der Bande eingeklemmt. Danach verdeckt die ' +
    '10 die 8.',
  balls: [{ id: 'w', kind: 'cue', x: 93.68, y: 30.55 }, DR10_ZEHN, standardKugel(8, 97.82, 7.96)],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR10_GEIST }] },
    { id: 'weiss-danach', ballId: null, from: DR10_GEIST, role: 'cue', segments: [{ to: DR10_WEISS_ENDE }] },
    { id: 'zehn', ballId: 'o10', role: 'object', segments: [{ to: DR10_ZEHN_ENDE }] },
  ],
  fields: [endlageFeld('weiss', DR10_WEISS_ENDE), endlageFeld('zehn', DR10_ZEHN_ENDE)],
  countMax: 10,
  skills: ['safety', 'thinCut'],
  shotType: 'safety',
  difficulty: 7,
  speed: 1,
  coachNotes:
    'Kein Einlochen. Kurze Brücke, oberhalb der Mitte, ganz wenig Tempo: Die 10 nur dünn anstreifen, sodass sie ' +
    'kaum wegrollt und der Weiße zwischen ihr und der Bande stehen bleibt. Der Gegner kommt ' +
    'weder an die 8 heran noch frei an den Weißen. ' +
    DR_WERTUNG,
}

const DR_DAVE_SAFES_2: LayoutSpec[] = [
  SAFE_GLEICHER_ABSTAND_NEUN_DAZWISCHEN,
  SAFE_GLEICHER_ABSTAND_SELBST,
  SAFE_KURZE_BRUECKE_HALBVOLL,
  SAFE_KURZE_BRUECKE_VOLL,
  SAFE_KURZE_BRUECKE_EINGEKLEMMT,
]

// Nr. 11 bis 15: der Weisse laeuft ueber zwei bis drei Banden. Bandenpunkte,
// die das Bild neben die Bande zeichnet, liegen hier genau auf ihr; bei der
// Objektkugel dort, wo ihre gemessene Richtung die Bande trifft.
const DR_LINKS = R
const DR_UNTEN = R

/** Weg der Objektkugel und Weg des Weissen nach dem Treffer, beide ab dem Geisterball. */
function safeWege(
  kugel: Ball,
  kugelWeg: { to: Point; rail?: boolean }[],
  weissWeg: { to: Point; rail?: boolean }[],
): LayoutSpec['paths'] {
  const geist = drGeist(kugel, kugelWeg[0]!.to)
  return [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: geist }] },
    { id: 'weiss-danach', ballId: null, from: geist, role: 'cue', segments: weissWeg },
    { id: 'kugel', ballId: kugel.id, role: 'object', segments: kugelWeg },
  ]
}

// Nr. 11 - Separate and hide close to long rail (9-Ball)
const DR11_SIEBEN = standardKugel(7, 4.12, 29.97)
const DR11_SIEBEN_ENDE: Point = { x: 26.82, y: 4.32 }
const DR11_WEISS_ENDE: Point = { x: 88.08, y: 7.48 }

const SAFE_AUSEINANDER_LANGE_BANDE: LayoutSpec = {
  slug: 'safe-auseinander-lange-bande',
  spin: { x: 0.2, y: 0.39 },
  spinMark: { x: 50, y: 18.75 },
  level: 'C',
  since: 111,
  name: 'Auseinander, Weiß an die lange Bande',
  description:
    'Die 7 liegt links nah an der Bande, der Weiße in der Tischmitte, die 8 und die 9 unten ' +
    'vor der Mitteltasche. Die 7 schräg treffen: Sie geht über die linke Bande nach links ' +
    'unten, der Weiße über die linke, die obere und die rechte Bande nach rechts unten an die ' +
    'lange Bande. Danach stehen die 8 und die 9 zwischen beiden.',
  balls: [
    { id: 'w', kind: 'cue', x: 50.72, y: 30.18 },
    DR11_SIEBEN,
    standardKugel(8, 44.22, 7.27),
    standardKugel(9, 43.98, 3.22),
  ],
  paths: safeWege(
    DR11_SIEBEN,
    [{ to: { x: DR_LINKS, y: 27.07 }, rail: true }, { to: DR11_SIEBEN_ENDE }],
    [
      { to: { x: DR_LINKS, y: 34.23 }, rail: true },
      { to: { x: 18.48, y: DR_OBEN }, rail: true },
      { to: { x: DR_RECHTS, y: 16.15 }, rail: true },
      { to: DR11_WEISS_ENDE },
    ],
  ),
  fields: [endlageFeld('weiss', DR11_WEISS_ENDE), endlageFeld('kugel', DR11_SIEBEN_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 7,
  speed: 4,
  coachNotes:
    'Kein Einlochen. Oberhalb der Mitte und etwas rechts, kräftig: Der Weiße braucht Tempo ' +
    'für drei Banden und den ganzen Tisch. Die 7 nur so treffen, dass sie über die Bande langsam nach unten läuft. ' +
    DR_WERTUNG,
}

// Nr. 12 - Come into the line of blockers (8-Ball)
const DR12_ZEHN: Ball = { ...standardKugel(10, 24.84, 47.03), order: 1 }
const DR12_ZEHN_ENDE: Point = { x: 43.23, y: 38.02 }
const DR12_WEISS_ENDE: Point = { x: 30.51, y: 19.93 }

const SAFE_IN_DIE_SPERRKUGELN: LayoutSpec = {
  slug: 'safe-in-die-sperrkugeln',
  spin: { x: -0.22, y: 0.39 },
  spinMark: { x: 50, y: 25 },
  level: 'C',
  since: 111,
  name: 'In die Reihe der Sperrkugeln',
  description:
    '8-Ball: Die eigene 10 liegt oben an der Bande, der Weiße darunter, die 8 rechts davon. ' +
    'Die 11 und die 12 liegen schräg unter der 8. Die 10 schräg treffen: Sie geht über die ' +
    'obere Bande in die Tischmitte, der Weiße über die obere, die linke und die untere Bande ' +
    'zurück hinter die 11 und die 12.',
  balls: [
    { id: 'w', kind: 'cue', x: 23.37, y: 32.17 },
    DR12_ZEHN,
    standardKugel(11, 31.95, 25.22),
    standardKugel(12, 34.99, 23.19),
    standardKugel(8, 38.51, 31.79),
  ],
  paths: safeWege(
    DR12_ZEHN,
    [{ to: { x: 27.19, y: DR_OBEN }, rail: true }, { to: DR12_ZEHN_ENDE }],
    [
      { to: { x: 20.81, y: DR_OBEN }, rail: true },
      { to: { x: DR_LINKS, y: 27.01 }, rail: true },
      { to: { x: 14.11, y: DR_UNTEN }, rail: true },
      { to: DR12_WEISS_ENDE },
    ],
  ),
  fields: [endlageFeld('weiss', DR12_WEISS_ENDE), endlageFeld('kugel', DR12_ZEHN_ENDE)],
  countMax: 10,
  skills: ['safety', 'sidespin'],
  shotType: 'safety',
  difficulty: 8,
  speed: 3.5,
  coachNotes:
    'Kein Einlochen. Links oberhalb der Mitte treffen: Der linke Effet öffnet den Weg des ' +
    'Weißen über drei Banden. Er soll von unten in die Lücke hinter der 11 und der 12 ' +
    'laufen, sodass die beiden zusammen die 8 verdecken. ' +
    DR_WERTUNG,
}

// Nr. 13 - Thin-hit hide (8-Ball): hauchduenn, die 10 bleibt fast liegen.
// Gemessen sind es 85,5 Grad; die Machbarkeitspruefung laesst hoechstens 85
// zu, deshalb laeuft die 10 hier 1,4 Grad flacher (84 Grad).
const DR13_ZEHN: Ball = { ...standardKugel(10, 3.17, 18.62), order: 1 }
const DR13_ZEHN_ENDE: Point = { x: 2.7, y: 17.65 }
const DR13_WEISS_ENDE: Point = { x: 88.93, y: 34.78 }

const SAFE_DUENN_VERSTECKEN: LayoutSpec = {
  slug: 'safe-duenn-verstecken',
  spin: { x: 0, y: 0.41 },
  spinMark: { x: 37.5, y: 25 },
  level: 'C',
  since: 111,
  name: 'Dünn verstecken',
  description:
    '8-Ball: Die eigene 10 liegt links nah an der Bande, der Weiße gut 6 Zoll daneben, die 8 ' +
    'links oben. Die 11 und die 12 liegen rechts oben. Die 10 hauchdünn anstreifen: Sie ' +
    'bleibt fast liegen, der Weiße läuft über die linke, die obere und die rechte Bande zu ' +
    'den beiden Sperrkugeln.',
  balls: [
    { id: 'w', kind: 'cue', x: 9.49, y: 18.69 },
    DR13_ZEHN,
    standardKugel(11, 83.36, 35.99),
    standardKugel(12, 85.21, 31.91),
    standardKugel(8, 1.82, 43.35),
  ],
  paths: safeWege(
    DR13_ZEHN,
    [{ to: DR13_ZEHN_ENDE }],
    [
      { to: { x: DR_LINKS, y: 22.39 }, rail: true },
      { to: { x: 58.91, y: DR_OBEN }, rail: true },
      { to: { x: DR_RECHTS, y: 38.86 }, rail: true },
      { to: DR13_WEISS_ENDE },
    ],
  ),
  fields: [endlageFeld('weiss', DR13_WEISS_ENDE), endlageFeld('kugel', DR13_ZEHN_ENDE)],
  countMax: 10,
  skills: ['safety', 'thinCut'],
  shotType: 'safety',
  difficulty: 8,
  speed: 4,
  coachNotes:
    'Kein Einlochen. Ein Hauch von Treffer, fast vorbei: Die 10 muss nur berührt werden, ' +
    'sonst ist es ein Foul. Oberhalb der Mitte und kräftig, damit der Weiße über drei Banden ' +
    'bis hinter die 11 kommt. ' +
    DR_WERTUNG,
}

// Nr. 14 und 15 - Send ball straight down table: die Objektkugel geht an die
// rechte Bande und laeuft den ganzen Tisch hinunter nach links.
const DR14_SIEBEN = standardKugel(7, 74.88, 24.88)
const DR14_SIEBEN_ENDE: Point = { x: 2.14, y: 26.05 }
const DR14_WEISS_ENDE: Point = { x: 91.43, y: 16.9 }

const SAFE_LANG_NATUERLICHER_WINKEL: LayoutSpec = {
  slug: 'safe-lang-natuerlicher-winkel',
  spin: { x: 0, y: 0.4 },
  spinMark: { x: 62.5, y: 37.5 },
  level: 'C',
  since: 111,
  name: 'Lang über den Tisch, natürlicher Winkel',
  description:
    'Die 7 liegt rechts in der Tischmitte, die 8 und die 9 rechts darunter. Die 7 knapp ' +
    'treffen: Sie geht an die rechte Bande und läuft den ganzen Tisch hinunter bis vor die ' +
    'linke Bande. Der Weiße läuft im natürlichen Winkel über die untere und die rechte Bande ' +
    'hinter die 8.',
  balls: [
    { id: 'w', kind: 'cue', x: 56.19, y: 29.21 },
    DR14_SIEBEN,
    standardKugel(9, 87.4, 20.68),
    standardKugel(8, 86.27, 16.76),
  ],
  paths: safeWege(
    DR14_SIEBEN,
    [{ to: { x: DR_RECHTS, y: 25.02 }, rail: true }, { to: DR14_SIEBEN_ENDE }],
    [
      { to: { x: 93, y: DR_UNTEN }, rail: true },
      { to: { x: DR_RECHTS, y: 8.99 }, rail: true },
      { to: DR14_WEISS_ENDE },
    ],
  ),
  fields: [endlageFeld('weiss', DR14_WEISS_ENDE), endlageFeld('kugel', DR14_SIEBEN_ENDE)],
  countMax: 10,
  skills: ['safety', 'follow'],
  shotType: 'safety',
  difficulty: 6,
  speed: 4,
  coachNotes:
    'Kein Einlochen. Oberhalb der Mitte, ohne Effet: Der Weiße nimmt den natürlichen Winkel ' +
    'über zwei Banden. Die 7 braucht Tempo für fast zwei Tischlängen. ' +
    DR_WERTUNG,
}

const DR15_SECHS = standardKugel(6, 95.87, 24.81)
const DR15_SECHS_ENDE: Point = { x: 6.65, y: 27.15 }
const DR15_WEISS_ENDE: Point = { x: 86.23, y: 4.18 }

const SAFE_LANG_INNERER_EFFET: LayoutSpec = {
  slug: 'safe-lang-innerer-effet',
  spin: { x: -0.47, y: 0.3 },
  spinMark: { x: 50, y: 12.5 },
  level: 'C',
  since: 111,
  name: 'Lang über den Tisch, mit innerem Effet gehalten',
  description:
    'Die 6 liegt rechts dicht vor der Bande, die 7 rechts unten an der Bande, die 9 und die 8 ' +
    'unten vor der Ecke. Die 6 schräg treffen: Sie geht an die rechte Bande und läuft den ' +
    'ganzen Tisch hinunter. Der Weiße läuft über die rechte und die untere Bande und bleibt ' +
    'hinter der 9 liegen.',
  balls: [
    { id: 'w', kind: 'cue', x: 56.77, y: 37.57 },
    DR15_SECHS,
    standardKugel(7, 98.54, 7.27),
    standardKugel(9, 81.38, 6.34),
    standardKugel(8, 81.34, 2.7),
  ],
  paths: safeWege(
    DR15_SECHS,
    [{ to: { x: DR_RECHTS, y: 25.4 }, rail: true }, { to: DR15_SECHS_ENDE }],
    [
      { to: { x: DR_RECHTS, y: 17.31 }, rail: true },
      { to: { x: 87.4, y: DR_UNTEN }, rail: true },
      { to: DR15_WEISS_ENDE },
    ],
  ),
  fields: [endlageFeld('weiss', DR15_WEISS_ENDE), endlageFeld('kugel', DR15_SECHS_ENDE)],
  countMax: 10,
  skills: ['safety', 'sidespin'],
  shotType: 'safety',
  difficulty: 8,
  speed: 4,
  coachNotes:
    'Kein Einlochen. Links oberhalb der Mitte, also innerer Effet: Er hält den Weißen nach ' +
    'der unteren Bande an, sodass er hinter der 9 liegen bleibt statt weiterzulaufen. ' +
    DR_WERTUNG,
}

const DR_DAVE_SAFES_3: LayoutSpec[] = [
  SAFE_AUSEINANDER_LANGE_BANDE,
  SAFE_IN_DIE_SPERRKUGELN,
  SAFE_DUENN_VERSTECKEN,
  SAFE_LANG_NATUERLICHER_WINKEL,
  SAFE_LANG_INNERER_EFFET,
]

// Nr. 16 bis 20. Wo der Weisse zuerst eine Bande trifft, liegt der
// Bandenpunkt dort, wo der Weg ueber die gespiegelte Lage des Geisterballs
// die Bande trifft (Nr. 16 und 20, 0,03 und 0,4 Zoll neben dem Bild).

/** Punkt auf der Linie a-b bei gegebenem x bzw. y. */
function beiX(a: Point, b: Point, x: number): Point {
  return { x, y: a.y + ((x - a.x) * (b.y - a.y)) / (b.x - a.x) }
}
function beiY(a: Point, b: Point, y: number): Point {
  return { x: a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y), y }
}

// Nr. 16 - Kick-and-stick hide (9-Ball): ueber die linke Bande, Stoppball.
const DR16_WEISS = { x: 37.32, y: 12.42 }
const DR16_SIEBEN = standardKugel(7, 6.26, 25.04)
const DR16_SIEBEN_OBEN = beiY(DR16_SIEBEN, { x: 61.32, y: 49.89 }, DR_OBEN)
const DR16_GEIST = drGeist(DR16_SIEBEN, DR16_SIEBEN_OBEN)
const DR16_KICK = beiX(DR16_WEISS, { x: 2 * DR_LINKS - DR16_GEIST.x, y: DR16_GEIST.y }, DR_LINKS)
const DR16_SIEBEN_ENDE: Point = { x: 89.76, y: 26.32 }

const SAFE_KICK_UND_STEHEN: LayoutSpec = {
  slug: 'safe-kick-und-stehen-bleiben',
  spin: { x: 0, y: 0.46 },
  spinMark: { x: 50, y: 25 },
  level: 'C',
  since: 112,
  name: 'Über die Bande anspielen und stehen bleiben',
  description:
    'Die 7 liegt links nah an der Bande, die 8 und die 9 rechts daneben, der Weiße unten. ' +
    'Den Weißen über die linke Bande an die 7 spielen, fast voll und als Stoppball: Er ' +
    'bleibt dort stehen, wo er die 7 trifft, hinter der 8. Die 7 läuft über die obere und ' +
    'die rechte Bande weit nach rechts.',
  balls: [
    { id: 'w', kind: 'cue', ...DR16_WEISS },
    DR16_SIEBEN,
    standardKugel(8, 11, 23.72),
    standardKugel(9, 18.67, 26.28),
  ],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR16_KICK, rail: true }, { to: DR16_GEIST }] },
    {
      id: 'kugel',
      ballId: 'o7',
      role: 'object',
      segments: [
        { to: DR16_SIEBEN_OBEN, rail: true },
        { to: { x: DR_RECHTS, y: 34.4 }, rail: true },
        { to: DR16_SIEBEN_ENDE },
      ],
    },
  ],
  fields: [endlageFeld('weiss', DR16_GEIST), endlageFeld('kugel', DR16_SIEBEN_ENDE)],
  countMax: 10,
  skills: ['safety', 'kick', 'stun'],
  shotType: 'safety',
  difficulty: 8,
  speed: 3.5,
  coachNotes:
    'Kein Einlochen. Oberhalb der Mitte, so dass der Weiße nach der Bande ohne Lauf ' +
    'ankommt und an der 7 stehen bleibt. Den Bandenpunkt über die Spiegelung suchen: den ' +
    'Treffpunkt hinter die Bande gespiegelt anvisieren. ' +
    DR_WERTUNG,
}

// Nr. 17 - Draw to hide (9-Ball)
const DR17_SIEBEN = standardKugel(7, 3.1, 12.36)
const DR17_SIEBEN_LINKS = beiX(DR17_SIEBEN, { x: 0.57, y: 12.16 }, DR_LINKS)
const DR17_SIEBEN_ENDE: Point = { x: 80.22, y: 5.83 }
const DR17_WEISS_ENDE: Point = { x: 8.71, y: 19.1 }

const SAFE_RUECKLAEUFER_VERSTECKEN: LayoutSpec = {
  slug: 'safe-ruecklaeufer-verstecken',
  spin: { x: 0, y: -0.49 },
  spinMark: { x: 25, y: 37.5 },
  level: 'C',
  since: 112,
  name: 'Mit Rückläufer verstecken',
  description:
    'Die 7 liegt links unten nah an der Bande, der Weiße 15 Zoll rechts davon, die 8 schräg ' +
    'darüber. Die 7 fast voll mit Rückläufer treffen: Sie geht an die linke Bande und läuft ' +
    'den Tisch hinunter nach rechts unten. Der Weiße zieht zurück und bleibt neben der 8 ' +
    'liegen.',
  balls: [
    { id: 'w', kind: 'cue', x: 18.34, y: 12.53 },
    DR17_SIEBEN,
    standardKugel(8, 11.3, 19.03),
    standardKugel(9, 37.42, 24.81),
  ],
  paths: safeWege(
    DR17_SIEBEN,
    [{ to: DR17_SIEBEN_LINKS, rail: true }, { to: DR17_SIEBEN_ENDE }],
    [{ to: DR17_WEISS_ENDE }],
  ),
  fields: [endlageFeld('weiss', DR17_WEISS_ENDE), endlageFeld('kugel', DR17_SIEBEN_ENDE)],
  countMax: 10,
  skills: ['safety', 'draw'],
  shotType: 'safety',
  difficulty: 6,
  speed: 3.5,
  coachNotes:
    'Kein Einlochen. Unterhalb der Mitte, fast voll: Der Weiße zieht ein Stück zurück und ' +
    'leicht nach oben hinter die 8. Die 7 braucht Tempo für die ganze Tischlänge. ' +
    DR_WERTUNG,
}

// Nr. 18 - Stun hide off two rails (9-Ball)
const DR18_SIEBEN = standardKugel(7, 12.4, 18.07)
const DR18_SIEBEN_LINKS = beiX(DR18_SIEBEN, { x: 1.05, y: 29.28 }, DR_LINKS)
const DR18_SIEBEN_ENDE: Point = { x: 47.33, y: 28.73 }
const DR18_WEISS_ENDE: Point = { x: 10.76, y: 4.32 }

const SAFE_STOPP_ZWEI_BANDEN: LayoutSpec = {
  slug: 'safe-stopp-zwei-banden',
  spinMark: { x: 50, y: 12.5 },
  level: 'C',
  since: 112,
  name: 'Stoppstoß, Weiß über zwei Banden',
  description:
    'Die 8, die 7 und die 9 liegen links untereinander, der Weiße rechts unter der 7. Die 7 ' +
    'schräg treffen, als Stoppstoß: Sie geht über die linke und die obere Bande in die ' +
    'Tischmitte, der Weiße über die linke und die untere Bande hinter die 9.',
  balls: [
    { id: 'w', kind: 'cue', x: 24.98, y: 12.36 },
    DR18_SIEBEN,
    standardKugel(8, 12.4, 25.02),
    standardKugel(9, 12.53, 6.45),
  ],
  paths: safeWege(
    DR18_SIEBEN,
    [{ to: DR18_SIEBEN_LINKS, rail: true }, { to: { x: 17.39, y: DR_OBEN }, rail: true }, { to: DR18_SIEBEN_ENDE }],
    [
      { to: { x: DR_LINKS, y: 7.62 }, rail: true },
      { to: { x: 5.83, y: DR_UNTEN }, rail: true },
      { to: DR18_WEISS_ENDE },
    ],
  ),
  fields: [endlageFeld('weiss', DR18_WEISS_ENDE), endlageFeld('kugel', DR18_SIEBEN_ENDE)],
  countMax: 10,
  skills: ['safety', 'stun'],
  shotType: 'safety',
  difficulty: 6,
  speed: 2.5,
  coachNotes:
    'Kein Einlochen. Mitte, als Stoppstoß: Der Weiße geht im rechten Winkel zur 7 ab, über ' +
    'zwei Banden in die Ecke hinter die 9. ' +
    DR_WERTUNG,
}

// Nr. 19 - Rail-first thin hide (9-Ball). Im Bild liegt die 6 an der
// Bande (y = 1,15); dann laege der Geisterball fuer ihren Weg nach links
// oben 1,4 Zoll ausserhalb des Tisches, und die Machbarkeitspruefung meldet
// das. Hier liegt sie 1,32 Zoll hoeher, gerade so, dass der Geisterball an
// der Bande liegt. Der Weisse kommt wie im Bild ueber die untere Bande
// (an der 7 vorbei) und rollt an ihr entlang in die 6.
const DR19_SECHS = standardKugel(6, 31.4, 2.47)
const DR19_SECHS_ENDE: Point = { x: 1.46, y: 24.6 }
const DR19_GEIST = drGeist(DR19_SECHS, DR19_SECHS_ENDE)
const DR19_WEISS_ENDE: Point = { x: 30.65, y: 40.56 }

const SAFE_ERST_BANDE_DANN_DUENN: LayoutSpec = {
  slug: 'safe-erst-bande-dann-duenn',
  spin: { x: 0, y: 0.34 },
  spinMark: { x: 87.5, y: 25 },
  level: 'C',
  since: 112,
  name: 'Erst Bande, dann dünn',
  description:
    'Die 6 liegt gut einen Zoll vor der unteren Bande, die 7 rechts davon, die 8 und die 9 ' +
    'oben links. Der Weiße kommt von rechts an der 7 vorbei an die untere Bande und trifft ' +
    'die 6 von dort aus: Sie geht nach links oben an die Bande, der Weiße über die linke ' +
    'und die obere Bande hinter die 9.',
  balls: [
    { id: 'w', kind: 'cue', x: 87.5, y: 12.43 },
    DR19_SECHS,
    standardKugel(7, 49.79, 5.97),
    standardKugel(8, 31.2, 37.64),
    standardKugel(9, 24.91, 37.67),
  ],
  paths: [
    {
      id: 'weg',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: { x: 43.23, y: DR_UNTEN }, rail: true }, { to: DR19_GEIST }],
    },
    {
      id: 'weiss-danach',
      ballId: null,
      from: DR19_GEIST,
      role: 'cue',
      segments: [
        { to: { x: DR_LINKS, y: 32.38 }, rail: true },
        { to: { x: 18.55, y: DR_OBEN }, rail: true },
        { to: DR19_WEISS_ENDE },
      ],
    },
    { id: 'kugel', ballId: 'o6', role: 'object', segments: [{ to: DR19_SECHS_ENDE }] },
  ],
  fields: [endlageFeld('weiss', DR19_WEISS_ENDE), endlageFeld('kugel', DR19_SECHS_ENDE)],
  countMax: 10,
  skills: ['safety', 'rail', 'thinCut'],
  shotType: 'safety',
  difficulty: 8,
  speed: 4,
  coachNotes:
    'Kein Einlochen. Bande und 6 zugleich treffen, die Bande eher zuerst: So geht die 6 ' +
    'steil von der Bande weg. Oberhalb der Mitte und kräftig, der Weiße braucht Tempo für zwei ' +
    'Banden bis hinter die 9. ' +
    DR_WERTUNG,
}

// Nr. 20 - Tickie hide (9-Ball): erst die obere Bande, dann fast voll die 6.
const DR20_WEISS = { x: 18.65, y: 24.57 }
const DR20_SECHS = standardKugel(6, 62.48, 45.93)
const DR20_SECHS_ENDE: Point = { x: 98.61, y: 18.62 }
const DR20_GEIST = drGeist(DR20_SECHS, DR20_SECHS_ENDE)
const DR20_BANDE = beiY(DR20_WEISS, { x: DR20_GEIST.x, y: 2 * DR_OBEN - DR20_GEIST.y }, DR_OBEN)
const DR20_WEISS_ENDE: Point = { x: 74.2, y: 48.19 }

const SAFE_BANDE_KUGEL_BANDE: LayoutSpec = {
  slug: 'safe-bande-kugel-bande',
  spin: { x: 0, y: 0.35 },
  spinMark: { x: 25, y: 12.5 },
  level: 'C',
  since: 112,
  name: 'Bande, Kugel, Bande',
  description:
    'Die 6, die 8 und die 7 liegen oben vor der Bande in einer Reihe, der Weiße links in der ' +
    'Tischmitte. Der Weiße trifft zuerst die obere Bande und dann die 6 fast voll: Die 6 geht ' +
    'nach rechts unten an die Bande, der Weiße läuft an der oberen Bande entlang hinter die 8.',
  balls: [
    { id: 'w', kind: 'cue', ...DR20_WEISS },
    DR20_SECHS,
    standardKugel(7, 87.36, 45.86),
    standardKugel(8, 74.82, 45.86),
    standardKugel(9, 24.63, 37.6),
  ],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: DR20_BANDE, rail: true }, { to: DR20_GEIST }] },
    {
      id: 'weiss-danach',
      ballId: null,
      from: DR20_GEIST,
      role: 'cue',
      segments: [{ to: { x: 68.53, y: DR_OBEN }, rail: true }, { to: DR20_WEISS_ENDE }],
    },
    { id: 'kugel', ballId: 'o6', role: 'object', segments: [{ to: DR20_SECHS_ENDE }] },
  ],
  fields: [endlageFeld('weiss', DR20_WEISS_ENDE), endlageFeld('kugel', DR20_SECHS_ENDE)],
  countMax: 10,
  skills: ['safety', 'rail', 'follow'],
  shotType: 'safety',
  difficulty: 7,
  speed: 3,
  coachNotes:
    'Kein Einlochen. Die Bande knapp vor der 6 anspielen, oberhalb der Mitte: Der Weiße ' +
    'trifft die 6 fast voll, prallt zur Bande zurück und rollt an ihr entlang bis hinter die ' +
    '8. ' +
    DR_WERTUNG,
}

const DR_DAVE_SAFES_4: LayoutSpec[] = [
  SAFE_KICK_UND_STEHEN,
  SAFE_RUECKLAEUFER_VERSTECKEN,
  SAFE_STOPP_ZWEI_BANDEN,
  SAFE_ERST_BANDE_DANN_DUENN,
  SAFE_BANDE_KUGEL_BANDE,
]

// ---------------------------------------------------------------------------
// Referenz-Linien nach Ralph Eckert. Die Laufwege der Weissen sind gerechnet:
// Nach dem Treffer gleitet der Weisse zuerst auf der Tangente und biegt mit
// dem Nachlauf nach vorn ab, bis er rollt (Gleitreibung 0,2, Rollreibung
// 0,01 - mit dieser Rollreibung traegt Tempo 1 den Weissen eine Tischlaenge,
// wie in domain/tempo.ts gemessen). Die Gleitstrecke ist genau eine Parabel,
// also ein quadratisches Kurvenstueck: Kontrollpunkt ist der Schnitt der
// Tangente mit der Richtung, in der der Weisse danach rollt. An der Bande
// wird gespiegelt, ohne Effet aus der Bande.

const REF_WERTUNG_WEISS =
  'Ein Durchgang sind fünf Stöße aus derselben Lage, je Stoß 1 Punkt, wenn der Weiße im ' +
  'Feld liegen bleibt. Höchstens 5 Punkte je Durchgang. ' +
  'Drei Durchgänge. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.'

const REF_WERTUNG_LOCHEN =
  'Ein Durchgang sind fünf Stöße aus derselben Lage, je Stoß bis zu 2 Punkte: 1 Punkt, wenn ' +
  'die 1 fällt, und 1 Punkt, wenn der Weiße im Feld liegen bleibt. Fällt der Weiße, zählt ' +
  'der Stoß nichts. Höchstens 10 Punkte je Durchgang. ' +
  'Drei Durchgänge. Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.'

// Linie 1: Der Weisse liegt mit der Aussenkante am Kopfpunkt und geht gerade
// an die Bande und zurueck. Wo er auf dieser Linie auch liegt, er kommt am
// selben Diamanten an.
const REF1_KURZ_START: Point = { x: TABLE.headSpot.x - R, y: TABLE.headSpot.y }
const REF1_KURZ_ENDE: Point = { x: TABLE.ballDiameter, y: TABLE.headSpot.y }
const REF1_LANG_START: Point = { x: TABLE.headSpot.x, y: TABLE.headSpot.y - R }
const REF1_LANG_ENDE: Point = { x: TABLE.headSpot.x, y: TABLE.width - TABLE.ballDiameter }

const REFERENZ_1_KURZ: LayoutSpec = {
  slug: 'referenzlinie-1-kurze-bande',
  spinMark: { x: 50, y: 12.5 },
  level: 'A',
  since: 114,
  name: 'Referenzlinie 1: gerade an die kurze Bande',
  description:
    'Der Weiße liegt mit der Außenkante am Kopfpunkt. Gerade an die rechte kurze Bande ' +
    'spielen: Er kommt auf derselben Linie zurück, über den Kopfpunkt, bis vor den mittleren ' +
    'Diamanten der linken kurzen Bande.',
  balls: [{ id: 'w', kind: 'cue', ...REF1_KURZ_START }],
  paths: [
    {
      id: 'weg',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: { x: DR_RECHTS, y: TABLE.headSpot.y }, rail: true }, { to: REF1_KURZ_ENDE }],
    },
  ],
  fields: [endlageFeld('weiss', REF1_KURZ_ENDE)],
  countMax: 5,
  skills: ['position'],
  shotType: 'position',
  difficulty: 3,
  speed: 1.75,
  coachNotes:
    'Mitte des Weißen, ohne Effet, gerade durchstoßen. Weicht er auf dem Rückweg nach oben ' +
    'oder unten ab, war der Stoß nicht gerade oder hatte Seiteneffet. Die Linie gilt überall: ' +
    'Liegt der Weiße weiter vorn oder hinten auf ihr, kommt er am selben Diamanten an. ' +
    REF_WERTUNG_WEISS,
}

const REFERENZ_1_LANG: LayoutSpec = {
  slug: 'referenzlinie-1-lange-bande',
  spinMark: { x: 62.5, y: 25 },
  level: 'A',
  since: 114,
  name: 'Referenzlinie 1: gerade an die lange Bande',
  description:
    'Der Weiße liegt mit der Außenkante am Kopfpunkt. Gerade an die untere lange Bande ' +
    'spielen, auf Diamant 2: Er kommt auf derselben Linie zurück bis vor Diamant 2 der oberen ' +
    'Bande.',
  balls: [{ id: 'w', kind: 'cue', ...REF1_LANG_START }],
  paths: [
    {
      id: 'weg',
      ballId: 'w',
      role: 'cue',
      segments: [{ to: { x: TABLE.headSpot.x, y: DR_UNTEN }, rail: true }, { to: REF1_LANG_ENDE }],
    },
  ],
  fields: [endlageFeld('weiss', REF1_LANG_ENDE)],
  countMax: 5,
  skills: ['position'],
  shotType: 'position',
  difficulty: 3,
  speed: 0.75,
  coachNotes:
    'Mitte des Weißen, ohne Effet, gerade durchstoßen. Der Weg ist kurz, schon ein kleiner ' +
    'Fehler zeigt sich an der oberen Bande: Kommt der Weiße neben Diamant 2 an, war der Stoß ' +
    'schief oder hatte Seiteneffet. ' +
    REF_WERTUNG_WEISS,
}

// Linie 2: Weisser auf dem Kopfpunkt, die 1 auf dem Fusspunkt, in die Ecke
// rechts oben (Schnitt 46,9 Grad). Gerechnet mit 38,9 Zoll/s am Treffpunkt
// (Tempo 2,45 ab Kopfpunkt): Bande rechts bei (98,88|8,29), unten bei
// (86,47|1,13), Endlage auf der Kopflinie bei (25|36,62).
const REF2_EINS = standardKugel(1, TABLE.footSpot.x, TABLE.footSpot.y)
const REF2_ECKE = pocketAimPoint(POCKET_BY_ID.tr)
const REF2_GEIST = drGeist(REF2_EINS, REF2_ECKE)
const REF2_ENDE: Point = { x: 25, y: 36.62 }

const REFERENZ_2: LayoutSpec = {
  slug: 'referenzlinie-2-kopfpunkt-fusspunkt',
  spin: { x: 0, y: 0.4 },
  spinMark: { x: 50, y: 12.5 },
  level: 'B',
  since: 114,
  name: 'Referenzlinie 2: Kopfpunkt, Fußpunkt, Ecke',
  description:
    'Der Weiße liegt auf dem Kopfpunkt, die 1 auf dem Fußpunkt. Die 1 in die Ecke rechts oben, ' +
    'weich und mit Nachlauf: Der Weiße geht an die rechte kurze und die untere lange Bande und ' +
    'läuft zurück bis auf die Kopflinie bei Diamant 2.',
  balls: [{ id: 'w', kind: 'cue', x: TABLE.headSpot.x, y: TABLE.headSpot.y }, REF2_EINS],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: REF2_GEIST }] },
    {
      id: 'weiss-danach',
      ballId: null,
      from: REF2_GEIST,
      role: 'cue',
      segments: [
        { to: { x: 75.65, y: 21.7 }, curve: { x: 74.4, y: 22.42 } },
        { to: { x: DR_RECHTS, y: 8.29 }, rail: true },
        { to: { x: 86.47, y: DR_UNTEN }, rail: true },
        { to: REF2_ENDE },
      ],
    },
    { id: 'eins', ballId: 'o1', role: 'object', segments: [{ to: REF2_ECKE }] },
  ],
  fields: [endlageFeld('weiss', REF2_ENDE)],
  countMax: 10,
  skills: ['follow', 'position', 'cut'],
  shotType: 'position',
  difficulty: 5,
  speed: 2.5,
  coachNotes:
    'Die Grundlinie für Stellung über die ganze Tischlänge. Oberhalb der Mitte, ohne Effet ' +
    'zur Seite, weich: Der Weiße trifft die rechte kurze Bande gut 8 Zoll über der Ecke, die ' +
    'untere Bande kurz vor Diamant 7 und kommt auf der Kopflinie bei Diamant 2 an. Liegt er ' +
    'davor oder dahinter, stimmte das Tempo nicht; kommt er weiter oben oder unten an, war ' +
    'Effet im Spiel. ' +
    REF_WERTUNG_LOCHEN,
}

// Linie 3: Genau 45 Grad - der Weisse liegt auf Diamant 3 der Mittellinie, die
// 1 so, dass der Geisterball auf derselben Diagonale liegt, in die obere
// Mitteltasche. Die Tangente laeuft waagerecht auf y = 37,5. Mit Nachlauf
// rollt der Weisse 15,97 Grad weiter vorn; gerechnet mit 19,0 Zoll/s am
// Treffpunkt bleibt er bei (75|44,56) liegen, 7 Zoll ueber der Tangente.
// Ohne Bande laege er auf halber Tischlaenge 13,9 Zoll darueber - gut ein
// Diamant.
const REF3_EINS = standardKugel(1, 50, 37.5 + TABLE.ballDiameter)
const REF3_TASCHE = pocketAimPoint(POCKET_BY_ID.tm)
const REF3_GEIST = drGeist(REF3_EINS, REF3_TASCHE)
const REF3_ENDE: Point = { x: 75, y: 44.56 }

const REFERENZ_3: LayoutSpec = {
  slug: 'referenzlinie-3-45-grad',
  spin: { x: 0, y: 0.4 },
  spinMark: { x: 75, y: 18.75 },
  level: 'B',
  since: 114,
  name: 'Referenzlinie 3: die 45°-Linie',
  description:
    'Der Weiße liegt auf Diamant 3 der Mittellinie, die 1 genau 45° dazu vor der oberen ' +
    'Mitteltasche. Die 1 in die Mitteltasche, mit natürlichem Lauf: Der Weiße weicht von der ' +
    'Tangente (blau) nach vorn ab und bleibt bei Diamant 6 liegen, 7 Zoll über ihr.',
  balls: [{ id: 'w', kind: 'cue', x: 37.5, y: 25 }, REF3_EINS],
  paths: [
    { id: 'weg', ballId: 'w', role: 'cue', segments: [{ to: REF3_GEIST }] },
    {
      id: 'weiss-danach',
      ballId: null,
      from: REF3_GEIST,
      role: 'cue',
      segments: [{ to: { x: 50.67, y: 37.6 }, curve: { x: 50.33, y: 37.5 } }, { to: REF3_ENDE }],
    },
    { id: 'eins', ballId: 'o1', role: 'object', segments: [{ to: REF3_TASCHE }] },
    {
      id: 'tangente',
      ballId: null,
      from: REF3_GEIST,
      role: 'secondary',
      segments: [{ to: { x: DR_RECHTS, y: REF3_GEIST.y } }],
    },
  ],
  fields: [endlageFeld('weiss', REF3_ENDE)],
  countMax: 10,
  skills: ['follow', 'position', 'cut'],
  shotType: 'position',
  difficulty: 5,
  speed: 0.75,
  coachNotes:
    'Oberhalb der Mitte, ohne Effet zur Seite, weich. Die blaue Linie ist die 90°-Tangente: ' +
    'Auf ihr käme der Weiße an der rechten kurzen Bande bei Diamant 3 an. Mit natürlichem Lauf ' +
    'weicht er nach vorn ab, auf halber Tischlänge um etwa einen Diamanten – mit mehr Tempo ' +
    'trifft er die obere Bande gut 9 Zoll vor der Ecke statt der kurzen Bande. Wer nur mit der ' +
    'Tangente rechnet, schickt den Weißen so in die Ecktasche. ' +
    REF_WERTUNG_LOCHEN,
}

const REFERENZLINIEN: LayoutSpec[] = [REFERENZ_1_KURZ, REFERENZ_1_LANG, REFERENZ_2, REFERENZ_3]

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
    slug: 'tempo-viertel',
    level: 'B',
    since: 34,
    name: 'Geschwindigkeits-Kontrolle in Viertel-Schritten',
    description:
      'Vier Kugeln liegen auf den vier Bahnen zwischen den Längs-Diamanten, einen Diamanten vor ' +
      'der Fußbande. Jede läuft gerade an die Kopfbande und zurück in ihr Feld: Speed 1, 1,25, ' +
      '1,5 und 1,75 – Tempo und Geradlinigkeit zugleich.',
    // Gemessen am Bild der Uebung: die Kugeln liegen auf 7 Diamanten, je in
    // der Mitte einer Bahn. Die Felder sind zwei Diamanten lang und eine
    // Bahn breit; nur Speed 1 endet an der Kopfbande und ist einen Diamanten
    // lang. Kugel 1 liegt unten, Kugel 4 oben.
    balls: [1, 2, 3, 4].map(bahnKugel),
    paths: [bahnWeg(1, DIA / 2), bahnWeg(2, 2 * DIA), bahnWeg(3, 4 * DIA), bahnWeg(4, 6 * DIA)],
    fields: [
      { id: 'f1', x: 0, y: 0, w: DIA, h: DIA, label: 'Speed 1' },
      { id: 'f2', x: DIA, y: DIA, w: 2 * DIA, h: DIA, label: 'Speed 1,25' },
      { id: 'f3', x: 3 * DIA, y: 2 * DIA, w: 2 * DIA, h: DIA, label: 'Speed 1,5' },
      { id: 'f4', x: 5 * DIA, y: 3 * DIA, w: 2 * DIA, h: DIA, label: 'Speed 1,75' },
    ],
    countMax: 4,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    speed: 1.5,
    coachNotes:
      'Kugel 1 bis 4 der Reihe nach direkt anspielen, ein klein wenig über der Mitte und ohne ' +
      'Effet, gerade an die Kopfbande. Kugel 1 läuft eine Tischlänge, Kugel 2 etwa 1,25, Kugel 3 ' +
      '1,5 und Kugel 4 1,75 Tischlängen. ' +
      'Spiel hat jede Kugel zwei Diamanten in der Länge, aber nur einen in der Breite: ungewolltes ' +
      'Effet trägt sie aus ihrer Bahn. So zeigt sich schnell, ob Tempo und Geradlinigkeit zugleich ' +
      'stimmen. ' +
      'Foul ohne Punkt: eine andere Kugel oder eine lange Bande berührt, Kugel gefallen oder ihre ' +
      'Mitte außerhalb des Feldes. Gespielte Kugeln bleiben liegen. ' +
      'Nach dem Durchgang die Punkte eintragen: einer je Kugel, die sauber in ihrem Feld liegt.',
  },
  {
    slug: 'tempo-eins-bis-vier',
    level: 'B',
    since: 35,
    name: 'Stoß-Geschwindigkeit 1–4',
    description:
      'Vier Kugeln liegen auf Diamant 6, je eine auf den vier Bahnen zwischen den Längs-Diamanten. ' +
      'Kugel 1 läuft eine Tischlänge, Kugel 2 zwei, Kugel 3 drei und Kugel 4 vier: 1 und 3 bleiben ' +
      'im linken Zielfeld liegen, 2 und 4 im rechten.',
    // Gemessen am Bild der Uebung: die Zielfelder sind die weissen Enden,
    // links 0 bis 24, rechts 76 bis 100, ueber die ganze Breite. Die Kugeln
    // liegen bei 76,1 mitten auf ihren Bahnen. Kugel 1 laeuft ohne Bande
    // nach links (Pfeilspitze bei 12,2), jede weitere nimmt eine Bande mehr.
    balls: [1, 2, 3, 4].map(speedKugel),
    paths: [1, 2, 3, 4].map(speedWeg),
    fields: [
      {
        id: 'links',
        x: 0,
        y: 0,
        w: 2 * DIA,
        h: TABLE.width,
        label: 'Speed 1 · 3',
        labels: [speedAufschrift(1), speedAufschrift(3)],
      },
      {
        id: 'rechts',
        x: 6 * DIA,
        y: 0,
        w: 2 * DIA,
        h: TABLE.width,
        label: 'Speed 2 · 4',
        labels: [speedAufschrift(2), speedAufschrift(4)],
      },
    ],
    countMax: 4,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    speed: 2.5,
    coachNotes:
      'Kugel 1 bis 4 der Reihe nach direkt anspielen, ein klein wenig über der Mitte und ohne ' +
      'Effet, gerade in Richtung Kopfbande. Kugel 1 läuft eine Tischlänge ins linke Zielfeld, ' +
      'Kugel 2 zwei ins rechte, Kugel 3 drei ins linke und Kugel 4 vier ins rechte. ' +
      'Ein Punkt je Kugel, deren Mitte in ihrem Zielfeld liegen bleibt. Die Felder sind so breit ' +
      'wie der Tisch: vier Diamanten Spiel in der Richtung. ' +
      'Foul ohne Punkt: eine andere Kugel berührt, Kugel gefallen oder ihre Mitte außerhalb des ' +
      'Feldes. Gespielte Kugeln bleiben liegen. ' +
      'Die Kontrolle der Stoß-Geschwindigkeit ist der Schlüssel zum Positionsspiel. ' +
      'Drei Durchgänge. Den Zielwert für 100 % setzt der SFA-Teil: in Teil 1 sind es 3,33, ' +
      'in Teil 2 alle 4 Punkte je Durchgang.',
  },
  {
    slug: 'stoss-geradlinigkeit',
    level: 'B',
    since: 36,
    name: 'Stoß-Geradlinigkeit',
    description:
      'Drei Weiße liegen auf Diamant 6, je einer auf einer Längs-Diamant-Linie; auf Diamant 2 ' +
      'steht vor jedem eine Gasse aus zwei Kugeln. Der Weiße läuft mit Speed 2 durch die Gasse ' +
      'an die Kopfbande, durch dieselbe Gasse zurück und bleibt im Zielfeld am Fußende liegen.',
    // Gemessen am Bild der Uebung (4,24 Pixel je Einheit): die Weissen liegen
    // bei 75,0 auf den Linien 37,5 / 25 / 12,5 (Abstand 12,06), die
    // Gassenkugeln bei 25,0 jeweils 3,32 ueber und unter der Linie; mit
    // HALBE_GASSE = 3,375 bleiben zwei Kugelbreiten lichte Weite. Das Zielfeld
    // ist der weisse Bereich von 75,2 bis 98,3, ueber die ganze Breite; hier
    // reicht es bis zur Bande. Die Pfeile im Bild enden bei 92,9, hier wie bei
    // Stoss-Geschwindigkeit 1-4 in der Mitte des Feldes.
    // Das Dreieck im Bild zeigt nur, wo sonst aufgebaut wird; es gehoert
    // nicht zur Uebung.
    balls: [
      ...[1, 2, 3].map(geradeWeisser),
      ...[1, 2, 3].flatMap(geradeGasse),
    ],
    paths: [1, 2, 3].map(geradeWeg),
    fields: [
      {
        id: 'ziel',
        x: 6 * DIA,
        y: 0,
        w: 2 * DIA,
        h: TABLE.width,
        label: 'Speed 2',
        // Wie im Bild: zwischen dem ersten und dem zweiten Weg.
        labels: [{ text: 'Speed 2', at: { x: 7 * DIA, y: 2.5 * DIA } }],
      },
    ],
    countMax: 3,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    speed: 2,
    coachNotes:
      'Ein Durchgang sind die drei Weißen, einer nach dem anderen, effetfrei mit Speed 2. ' +
      'Ein Punkt für jeden Stoß, bei dem der Weiße durch die Gasse läuft, die Kopfbande berührt, ' +
      'durch dieselbe Gasse zurückkommt und im Zielfeld liegen bleibt – die Kugelmitte entscheidet. ' +
      'Foul ohne Punkt: eine Gassenkugel berührt, hin oder zurück, der Weiße gefallen oder außerhalb ' +
      'des Zielfeldes liegen geblieben. Verschobene Gassenkugeln vor dem nächsten Stoß zurücklegen. ' +
      'Die Gasse lässt nur zwei Kugelbreiten Spiel: jedes ungewollte Effet trägt den Weißen hinaus. ' +
      'Vier Durchgänge; 2,5 von 3 Punkten je Durchgang sind 100 %, das Beste ist 3-3-3-3.',
  },
  {
    slug: 'nachlauf-ecke',
    level: 'B',
    since: 37,
    name: 'Nachlauf in die Ecke',
    description:
      'Sechs Kugeln liegen auf Diamant 3, je drei vor den beiden Ecktaschen an der Kopfbande, ' +
      'anderthalb Kugelbreiten voneinander. Der Weiße steht auf Diamant 5 auf der Geraden durch ' +
      'Kugel und Ecktasche. Mit Nachlauf fällt die Kugel, und der Weiße läuft ihr in die ' +
      'Positionszone vor der Tasche nach.',
    // Gemessen am Bild der Uebung (4,23 Pixel je Einheit): die Kugeln bei
    // 37,3 auf 46,4 / 43,0 / 39,7 und 10,1 / 6,7 / 3,3 - Diamant 3 im Abstand
    // von anderthalb Kugelbreiten (3,375). Die Weissen stehen im Bild bei
    // 62,4 auf 45,9 / 40,1 / 34,2 und 15,8 / 10,0 / 4,1; die Gerade aus
    // Taschen-Zielpunkt und Kugel trifft Diamant 5 bei 45,4 / 39,7 / 33,9 -
    // hoechstens 0,5 daneben, der Stoss ist gerade. Die Positionszonen sind
    // im Bild Felder von 11 x 10 in den Ecken; hier ein Diamant im Quadrat.
    balls: [...[1, 2, 3, 4, 5, 6].map(eckWeisser), ...[1, 2, 3, 4, 5, 6].map(eckKugel)],
    paths: [...[1, 2, 3, 4, 5, 6].map(eckZiellinie), ...[1, 2, 3, 4, 5, 6].map(eckWeg)],
    fields: [
      { id: 'zone-oben', x: 0, y: TABLE.width - DIA, w: DIA, h: DIA, label: 'Positionszone' },
      { id: 'zone-unten', x: 0, y: 0, w: DIA, h: DIA, label: 'Positionszone' },
    ],
    countMax: 12,
    skills: ['follow'],
    shotType: 'position',
    difficulty: 4,
    // Das Buch nennt kein Tempo. Der Weisse muss nach dem Treffer noch die
    // knapp drei Diamanten bis in die Zone schaffen.
    speed: 2,
    coachNotes:
      'Ein Durchgang sind die sechs Kugeln, jede mit Nachlauf in ihre Ecktasche. Der Weiße ' +
      'darf vor jedem Stoß auf der Linie von Diamant 5 verlegt werden. ' +
      'Je Kugel gibt es bis zu zwei Punkte: einen für den Treffer, wenn die Kugel fällt, und ' +
      'einen für die Position, wenn die Mitte des Weißen danach in der Positionszone vor der ' +
      'Tasche liegt. Läuft der Weiße der Kugel in die Tasche nach, ist das die perfekte ' +
      'Position und zählt ebenfalls. Einen Positionspunkt gibt es nur zusammen mit dem Treffer. ' +
      'Oberhalb der Mitte treffen, ohne Effet zur Seite. ' +
      'Drei Durchgänge; 11 von 12 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'ruecklauf-bande',
    level: 'B',
    since: 38,
    name: 'Rücklauf über die Bande',
    description:
      'Derselbe Aufbau wie beim Nachlauf in die Ecke: sechs Kugeln auf Diamant 3 vor den beiden ' +
      'Ecktaschen, der Weiße auf Diamant 5 gerade dahinter. Diesmal mit Zugball – die Kugel fällt, ' +
      'der Weiße läuft zurück an die kurze Bande hinter sich und von dort in die Positionszone.',
    // Kugeln und Weisse liegen im Bild wie bei der Nachlauf-Uebung:
    // Kugeln bei 37,9 auf 46,8 / 43,4 / 40,0 und 9,9 / 6,5 / 3,1, Weisse
    // bei 63,3 auf 46,5 / 40,4 / 34,4 und 15,8 / 9,8 / 3,8 (4,18 Pixel je
    // Einheit). Die Positionszone ist der weisse Bereich ab 76,3 bis an die
    // Bande, ueber die ganze Breite; hier ab Diamant 6 wie bei der
    // Stoss-Geradlinigkeit. Gezeichnet ist nur der Rueckweg des Weissen, wie
    // bei der Ruecklauf-Wirkung: die Ziellinie davor laege darunter.
    balls: [...[1, 2, 3, 4, 5, 6].map(eckWeisser), ...[1, 2, 3, 4, 5, 6].map(eckKugel)],
    paths: [...[1, 2, 3, 4, 5, 6].map(ruecklaufBandeWeg), ...[1, 2, 3, 4, 5, 6].map(eckWeg)],
    fields: [
      {
        id: 'zone',
        x: 6 * DIA,
        y: 0,
        w: 2 * DIA,
        h: TABLE.width,
        label: 'Positionszone',
        // Wie im Bild: mitten in der Zone, zwischen den beiden Haelften.
        labels: [{ text: 'Positionszone', at: { x: 7 * DIA, y: TABLE.width / 2 } }],
      },
    ],
    countMax: 12,
    skills: ['draw'],
    shotType: 'position',
    difficulty: 5,
    // Das Buch nennt kein Tempo. Der Weisse laeuft nach dem Treffer gut
    // sechzig Zoll zurueck an die Bande und wieder ein Stueck heraus.
    speed: 2.5,
    coachNotes:
      'Ein Durchgang sind die sechs Kugeln, jede mit Zugball in ihre Ecktasche. Der Weiße ' +
      'darf vor jedem Stoß auf der Linie von Diamant 5 verlegt werden. ' +
      'Je Kugel gibt es bis zu zwei Punkte: einen für den Treffer, wenn die Kugel fällt, und ' +
      'einen für die Position, wenn die Mitte des Weißen danach in der Positionszone liegt. ' +
      'Einen Positionspunkt gibt es nur zusammen mit dem Treffer. ' +
      'Der Weiße muss auf dem Weg in die Zone die kurze Bande hinter sich berühren; eine ' +
      'lange Bande darf er nur bei den beiden äußeren Kugeln, 1 und 4, berühren – sonst ' +
      'gibt es keinen Positionspunkt. ' +
      'Deutlich unterhalb der Mitte treffen, ohne Effet zur Seite. ' +
      'Drei Durchgänge; 10 von 12 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'kleiner-positionsbereich-1',
    level: 'B',
    since: 39,
    name: 'Kleiner Positionsbereich 1',
    description:
      'Fünf Kugeln liegen auf einem Bogen um die obere Mitteltasche, gut zehn Zoll vom ' +
      'Taschenmund. Alle fünf der Reihe nach in die Mitteltasche spielen, ohne dass der Weiße ' +
      'eine Bande berührt. Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der erste ' +
      'Stoß kommt aus der Hand.',
    // Der Weisse liegt da, wo ihn das Buch zeichnet (62,48 / 37,15): ein
    // Beispiel, denn die Uebung beginnt mit Ball in Hand auf dem ganzen
    // Tisch. Der Weg zeigt wie im Buch den ersten Stoss: Kugel 1 in die
    // Mitteltasche, der Weisse laeuft danach fast senkrecht nach unten
    // (Pfeilspitze bei 58,04 / 33,04).
    balls: [{ id: 'w', kind: 'cue', x: 5 * DIA, y: 37.15 }, ...[1, 2, 3, 4, 5].map(bogenKugel)],
    paths: [
      {
        id: 'weiss',
        ballId: 'w',
        role: 'cue',
        segments: [{ to: ghostBall(bogenKugel(1), grossZiel('tm')) }, { to: { x: 58, y: 33 } }],
      },
      { id: 'tasche1', ballId: 'o1', role: 'object', segments: [{ to: grossZiel('tm') }] },
    ],
    fields: [],
    countMax: 5,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    // Kein Tempo vorgegeben. Die Wege zwischen den Kugeln sind kurz.
    speed: 1,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, danach wird jeder Stoß von dort gespielt, wo ' +
      'der Weiße liegen bleibt. Die Kugeln werden der Reihe nach gespielt, von einem Ende des ' +
      'Bogens zum anderen, jede in die obere Mitteltasche. ' +
      'Der Weiße darf keine Bande berühren. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünf je Durchgang. ' +
      'Foul ohne Punkt: die Kugel fällt nicht oder nicht in die Mitteltasche, der Weiße berührt ' +
      'eine Bande oder eine andere Kugel, oder er fällt. Schon erzielte Punkte bleiben stehen; ' +
      'nach einem Foul beginnt der nächste Durchgang neu mit allen fünf Kugeln und Ball in Hand. ' +
      'Worum es geht: den Weißen mit kleinen Wegen immer wieder so legen, dass die nächste Kugel ' +
      'gerade genug Schnitt hat, um ihn ohne Bande weiterzubringen. ' +
      'Drei Durchgänge á 5 Kugeln; 3,33 von 5 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'kleiner-positionsbereich-2',
    level: 'B',
    since: 40,
    name: 'Kleiner Positionsbereich 2',
    description:
      'Fünf Kugeln liegen auf der Längsmitte aneinander, die erste an der Kopfbande. Alle fünf ' +
      'der Reihe nach von außen nach innen in dieselbe Ecktasche spielen. Gestoßen wird von dort, ' +
      'wo der Weiße liegen bleibt; nur der erste Stoß kommt aus der Hand.',
    // Der Weisse liegt da, wo ihn das Buch zeichnet (2,49 / 17,65): ein
    // Beispiel, denn die Uebung beginnt mit Ball in Hand auf dem ganzen
    // Tisch. Der Weg zeigt wie im Buch den ersten Stoss: Kugel 1 die Bande
    // entlang in die Ecke, der Weisse prallt nach rechts unten ab
    // (Pfeilspitze bei 6,75 / 16,94). Das Buch zeichnet auch den Weg der
    // Kugel 2 in dieselbe Ecke.
    balls: [{ id: 'w', kind: 'cue', x: 2.5, y: 17.65 }, ...[1, 2, 3, 4, 5].map(reihenKugel)],
    paths: [
      {
        id: 'weiss',
        ballId: 'w',
        role: 'cue',
        segments: [{ to: ghostBall(reihenKugel(1), reihenZiel(1)) }, { to: { x: 6.75, y: 17 } }],
      },
      reihenWeg(1),
      reihenWeg(2),
    ],
    fields: [],
    countMax: 5,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    // Kein Tempo vorgegeben. Die Wege sind kurz.
    speed: 1,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, danach wird jeder Stoß von dort gespielt, wo ' +
      'der Weiße liegen bleibt. Die Kugeln werden der Reihe nach angespielt, von außen nach ' +
      'innen – zuerst die an der Bande –, und alle in dieselbe Ecktasche versenkt. ' +
      'Unbeteiligte Kugeln darf der Weiße nicht berühren. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens fünf je Durchgang. ' +
      'Nach einem Foul beginnt der nächste Durchgang; schon erzielte Punkte bleiben stehen. ' +
      'Worum es geht: die Wahl der nächsten Stellung. Der Weiße muss nach jedem Stoß so liegen, ' +
      'dass die nächste Kugel aus der Reihe in dieselbe Ecke geht, ohne die übrigen zu stören. ' +
      'Drei Durchgänge á 5 Kugeln; 3,33 von 5 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'grosser-positionsbereich-1',
    level: 'B',
    since: 41,
    name: 'Großer Positionsbereich 1',
    description:
      'Sechs Kugeln liegen auf zwei Querlinien: 1, 3 und 5 auf dem Fußpunkt und darüber bis kurz ' +
      'vor die lange Bande, 2, 4 und 6 auf dem Kopfpunkt und darunter. Alle sechs der Reihe nach ' +
      'direkt versenken – 1, 3 und 5 in die Ecke oben rechts, 2, 4 und 6 in die Ecke unten links. ' +
      'Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der erste Stoß kommt aus der Hand.',
    // Der Weisse liegt da, wo ihn das Buch zeichnet (72,73 / 17,68): ein
    // Beispiel, denn die Uebung beginnt mit Ball in Hand. Der Weg zeigt wie
    // im Buch den ersten Stoss: Kugel 1 in die Ecke, der Weisse laeuft
    // hinueber zur Kugel 2 (Pfeilspitze bei 28,1 / 35,2). Das Buch zeichnet
    // auch den Weg der Kugel 2 in ihre Ecke.
    balls: [{ id: 'w', kind: 'cue', x: 72.75, y: 17.7 }, ...[1, 2, 3, 4, 5, 6].map(querKugel)],
    paths: [
      {
        id: 'weiss',
        ballId: 'w',
        role: 'cue',
        segments: [{ to: ghostBall(querKugel(1), querZiel(1)) }, { to: { x: 28, y: 35.25 } }],
      },
      querWeg(1),
      querWeg(2),
    ],
    fields: [],
    countMax: 6,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Zwischen den beiden Linien liegt eine halbe
    // Tischlaenge, der Weisse muss sie bei jedem Stoss queren.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, danach wird jeder Stoß von dort gespielt, wo ' +
      'der Weiße liegen bleibt. Die Kugeln werden der Reihenfolge nach direkt versenkt, 1 bis 6. ' +
      'Nur die beiden bezeichneten Ecktaschen gelten: 1, 3 und 5 oben rechts, 2, 4 und 6 unten ' +
      'links. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens sechs je Durchgang. ' +
      'Nach einem Foul beginnt der nächste Durchgang; schon erzielte Punkte bleiben stehen. ' +
      'Worum es geht: nach jedem Stoß quer über den Tisch so zu liegen, dass die nächste Kugel ' +
      'in ihre Ecke geht – die Übung lädt zum Ausprobieren ein, bis man seine eigene Lösung ' +
      'gefunden hat. ' +
      'Drei Durchgänge á 6 Kugeln; 3,33 von 6 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'grosser-positionsbereich-2',
    level: 'B',
    since: 42,
    name: 'Großer Positionsbereich 2',
    description:
      'Sechs Kugeln liegen auf der Längsmitte: 1, 3 und 5 vom Fußpunkt bis kurz vor die ' +
      'Fußbande, 2, 4 und 6 vom Kopfpunkt bis kurz vor die Kopfbande. Alle sechs der Reihe nach ' +
      'direkt versenken – 1, 3 und 5 in eine Ecke rechts, 2, 4 und 6 in eine Ecke links. ' +
      'Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der erste Stoß kommt aus der Hand.',
    // Der Weisse liegt da, wo ihn das Buch zeichnet (72,00 / 18,07): ein
    // Beispiel, denn die Uebung beginnt mit Ball in Hand. Der Weg zeigt wie
    // im Buch den ersten Stoss: Kugel 1 in die Ecke oben rechts, der Weisse
    // laeuft hinueber vor Kugel 2 (Pfeilspitze bei etwa 29,3 / 34,7). Das
    // Buch zeichnet dazu die Wege der Kugeln 2 und 4.
    balls: [{ id: 'w', kind: 'cue', x: 72, y: 18.05 }, ...[1, 2, 3, 4, 5, 6].map(laengsKugel)],
    paths: [
      {
        id: 'weiss',
        ballId: 'w',
        role: 'cue',
        segments: [
          { to: ghostBall(laengsKugel(1), pocketAimPoint(POCKET_BY_ID.tr)) },
          { to: { x: 29.25, y: 34.75 } },
        ],
      },
      laengsWeg(1),
      laengsWeg(2),
      laengsWeg(4),
    ],
    fields: [],
    countMax: 6,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Der Weisse quert bei jedem Stoss den halben Tisch.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand, aber nur auf die erste Kugel; danach wird jeder Stoß von dort ' +
      'gespielt, wo der Weiße liegen bleibt. Die Kugeln werden in der Reihenfolge ihrer Nummern ' +
      'direkt versenkt: 1, 3 und 5 in eine der beiden Ecken rechts, 2, 4 und 6 in eine der ' +
      'beiden Ecken links. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens sechs je Durchgang. ' +
      'Nach einem Foul beginnt der nächste Durchgang; schon erzielte Punkte bleiben stehen. ' +
      'Worum es geht: den Weißen zu kontrollieren, indem er die Kugel mit der richtigen Wirkung ' +
      'an der richtigen Stelle trifft. Der Weg dahin führt über die Tangente nach dem Treffer ' +
      'und eine ehrliche Einschätzung der natürlichen Laufwege. Anfangs hilft es, die Übung in ' +
      'einzelne Abschnitte zu teilen und die Möglichkeiten erst einmal auszuloten. ' +
      'Drei Durchgänge á 6 Kugeln; 3,33 von 6 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'press-bande-1',
    level: 'B',
    since: 43,
    name: 'Bälle Press Bande 1',
    description:
      'Sechs Kugeln liegen fest an der Bande, jede auf der Höhe eines Diamanten: je zwei an den ' +
      'beiden langen Banden vor der Kopfbande und zwei an der Kopfbande. Alle sechs in beliebiger ' +
      'Reihenfolge direkt in die vier Ecktaschen versenken.',
    // Der Weisse liegt da, wo ihn das Buch zeichnet (29,10 / 40,76): ein
    // Beispiel, denn die Uebung beginnt mit Ball in Hand. Keine Wege:
    // Reihenfolge und Ecke waehlt der Spieler, das Buch zeichnet keine.
    balls: [
      { id: 'w', kind: 'cue', x: 29.1, y: 40.75 },
      ...PRESS_SECHS.map((k, i) => ({ id: `o${i + 1}`, kind: 'object' as const, number: i + 1, ...k })),
    ],
    paths: [],
    fields: [],
    countMax: 6,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Die Kugeln liegen alle im Kopfviertel.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, danach wird jeder Stoß von dort gespielt, wo ' +
      'der Weiße liegen bleibt. Die Kugeln sind beliebig anspielbar und müssen direkt in eine der ' +
      'vier Ecktaschen fallen. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens sechs je Durchgang. ' +
      'Nach einem Foul beginnt der nächste Durchgang; schon erzielte Punkte bleiben stehen. ' +
      'Worum es geht: sich mit Kugeln vertraut zu machen, die fest an der Bande liegen. Sie ' +
      'fallen nur, wenn der Weiße Kugel und Bande zugleich trifft – und dafür muss er vorher ' +
      'richtig liegen. ' +
      'Drei Durchgänge á 6 Kugeln; 3 von 6 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'press-bande-2',
    level: 'B',
    since: 44,
    name: 'Bälle Press Bande 2',
    description:
      'Zehn Kugeln liegen fest an der Bande: an beiden langen Banden auf den Diamanten 1, 3, 5 ' +
      'und 7, dazu je eine mitten an den kurzen Banden. Der Weiße startet fest in der Mitte, ' +
      'ohne Ball in Hand. Alle zehn in beliebiger Reihenfolge direkt in die vier Ecktaschen ' +
      'versenken.',
    // Der Weisse steht im Buch bei 49,95 / 37,10 - auf der Querachse, gut
    // auf der Hoehe von Diamant 3 der kurzen Bande. Hier genau dort, auf
    // 50 / 37,5; die Zeichnung setzt auch die Bandenkugeln knapp eine
    // Einheit zu weit nach innen. Keine Wege: Reihenfolge und Ecke waehlt
    // der Spieler.
    balls: [
      { id: 'w', kind: 'cue', x: TABLE.length / 2, y: 3 * DIA },
      ...PRESS_ZEHN.map((k, i) => ({ id: `o${i + 1}`, kind: 'object' as const, number: i + 1, ...k })),
    ],
    paths: [],
    fields: [],
    countMax: 10,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Die Kugeln liegen rund um den ganzen Tisch.
    speed: 2.5,
    coachNotes:
      'Kein Ball in Hand: der Weiße startet fest in der Mitte, danach wird jeder Stoß von dort ' +
      'gespielt, wo er liegen bleibt. Die Kugeln sind beliebig anspielbar und müssen direkt in ' +
      'eine der vier Ecktaschen fallen. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens zehn je Durchgang. ' +
      'Nach einem Foul beginnt der nächste Durchgang wieder mit allen Kugeln und dem Weißen ' +
      'in der Ausgangsstellung; schon erzielte Punkte bleiben stehen. ' +
      'Worum es geht: sich genau zu überlegen, welche Winkel sinnvoll sind, um Position auf die ' +
      'nächste Kugel zu bekommen. Das Buch stellt dazu die Zahl 22,5° in den Raum. ' +
      'Drei Durchgänge á 10 Kugeln; 5 von 10 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'endlos-positionsuebung',
    level: 'B',
    since: 45,
    name: 'Endlos-Positionsübung',
    description:
      'Drei Kugeln auf der Längsmitte: 7 und 8 auf den beiden Punkten, 9 auf dem Mittelpunkt. Der ' +
      'Reihe nach – 7, 8, 9 – auf direktem Weg in die angesagte Tasche versenken, ohne Bande. ' +
      'Sind alle drei gefallen, werden sie wieder aufgesetzt, und es geht von dort weiter, wo der ' +
      'Weiße liegen blieb. Bis zu dreimal abräumen je Durchgang.',
    // Gemessen in der Zeichnung (3,70 Pixel je Einheit): 7 bei 25,14,
    // 9 bei 50,00, 8 bei 75,14, alle auf 24,95 bis 25,08. Der Text nennt
    // fuer 7 den Fusspunkt und fuer 8 den Kopfpunkt; das Buch hat den Fuss
    // links (dort steht das Dreieck), die App rechts. Hier wie in der
    // Zeichnung: 7 links auf headSpot, 8 rechts auf footSpot. Der Weisse liegt da,
    // wo ihn das Buch zeichnet (28,03 / 16,96): ein Beispiel, denn die
    // Uebung beginnt mit Ball in Hand. Keine Wege - die Taschen sagt der
    // Spieler an, das Buch zeichnet keine.
    balls: [
      { id: 'w', kind: 'cue', x: 28, y: 17 },
      { id: 'o7', kind: 'object', number: 7, x: TABLE.headSpot.x, y: TABLE.width / 2 },
      { id: 'o9', kind: 'object', number: 9, x: TABLE.length / 2, y: TABLE.width / 2 },
      { id: 'o8', kind: 'object', number: 8, x: TABLE.footSpot.x, y: TABLE.width / 2 },
    ],
    paths: [],
    fields: [],
    countMax: 9,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Zwischen den Kugeln liegt je ein Viertel des
    // Tisches, der Weisse muss bei jedem Stoss dorthin.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch. Die Kugeln fallen der Reihe nach, 7, 8, 9, ' +
      'jede auf direktem Weg in die angesagte Tasche – Bandenstöße zählen nicht. Sind alle drei ' +
      'in einer Aufnahme gefallen, werden sie wieder auf ihre Punkte gesetzt, und es geht von ' +
      'dort weiter, wo der Weiße nach der 9 liegen blieb. Lässt sich eine Kugel nicht aufsetzen, ' +
      'weil der Weiße im Weg liegt, ist die Aufnahme zu Ende. ' +
      'Foul: die Kugel fällt nicht in die angesagte Tasche, der Weiße berührt eine unbeteiligte ' +
      'Kugel oder fällt. Danach beginnt der nächste Durchgang mit allen drei Kugeln in der ' +
      'Ausgangsstellung und Ball in Hand; schon erzielte Punkte bleiben stehen. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens neun je Durchgang. Realistisch ' +
      'sind 4 bis 5 – ein Geduldsspiel fürs Nervenkostüm. ' +
      'Drei Durchgänge; 4,5 von 9 Punkten je Durchgang sind 100 %.',
  },
  {
    slug: 'langer-gerader-ball',
    level: 'B',
    since: 46,
    name: 'Langer gerader Ball',
    description:
      'Die Kugel liegt in der Tischmitte, der Weiße auf der ersten Diamantenlinie vor der kurzen ' +
      'Bande – so verlegt, dass Weißer und Kugel auf einer Geraden zur Ecktasche am anderen Ende ' +
      'liegen. Dreimal, abwechselnd von beiden Seiten.',
    balls: LANG_GERADE,
    paths: standardWege(LANG_GERADE, [
      { weiss: 'w1', kugel: 'o1', tasche: 'bl' },
      { weiss: 'w2', kugel: 'o1', tasche: 'tl' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 3,
    speed: 3,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'langer-winkliger-ball',
    level: 'B',
    since: 46,
    name: 'Langer winkliger Ball',
    description:
      'Die Kugel liegt auf dem Punkt, der Weiße zwei Kugelbreiten vor der langen Bande, knapp ' +
      'hinter der Querlinie durch den anderen Punkt. Die Kugel geht geschnitten in die Ecke ' +
      'schräg gegenüber. Dreimal, abwechselnd von beiden Seiten.',
    balls: LANG_WINKLIG,
    paths: standardWege(LANG_WINKLIG, [
      { weiss: 'w1', kugel: 'o1', tasche: 'bl' },
      { weiss: 'w2', kugel: 'o1', tasche: 'tl' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 3,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'kugel-vor-langer-bande',
    level: 'B',
    since: 46,
    name: 'Kugel vor der langen Bande',
    description:
      'Die Kugel liegt eine Kugelbreite vor der langen Bande auf der Höhe des dritten Diamanten, ' +
      'der Weiße auf dem Kreuzungspunkt einen Diamanten vor der kurzen und einen vor der ' +
      'anderen langen Bande. Die Kugel geht an der Bande entlang in die Ecke. Dreimal, ' +
      'abwechselnd von beiden Seiten.',
    balls: VOR_LANGER_BANDE,
    paths: standardWege(VOR_LANGER_BANDE, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
      { weiss: 'w2', kugel: 'o2', tasche: 'bl' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 2,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'kugel-vor-mitteltasche',
    level: 'B',
    since: 46,
    name: 'Kugel vor der Mitteltasche',
    description:
      'Die Kugel liegt einen Diamanten vor der Mitteltasche, der Weiße eine Kugelbreite vor der ' +
      'langen Bande auf der Höhe des ersten Diamanten. Die Kugel geht geschnitten in die Ecke ' +
      'an derselben langen Bande. Dreimal, abwechselnd von beiden Seiten.',
    balls: VOR_MITTELTASCHE,
    paths: standardWege(VOR_MITTELTASCHE, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
      { weiss: 'w2', kugel: 'o2', tasche: 'bl' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 2,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'kugel-vor-kurzer-bande',
    level: 'B',
    since: 46,
    name: 'Kugel vor der kurzen Bande',
    description:
      'Die Kugel liegt eine Kugelbreite vor der kurzen Bande auf der Höhe ihres ersten ' +
      'Diamanten, der Weiße zwei Kugelbreiten vor der langen Bande, knapp hinter der Querlinie ' +
      'durch den Punkt am anderen Ende. Die Kugel wird dünn in die nahe Ecke geschnitten. ' +
      'Dreimal, abwechselnd von beiden Seiten.',
    balls: VOR_KURZER_BANDE,
    paths: standardWege(VOR_KURZER_BANDE, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
      { weiss: 'w2', kugel: 'o2', tasche: 'bl' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['thinCut'],
    shotType: 'cut',
    difficulty: 5,
    speed: 2,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'neun-ball-situation',
    level: 'B',
    since: 47,
    name: '9-Ball-Situation',
    description:
      'Eine festgelegte 9-Ball-Lage mit allen neun Kugeln. Nach den 9-Ball-Regeln abräumen: ' +
      'immer zuerst die niedrigste Kugel treffen, Kombinationen und Glück zählen. Der Weiße ' +
      'liegt zu Beginn, wo er gezeichnet ist.',
    // Gemessen in der Zeichnung (4,23 Pixel je Einheit, Bandenkanten bei
    // 329,5 und 752,5): 1 87,49/12,94 · 2 98,60/36,90 · 3 74,94/45,66 ·
    // 4 49,86/25,00 · 5 24,82/25,00 · 6 37,47/12,87 · 7 1,06/36,84 ·
    // 8 1,09/12,83 · 9 98,60/12,94, der Weisse 62,48/24,98. Quer ist die
    // Zeichnung um gut vier Prozent gestaucht (12,9 und 36,9 statt 12,5
    // und 37,5); damit liegt die 3 bei 46,7: eine Kugelbreite vor der
    // langen Bande, auf der Linie durch den Punkt. Alles uebrige liegt auf
    // Diamanten, 2, 7, 8 und 9 fest an der kurzen Bande.
    balls: [
      { id: 'w', kind: 'cue', x: 5 * DIA, y: TABLE.width / 2 },
      { id: 'o1', kind: 'object', number: 1, x: 7 * DIA, y: DIA },
      { id: 'o2', kind: 'object', number: 2, x: TABLE.length - R, y: 3 * DIA },
      { id: 'o3', kind: 'object', number: 3, x: TABLE.footSpot.x, y: TABLE.width - 3 * R, railGap: 1 },
      { id: 'o4', kind: 'object', number: 4, x: TABLE.length / 2, y: TABLE.width / 2 },
      { id: 'o5', kind: 'object', number: 5, x: TABLE.headSpot.x, y: TABLE.headSpot.y },
      { id: 'o6', kind: 'object', number: 6, x: 3 * DIA, y: DIA },
      { id: 'o7', kind: 'object', number: 7, x: R, y: 3 * DIA },
      { id: 'o8', kind: 'object', number: 8, x: R, y: DIA },
      { id: 'o9', kind: 'object', number: 9, x: TABLE.length - R, y: DIA },
    ],
    paths: [],
    fields: [],
    countMax: 9,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben; die Kugeln liegen ueber den ganzen Tisch.
    speed: 2,
    coachNotes:
      'Kugeln und Weißer werden so genau wie möglich wie gezeichnet aufgesetzt. Es geht vom ' +
      'Weißen aus los, ohne Ball in Hand; danach weiter von dort, wo er liegen bleibt. ' +
      'Es gelten die 9-Ball-Regeln der WPA: immer zuerst die niedrigste Kugel auf dem Tisch ' +
      'treffen. Glück, Kombinationen und das Berühren anderer Kugeln sind erlaubt. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt; komplett abgeräumt sind das 9. Eine ' +
      'regelgerechte Kombination auf die 9 zählt ebenfalls 9. ' +
      'Ein Fehler oder Foul beendet die Aufnahme, der Stoß bringt keinen Punkt; schon erzielte ' +
      'Punkte bleiben stehen. Der nächste Durchgang beginnt wieder mit der ganzen Lage. ' +
      'Drei Durchgänge; 4,5 von 9 Punkten je Durchgang sind 100 %, höchstens 200 %. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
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
  {
    slug: 'nachlauf-wirkung',
    level: 'B',
    since: 22,
    name: 'Nachlauf-Wirkung',
    description:
      'Fünf Kugeln liegen quer vor dem Mittelloch, die mittlere auf dem Mittelpunkt des Tisches, ' +
      'mit je einer Kugel Abstand. Der Weiße steht frei auf der Geraden dahinter – Weißer, Kugel ' +
      'und Mitteltasche in einer Linie. Mit Nachlauf sollen beide Kugeln in dieselbe Tasche fallen.',
    // Fuenf Paare aus Weissem und Objektkugel, jedes auf seiner Geraden zum
    // Mittelloch. Die Geisterbaelle zwischen den Kugeln zeigen die Luecke,
    // so wie die Zeichnung der Uebung sie zeichnet.
    balls: [
      ...[1, 2, 3, 4, 5].map(reiheWeisser),
      ...[1, 2, 3, 4, 5].map(reiheKugel),
      ...[1, 2, 3, 4].map(reiheLuecke),
    ],
    // Je Paar eine Gerade: gestrichelt vom Weissen bis an die Kugel, von
    // dort weiter ins Mittelloch. Der Weisse laeuft hinterher - das steht
    // im Hinweis, gezeichnet waere es dieselbe Linie zweimal.
    paths: [...[1, 2, 3, 4, 5].map(reiheZiellinie), ...[1, 2, 3, 4, 5].map(reiheWeg)],
    fields: [],
    countMax: 15,
    skills: ['follow'],
    shotType: 'cut',
    difficulty: 4,
    // Das Buch nennt kein Tempo. Zwei Tischlaengen: der Weisse muss nach dem
    // Treffer noch die 25 Zoll bis zum Mittelloch schaffen oder die 50 Zoll
    // bis zur Gegenbande.
    speed: 2,
    coachNotes:
      'Der Weiße steht vor jedem Versuch frei auf der Geraden durch seine Kugel zur ' +
      'gegenüberliegenden Mitteltasche, mindestens einen Diamanten von der Kugel entfernt. ' +
      'Die fünf Kugeln dürfen in beliebiger Reihenfolge gespielt werden. ' +
      'Je Stoß gibt es bis zu drei Punkte: einen, wenn die Kugel auf direktem Weg im Mittelloch ' +
      'liegt und der Weiße ihr sichtbar nachläuft; zwei, wenn der Weiße danach die ' +
      'gegenüberliegende lange Bande erreicht; drei, wenn er gleich hinterher in dasselbe ' +
      'Mittelloch fällt – hier ist das kein Foul, sondern das Ziel. ' +
      'Foul ohne Punkt: die Kugel fällt nicht auf direktem Weg ins Mittelloch, der Weiße berührt ' +
      'eine unbeteiligte Kugel oder fällt in eine andere Tasche, oder er läuft erkennbar nicht ' +
      'nach. Ein Foul kostet nur diesen Stoß, die Punkte der anderen bleiben stehen. ' +
      'Gerade stoßen und oberhalb der Mitte treffen, ohne Effet zur Seite. ' +
      'Drei Durchgänge á 5 Stöße, höchstens 15 Punkte je Durchgang. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'ruecklauf-wirkung',
    level: 'B',
    since: 23,
    name: 'Rücklauf-Wirkung',
    description:
      'Derselbe Aufbau wie bei der Nachlauf-Wirkung: fünf Kugeln quer vor dem Mittelloch, der ' +
      'Weiße frei auf der Geraden dahinter. Diesmal mit Zugball – die Kugel fällt ins Mittelloch, ' +
      'der Weiße läuft gegen seine Stoßrichtung zurück an die lange Bande. Beim mittleren Ball ' +
      'kann er dabei ins gegenüberliegende Mittelloch fallen.',
    // Baelle und Ziellinien wie bei der Nachlauf-Wirkung. Neu ist der zweite
    // Abschnitt jedes Weissen: vom Kontaktpunkt zurueck an die untere Bande.
    balls: [
      ...[1, 2, 3, 4, 5].map(reiheWeisser),
      ...[1, 2, 3, 4, 5].map(reiheKugel),
      ...[1, 2, 3, 4].map(reiheLuecke),
    ],
    paths: [...[1, 2, 3, 4, 5].map(ruecklaufWeg), ...[1, 2, 3, 4, 5].map(reiheWeg)],
    fields: [],
    // Vier äußere Kugeln bringen hoechstens 2 Punkte, die mittlere 3.
    countMax: 11,
    skills: ['draw'],
    shotType: 'cut',
    difficulty: 5,
    // Wie bei der Nachlauf-Wirkung nennt das Buch kein Tempo. Zwei
    // Tischlaengen: der Weisse muss nach dem Treffer die 25 Zoll bis zur
    // unteren Bande zuruecklaufen, und das gegen seine Stossrichtung.
    speed: 2,
    coachNotes:
      'Der Weiße steht vor jedem Versuch frei auf der Geraden durch seine Kugel zur ' +
      'gegenüberliegenden Mitteltasche, mindestens einen Diamanten von der Kugel entfernt. ' +
      'Die fünf Kugeln dürfen in beliebiger Reihenfolge gespielt werden. ' +
      'Getroffen wird deutlich unterhalb der Mitte, gerade und ohne Effet zur Seite. ' +
      'Je Stoß gibt es bei den vier äußeren Kugeln bis zu zwei Punkte: einen, wenn die Kugel auf ' +
      'direktem Weg im Mittelloch liegt und der Weiße erkennbar zurückläuft; zwei, wenn er dabei ' +
      'die hintere lange Bande erreicht. Bei der mittleren Kugel gibt es einen dritten Punkt, ' +
      'wenn der Weiße danach ins gegenüberliegende Mittelloch fällt – hier ist das kein Foul, ' +
      'sondern der Bonus. ' +
      'Foul ohne Punkt: die Kugel fällt nicht auf direktem Weg ins Mittelloch, der Weiße berührt ' +
      'eine unbeteiligte Kugel oder fällt in eine andere Tasche, oder er läuft nach dem Treffer ' +
      'erkennbar nicht zurück. Ein Foul kostet nur diesen Stoß, die Punkte der anderen bleiben ' +
      'stehen. ' +
      'Drei Durchgänge á 5 Stöße, höchstens 11 Punkte je Durchgang. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'kleiner-positionsbereich',
    level: 'B',
    since: 24,
    name: 'Kleiner Positionsbereich',
    description:
      'Drei Kugeln auf der Längsmitte vor der Fußbande: die erste auf dem Fußpunkt, die dritte ' +
      'eine Kugelbreite vor der Bande, die zweite genau dazwischen. Alle drei in einer Aufnahme ' +
      'versenken – Reihenfolge und Taschen frei, angesagt. Gestoßen wird von dort, wo der Weiße ' +
      'liegen bleibt; nur der erste Stoß kommt aus der Hand.',
    // Der Weisse liegt da, wo ihn das Buch zeichnet: ein Beispiel, denn die
    // Uebung beginnt mit Ball in Hand auf dem ganzen Tisch.
    balls: [
      { id: 'w', kind: 'cue', x: 68.5, y: 32.75 },
      ...[1, 2, 3].map(positionKugel),
    ],
    // Keine Wege: Reihenfolge und Taschen waehlt der Spieler, die Zeichnung
    // im Buch zeigt deshalb auch keine.
    paths: [],
    fields: [],
    countMax: 3,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    // Kein Tempo vorgegeben. Eine Tischlaenge reicht fuer die kurzen Wege
    // zwischen den drei Kugeln.
    speed: 1,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch. Vor jedem Stoß Ball und Tasche ansagen; ' +
      'die Reihenfolge ist frei, jede Tasche ist erlaubt. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens drei je Durchgang. ' +
      'Foul ohne Punkt: die angesagte Kugel fällt nicht oder nicht in die angesagte Tasche, ' +
      'der Weiße berührt eine unbeteiligte Kugel oder fällt in eine Tasche. Schon erzielte ' +
      'Punkte bleiben stehen; nach einem Foul beginnt der nächste Durchgang neu mit allen drei ' +
      'Kugeln und Ball in Hand. ' +
      'Worum es geht: den Weißen nach jedem Stoß in einem kleinen Bereich halten, aus dem die ' +
      'nächste Kugel sicher fällt. Dafür die Reihenfolge und die Taschen vorher festlegen – ' +
      'nicht erst nach dem Stoß überlegen. Die Tischhälfte vor der Fußbande sollte der Weiße ' +
      'dabei nicht verlassen müssen. ' +
      'Drei Durchgänge á 3 Stöße, 2 von 3 Punkten je Durchgang sind 100 %. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'positionsbereich-endlos',
    level: 'B',
    since: 27,
    name: 'Kleiner Positionsbereich – endlos',
    description:
      'Drei Kugeln auf einer Senkrechten, einen halben Diamanten vor der Kopfbande. Kugel 1 und 2 ' +
      'müssen in die Ecktasche auf ihrer Seite, Kugel 3 in eine der beiden Ecktaschen am Kopf – ' +
      'angesagt. Fallen alle drei in einer Aufnahme, werden sie wieder aufgesetzt und es geht von ' +
      'dort weiter, wo der Weiße liegen blieb. Bis zu dreimal abräumen je Durchgang.',
    // Ball in Hand auf dem ganzen Tisch; der Weisse steht da, wo ihn das
    // Buch zeichnet (gemessen 18,22 / 42,46 Zoll).
    balls: [
      { id: 'w', kind: 'cue', x: 18.25, y: 42.5 },
      ...[1, 2, 3].map(endlosKugel),
    ],
    // Kugel 1 und 2 haben ihre Tasche, Kugel 3 die Wahl - deshalb zwei Wege.
    paths: [
      endlosWeg(1, 'bl'),
      endlosWeg(2, 'tl'),
      endlosWeg(3, 'tl'),
      endlosWeg(3, 'bl'),
    ],
    fields: [],
    // Dreimal abraeumen zu je drei Kugeln.
    countMax: 9,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Die Wege sind kurz, der Weisse soll den
    // Bereich bei den drei Kugeln gar nicht erst verlassen.
    speed: 1,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch. Kugel 1 fällt in die untere, Kugel 2 in die ' +
      'obere Ecktasche am Kopf; für Kugel 3 sagt der Spieler eine der beiden an. Die Reihenfolge ' +
      'ist frei. ' +
      'Sind alle drei weg, werden sie wieder aufgesetzt, und die Aufnahme läuft weiter von der ' +
      'Stelle, an der der Weiße nach der dritten Kugel liegen blieb – theoretisch endlos, daher ' +
      'der Name. Im Test endet der Durchgang nach dem dritten vollständigen Abräumen. Liegt der ' +
      'Weiße so, dass eine Kugel nicht wieder aufgesetzt werden kann, ist der Durchgang zu Ende. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens neun je Durchgang. ' +
      'Foul ohne Punkt: die angesagte Kugel fällt nicht oder nicht in die angesagte Tasche, der ' +
      'Weiße berührt eine unbeteiligte Kugel oder fällt in eine Tasche. Schon erzielte Punkte ' +
      'bleiben stehen; nach einem Foul beginnt der nächste Durchgang neu mit allen drei Kugeln ' +
      'und Ball in Hand. ' +
      'Worum es geht: den Weißen gar nicht erst aus dem Bereich bei den drei Kugeln ' +
      'herauslassen. Wer das schafft, braucht keine weiten Wege und spielt die Übung fehlerfrei ' +
      'durch. ' +
      'Drei Durchgänge á bis zu 9 Stöße. Diese Übung ist der zweite Teil des Kleinen ' +
      'Positionsbereichs: gewertet wird das Mittel aus allen sechs Durchgängen beider Teile, ' +
      '4,0 Punkte je Durchgang sind 100 %. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'grosser-positionsbereich',
    level: 'B',
    since: 28,
    name: 'Großer Positionsbereich',
    description:
      'Vor jeder der sechs Taschen liegt eine Kugel, einen halben Diamanten von den Banden. ' +
      'Alle sechs in einer Aufnahme versenken, der Reihe nach von 1 bis 6, jede in die Tasche, ' +
      'vor der sie liegt. Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der erste ' +
      'Stoß kommt aus der Hand.',
    // Ball in Hand auf dem ganzen Tisch; der Weisse steht da, wo ihn das
    // Buch zeichnet (gemessen 22,07 / 33,44 Zoll).
    balls: [{ id: 'w', kind: 'cue', x: 22, y: 33.5 }, ...[1, 2, 3, 4, 5, 6].map(grossKugel)],
    paths: [1, 2, 3, 4, 5, 6].map(grossWeg),
    fields: [],
    countMax: 6,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    // Kein Tempo vorgegeben. Die Kugeln liegen weit auseinander: der Weisse
    // muss zwischen den Stoessen quer ueber den Tisch.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach geht es von dort weiter, ' +
      'wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 6, und jede nur in ' +
      'die Tasche, vor der sie liegt – deshalb lohnt es sich, sie genau aufzusetzen. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens sechs je Durchgang. ' +
      'Foul ohne Punkt: die angespielte Kugel fällt nicht auf direktem Weg in ihre Tasche, der ' +
      'Weiße berührt eine unbeteiligte Kugel oder fällt in eine Tasche. Schon erzielte Punkte ' +
      'bleiben stehen; nach einem Foul beginnt der nächste Durchgang neu mit allen sechs ' +
      'Kugeln und Ball in Hand. ' +
      'Worum es geht: die Kugeln liegen weit auseinander, der Weiße muss jedes Mal quer über ' +
      'den Tisch. Es braucht keinen genauen Punkt, sondern einen Bereich, aus dem die nächste ' +
      'Kugel in ihre Tasche geht – und den Weißen dabei nicht weiter zu bewegen als nötig. ' +
      'Drei Durchgänge á 6 Stöße. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'grosser-positionsbereich-endlos',
    level: 'B',
    since: 29,
    name: 'Großer Positionsbereich – endlos',
    description:
      'Vor den drei Taschen an der unteren langen Bande liegt je eine Kugel, einen halben ' +
      'Diamanten von den Banden. Der Reihe nach versenken: 1 in die rechte Ecke, 2 in die ' +
      'linke, 3 in die Mitteltasche. Sind alle drei gefallen, werden sie wieder aufgesetzt, ' +
      'und es geht vom Weißen aus weiter – höchstens dreimal.',
    // Ball in Hand auf dem ganzen Tisch; der Weisse steht da, wo ihn das
    // Buch zeichnet (gemessen 84,68 / 39,87 Zoll).
    balls: [
      { id: 'w', kind: 'cue', x: 84.75, y: 40 },
      { id: 'o1', kind: 'object', number: 1, ...vorTasche('br') },
      { id: 'o2', kind: 'object', number: 2, ...vorTasche('bl') },
      { id: 'o3', kind: 'object', number: 3, ...vorTasche('bm') },
    ],
    paths: (
      [
        [1, 'br'],
        [2, 'bl'],
        [3, 'bm'],
      ] as const
    ).map(([nr, id]) => ({
      id: `tasche${nr}`,
      ballId: `o${nr}`,
      role: 'object' as const,
      segments: [{ to: grossZiel(id) }],
    })),
    fields: [],
    countMax: 9,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Von der Ecke rechts in die Ecke links ist es
    // der ganze Tisch.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach geht es von dort weiter, ' +
      'wo der Weiße liegen bleibt. Kugel 1 und 2 gehören in ihre Ecktasche, Kugel 3 in die ' +
      'Mitteltasche, und zwar der Reihe nach. Sind alle drei gefallen, werden sie wieder ' +
      'aufgesetzt, und die Aufnahme geht vom Weißen aus weiter. Nach drei Runden ist der ' +
      'Durchgang zu Ende. Liegt der Weiße so, dass eine Kugel nicht wieder aufgesetzt werden ' +
      'kann, ist der Durchgang ebenfalls zu Ende. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens neun je Durchgang. ' +
      'Foul ohne Punkt: die angespielte Kugel fällt nicht in ihre Tasche, der Weiße berührt ' +
      'eine unbeteiligte Kugel oder fällt in eine Tasche. Schon erzielte Punkte bleiben stehen; ' +
      'nach einem Foul beginnt der nächste Durchgang neu mit allen drei Kugeln und Ball in Hand. ' +
      'Worum es geht: der Weiße muss von einem Tischende zum anderen. Schon beim dritten Ball ' +
      'vorausdenken – nach ihm soll der Weiße so liegen, dass Kugel 1 wieder gut geht. Dabei ' +
      'darf er weder das Aufsetzen behindern, noch dürfen die wieder aufgesetzten Kugeln seinen ' +
      'Weg versperren. Wer über die obere lange Bande spielt, behält die Mitteltaschen im Blick: ' +
      'sie nehmen den Weißen leichter, als man denkt. ' +
      'Drei Durchgänge á bis zu 9 Stöße. Diese Übung ist der zweite Teil des Großen ' +
      'Positionsbereichs: gewertet wird das Mittel aus allen sechs Durchgängen beider Teile, ' +
      '5,0 Punkte je Durchgang sind 100 %. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'press-bande',
    level: 'B',
    since: 30,
    name: 'Press-Bande',
    description:
      'Vier Kugeln liegen an der Bande fest, jede einen Diamanten vor einer Ecke. Alle vier in ' +
      'einer Aufnahme versenken, der Reihe nach von 1 bis 4, jede in die Ecke, vor der sie ' +
      'liegt. Ball in Hand gibt es nur auf die Eins.',
    // Ball in Hand auf dem ganzen Tisch; der Weisse steht da, wo ihn das
    // Buch zeichnet (gemessen 93,46 / 35,15 Zoll).
    balls: [
      { id: 'w', kind: 'cue', x: 93.5, y: 35 },
      ...PRESS.map(({ kugel }, i) => ({
        id: `o${i + 1}`,
        kind: 'object' as const,
        number: i + 1,
        ...kugel,
      })),
    ],
    paths: [1, 2, 3, 4].map(pressWeg),
    fields: [],
    countMax: 4,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben. Die Kugeln liegen in den vier Ecken: der
    // Weisse muss jedes Mal ueber den halben oder ganzen Tisch.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach geht es von dort weiter, ' +
      'wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 4, und jede nur in ' +
      'die Ecke, vor der sie liegt. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens vier je Durchgang. ' +
      'Foul ohne Punkt: die angespielte Kugel fällt nicht auf direktem Weg in ihre Tasche, der ' +
      'Weiße berührt eine unbeteiligte Kugel oder fällt in eine Tasche. Schon erzielte Punkte ' +
      'bleiben stehen; nach einem Foul beginnt der nächste Durchgang neu mit allen vier ' +
      'Kugeln und Ball in Hand. ' +
      'Worum es geht: eine Kugel an der Bande läuft nur an ihr entlang, wenn der Weiße Kugel ' +
      'und Bande gleichzeitig trifft. Kommt er zuerst an die Bande oder deutlich zuerst an die ' +
      'Kugel, springt sie ab, statt die Bande entlangzulaufen. Je weiter sie von der Ecke weg ' +
      'liegt, desto weniger verzeiht der Stoß. Dazu ist der Weiße nach dem Treffen schwerer zu ' +
      'beherrschen als sonst – erst einmal das Versenken sicher bekommen, dann auf die Lage ' +
      'für die nächste Kugel achten. ' +
      'Drei Durchgänge á 4 Stöße, 3 von 4 Punkten je Durchgang sind 100 %. Im Training geht ' +
      'die Übung auch endlos: alle vier wieder aufsetzen und weiterspielen, um immer neue ' +
      'Höchstserien. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'standardball-1',
    level: 'B',
    since: 31,
    name: 'Standardball 1',
    description:
      'Die Kugel liegt auf dem Fußpunkt, der Weiße einen Diamanten von der Fußbande und einen von ' +
      'der langen Bande. Die Kugel geht gerade in die Mitteltasche gegenüber. Dreimal, ' +
      'abwechselnd von beiden Seiten.',
    balls: STANDARD_1,
    paths: standardWege(STANDARD_1, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tm' },
      { weiss: 'w2', kugel: 'o1', tasche: 'bm' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 3,
    speed: 2,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'standardball-2',
    level: 'B',
    since: 31,
    name: 'Standardball 2',
    description:
      'Die Kugel liegt einen Diamanten vor der langen Bande, genau in der Tischmitte; der Weiße ' +
      'zwei Diamanten vor der kurzen Bande und einen von der anderen langen. Die Kugel geht in ' +
      'die Mitteltasche vor ihr. Dreimal, abwechselnd von beiden Seiten.',
    balls: STANDARD_2,
    paths: standardWege(STANDARD_2, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tm' },
      { weiss: 'w2', kugel: 'o2', tasche: 'bm' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 3,
    speed: 2,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'standardball-3',
    level: 'B',
    since: 31,
    name: 'Standardball 3',
    description:
      'Die Kugel liegt eine Kugelbreite vor der kurzen Bande, in der Mitte; der Weiße zwei ' +
      'Diamanten vor dieser Bande und einen halben von der langen. Die Kugel wird dünn in die ' +
      'Ecke geschnitten. Dreimal, abwechselnd von beiden Seiten.',
    balls: STANDARD_3,
    paths: standardWege(STANDARD_3, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
      { weiss: 'w2', kugel: 'o1', tasche: 'bl' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['thinCut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 2,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'standardball-4',
    level: 'B',
    since: 31,
    name: 'Standardball 4',
    description:
      'Zwei Kugeln liegen je einen Diamanten von der langen und der kurzen Bande vor den Ecken; ' +
      'der Weiße bis zu zwei Diamanten vor der anderen kurzen Bande, auf der Mitte. Erst die eine ' +
      'Kugel in ihre Ecke, dann die andere, dann wieder die erste.',
    balls: STANDARD_4,
    paths: standardWege(STANDARD_4, [
      { weiss: 'w', kugel: 'o1', tasche: 'tl' },
      { weiss: 'w', kugel: 'o2', tasche: 'bl' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 3,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'standardball-5',
    level: 'B',
    since: 31,
    name: 'Standardball 5',
    description:
      'Die Kugel liegt einen halben Diamanten vor der kurzen Bande, in der Mitte; der Weiße einen ' +
      'halben Diamanten von der langen Bande und eine halbe Kugelbreite von der kurzen. Die Kugel ' +
      'geht in die Ecke an derselben kurzen Bande. Dreimal, abwechselnd auf beiden Tischseiten.',
    balls: STANDARD_5,
    paths: standardWege(STANDARD_5, [
      { weiss: 'w1', kugel: 'o1', tasche: 'tl' },
      { weiss: 'w2', kugel: 'o2', tasche: 'tr' },
    ]),
    fields: [],
    countMax: 3,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 2,
    coachNotes: STANDARD_NOTIZ,
  },
  {
    slug: 'acht-ball-situation',
    level: 'B',
    since: 32,
    name: '8-Ball-Situation',
    description:
      'Eine typische 8-Ball-Lage: fünf Kugeln der eigenen Gruppe und die Acht. Alle sechs in ' +
      'einer Aufnahme versenken, die fünf in beliebiger Reihenfolge, die Acht zuletzt – jede mit ' +
      'Ansage von Kugel und Tasche. Der Weiße liegt zu Beginn, wo er gezeichnet ist.',
    // Gemessen in der Zeichnung (5,36 px je Zoll, Bandenkanten bei 38,5
    // und 574,5 px, Kopfbande links): 18,84/6,42 · 50,02/6,50 · 56,20/37,59
    // · 87,51/44,07 · 98,79/12,64, die Acht 1,42/25,17, der Weisse
    // 49,99/43,98. Alles liegt auf dem Raster aus halben Diamanten; die
    // Kugel an der Fussbande und die Acht an der Kopfbande liegen fest.
    balls: [
      { id: 'w', kind: 'cue', x: TABLE.length / 2, y: TABLE.width - DIA / 2 },
      { id: 'o1', kind: 'object', number: 1, x: 1.5 * DIA, y: DIA / 2 },
      { id: 'o2', kind: 'object', number: 2, x: TABLE.length / 2, y: DIA / 2 },
      { id: 'o3', kind: 'object', number: 3, x: 4.5 * DIA, y: TABLE.width - DIA },
      { id: 'o4', kind: 'object', number: 4, x: TABLE.length - DIA, y: TABLE.width - DIA / 2 },
      { id: 'o5', kind: 'object', number: 5, x: TABLE.length - R, y: DIA },
      { id: 'o8', kind: 'object', number: 8, x: R, y: TABLE.width / 2 },
    ],
    paths: [],
    fields: [],
    countMax: 6,
    skills: ['position'],
    shotType: 'position',
    difficulty: 5,
    // Kein Tempo vorgegeben; die Kugeln liegen ueber den ganzen Tisch.
    speed: 2,
    coachNotes:
      'Kugeln und Weißer werden wie gezeichnet aufgesetzt, die Acht immer an dieselbe Stelle. ' +
      'Es geht vom Weißen aus los, ohne Ball in Hand; danach weiter von dort, wo er liegen ' +
      'bleibt. Vor jedem Stoß Kugel und Tasche ansagen. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens sechs je Durchgang. ' +
      'Foul ohne Punkt: die angesagte Kugel fällt nicht in die angesagte Tasche, der Weiße ' +
      'trifft zuerst die Acht, solange noch andere Kugeln liegen, oder es gilt eine der ' +
      'allgemeinen Regeln. Schon erzielte Punkte bleiben stehen – mit einer Ausnahme: fällt die ' +
      'Acht zu früh, zählt der ganze Durchgang 0. Nach einem Foul beginnt der nächste ' +
      'Durchgang neu mit allen Kugeln und dem Weißen an ihrem Platz. ' +
      'Worum es geht: nur noch ein paar Kugeln und die Acht – den einfachsten und damit ' +
      'sichersten Weg wählen. Gerade weil „nur noch die Acht" fehlt, ist der Druck groß; ein ' +
      'Fehler hier ist im Spiel teuer. Liegen Kugeln dicht beieinander, außer Weißem und ' +
      'angespielter Kugel keine weitere berühren – sonst steht man schnell ohne sinnvollen ' +
      'nächsten Stoß da. ' +
      'Drei Durchgänge á bis zu 6 Stöße, 3 von 6 Punkten je Durchgang sind 100 %. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'winkel-staffel',
    level: 'B',
    since: 49,
    name: 'Winkel-Staffel',
    description:
      'Fünf Kugeln stehen quer auf der Mittellinie unter der Mitteltasche, mit zwei Kugelbreiten ' +
      'Lücke zur Bande und untereinander. Der Weiße wird vor jedem Stoß frei in eines der beiden ' +
      'Felder gesetzt; die Kugeln kommen der Reihe nach in die Mitteltasche gegenüber. Von Kugel 1 ' +
      'bis Kugel 5 wird der Schnitt immer dünner.',
    // Gerechnet mit dem gezeichneten Weissen: Schnitt etwa 31, 37, 44, 54
    // und 68 Grad. Wo im Feld der Weisse steht, verschiebt das um einige
    // Grad, an der Reihenfolge aendert es nichts.
    balls: [
      ...STAFFEL_WEISSE,
      { id: 'o1', kind: 'object', number: 1, ...staffelOrt(1), railGap: 2 },
      ...[2, 3, 4, 5].map((nr): Ball => ({ id: `o${nr}`, kind: 'object', number: nr, ...staffelOrt(nr) })),
    ],
    // Ein Weg fuer alle fuenf Kugeln: Kugel 5 laeuft zuletzt, wenn die
    // anderen schon gefallen sind, ueber deren Plaetze in die Tasche.
    paths: [
      ...[1, 2, 3, 4, 5].map(staffelZiellinie),
      { id: 'tasche', ballId: 'o5', role: 'object', segments: [{ to: MITTELLOCH_PFEIL }] },
    ],
    fields: STAFFEL_FELDER,
    countMax: 5,
    skills: ['cut', 'thinCut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 1.5,
    coachNotes:
      'Der Weiße steht vor jedem Stoß frei in einem der beiden eingezeichneten Felder. Gespielt ' +
      'wird der Reihe nach: zuerst Kugel 1, dann 2 bis 5, jede in die Mitteltasche gegenüber. ' +
      'Einen Durchgang ganz von rechts, den nächsten ganz von links; oder abwechselnd die Seite ' +
      'wechseln, wie gezeichnet. ' +
      'Ein Punkt für jede Kugel, die auf direktem Weg in der Mitteltasche landet. ' +
      'Foul ohne Punkt: die Kugel fällt nicht, der Weiße berührt eine unbeteiligte Kugel, oder ' +
      'der Weiße fällt. Ein Foul kostet nur diesen Stoß; versehentlich bewegte Kugeln vor dem ' +
      'nächsten Stoß zurücklegen, versenkte bleiben vom Tisch. Höchstens 5 Punkte je Durchgang. ' +
      'Achtung bei Kugel 1 und 2: Aus der Feldmitte streift der Weiße auf dem Weg die nächste ' +
      'Kugel. Ihn deshalb weiter zur Ecke hin aufsetzen. ' +
      'Wo der Weiße im Feld steht, ändert den Schnitt deutlich – bei Kugel 5 zwischen etwa 42° ' +
      'und 84°. Nah an der Bande und zur Tischmitte hin wird er am vollsten, in der oberen ' +
      'äußeren Ecke des Feldes fast unspielbar dünn. ' +
      'Die Mitteltasche verzeiht im Schnitt weniger als die Ecke: lieber mit ruhigem Tempo auf ' +
      'die Mitte der Mündung spielen. ' +
      'Nach dem Durchgang die Punkte eintragen: einer je versenkter Kugel.',
  },
  {
    slug: 'taschen-ansage',
    level: 'B',
    since: 51,
    name: 'Reihenfolge und Taschen-Ansage',
    description:
      'Vier Kugeln liegen je einen Diamanten von der kurzen und der langen Bande, eine in jeder ' +
      'Ecke des Tisches. Der Reihe nach von 1 bis 4 versenken; die Tasche ist frei, wird aber ' +
      'vor jedem Stoß angesagt. Gestoßen wird von dort, wo der Weiße liegen bleibt; nur der ' +
      'erste Stoß kommt aus der Hand.',
    // Gemessen in der Zeichnung (4,27 px je Zoll, Mittellinie bei 304 px):
    // alle vier Kugeln 12,5 bis 13 Zoll von beiden Banden - ein Diamant. Die
    // Reihenfolge laeuft zweimal diagonal ueber den Tisch: 1 oben links,
    // 2 unten rechts, 3 unten links, 4 oben rechts. Der Weisse steht da, wo
    // ihn das Buch zeichnet (gemessen 43,0 / 19,6): ein Beispiel, denn der
    // erste Stoss kommt aus der Hand. Keine Wege: die Taschen waehlt der
    // Spieler.
    balls: [
      { id: 'w', kind: 'cue', x: 3.5 * DIA, y: 1.5 * DIA },
      { id: 'o1', kind: 'object', number: 1, x: DIA, y: TABLE.width - DIA },
      { id: 'o2', kind: 'object', number: 2, x: TABLE.length - DIA, y: DIA },
      { id: 'o3', kind: 'object', number: 3, x: DIA, y: DIA },
      { id: 'o4', kind: 'object', number: 4, x: TABLE.length - DIA, y: TABLE.width - DIA },
    ],
    paths: [],
    fields: [],
    countMax: 4,
    skills: ['position'],
    shotType: 'position',
    difficulty: 4,
    // Die Wege gehen ueber den ganzen Tisch.
    speed: 2,
    coachNotes:
      'Start mit Ball in Hand auf dem ganzen Tisch, auf Kugel 1. Danach geht es von dort weiter, ' +
      'wo der Weiße liegen bleibt. Die Kugeln fallen der Reihe nach, 1 bis 4. Die Tasche ist ' +
      'frei, wird aber vor jedem Stoß angesagt. ' +
      'Jede korrekt versenkte Kugel zählt einen Punkt, höchstens vier je Durchgang. ' +
      'Foul ohne Punkt: die Kugel fällt nicht in die angesagte Tasche, der Weiße berührt eine ' +
      'unbeteiligte Kugel oder fällt in eine Tasche. Schon erzielte Punkte bleiben stehen; nach ' +
      'einem Foul beginnt der nächste Durchgang neu mit allen vier Kugeln und Ball in Hand. ' +
      'Worum es geht: Jede Kugel lässt sich in mehrere Taschen spielen. Vor dem Stoß die Tasche ' +
      'wählen, nach der der Weiße am leichtesten zur nächsten Kugel kommt. Die Kugeln liegen ' +
      'weit auseinander, und trotzdem ist der Trick, den Weißen nicht weiter zu bewegen als nötig. ' +
      'Im Training geht die Übung auch endlos: sind alle vier gefallen, wieder aufsetzen und vom ' +
      'Weißen aus weiterspielen, zum Beispiel dreimal abräumen um bis zu 12 Punkte. ' +
      'Drei Durchgänge á 4 Stöße. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'stoppball',
    level: 'B',
    since: 52,
    name: 'Stoppball',
    description:
      'Sechs gerade Stöße in die beiden Ecken links, jeder als Stoppball: Die Weißen stehen auf ' +
      'der dritten Diamantlinie von rechts. Die drei oberen Kugeln liegen etwa 25 Zoll vor ihnen auf ' +
      'der dritten Diamantlinie von links, die drei unteren nur etwa 12,5 Zoll davor auf der ' +
      'Mittellinie. Der Weiße soll genau am Treffpunkt liegen bleiben.',
    balls: STOPPBALL,
    paths: standardWege(STOPPBALL, STOPP_STOESSE),
    fields: [],
    countMax: 12,
    skills: ['stun'],
    shotType: 'cut',
    difficulty: 3,
    speed: 2,
    coachNotes:
      'Kugeln und Weiße genau wie gezeichnet aufsetzen; der Weiße steht immer auf der dritten ' +
      'Diamantlinie von rechts, auf einer Linie mit Kugel und Ecktasche. Jede der sechs Kugeln ' +
      'wird gerade in ihre Ecke gespielt. ' +
      'Jede versenkte Kugel zählt einen Punkt. Bleibt der Weiße dabei exakt am Treffpunkt ' +
      'stehen, gibt es einen weiteren Punkt – aber nur, wenn die Kugel auch gefallen ist. ' +
      'Höchstens 12 Punkte je Durchgang. ' +
      'Exakt heißt: Der Weiße bleibt genau da liegen, wo er die Kugel getroffen hat, und dreht ' +
      'sich auch auf der Stelle nicht mehr. Ein Stück vor- oder zurückrollen ist kein Stoppball. ' +
      'Die Grenze beim Üben eng ziehen – das Buch warnt ausdrücklich vor lockeren Auslegungen. ' +
      'Die oberen drei Kugeln liegen etwa 25 Zoll vor dem Weißen, die unteren nur etwa 12,5: oben ' +
      'braucht es mehr Rückwirkung, damit der Weiße auf dem längeren Weg nicht ins Rollen kommt. ' +
      'Drei Durchgänge á 6 Stöße. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'austauschball',
    level: 'B',
    since: 53,
    name: 'Austauschball',
    description:
      'Derselbe Aufbau wie beim Stoppball: sechs gerade Stöße in die beiden Ecken links. ' +
      'Diesmal soll der Weiße nach dem Treffer genau dort liegen bleiben, wo die Kugel lag – ' +
      'er tauscht den Platz mit ihr.',
    balls: STOPPBALL,
    paths: standardWege(STOPPBALL, STOPP_STOESSE),
    fields: [],
    countMax: 12,
    skills: ['stun', 'follow'],
    shotType: 'cut',
    difficulty: 4,
    speed: 2,
    coachNotes:
      'Kugeln und Weiße genau wie gezeichnet aufsetzen; der Weiße steht immer auf der dritten ' +
      'Diamantlinie von rechts, auf einer Linie mit Kugel und Ecktasche. ' +
      'Jede versenkte Kugel zählt einen Punkt. Für jeden gelungenen Austauschball gibt es einen ' +
      'weiteren – aber nur, wenn die Kugel auch gefallen ist. Höchstens 12 Punkte je Durchgang. ' +
      'Gelungen heißt: Der Weiße bleibt an der Stelle liegen, an der die Kugel lag. ' +
      'Beim Üben die Grenze eng ziehen. Bei den unteren Kugeln, einen Diamanten vor dem Weißen, ' +
      'sollte das klappen; bei den oberen, zwei Diamanten entfernt, ist etwas Spiel vertretbar. ' +
      'Drei Durchgänge á 6 Stöße. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'zugball',
    level: 'B',
    since: 53,
    name: 'Zugball',
    description:
      'Derselbe Aufbau wie beim Stoppball, diesmal mit Zugball: Die Kugel fällt in ihre Ecke, ' +
      'der Weiße läuft zurück an die Kopfbande hinter sich und von dort in die Positionszone davor.',
    balls: STOPPBALL,
    // Wie beim Ruecklauf ueber die Bande nur der Rueckweg: die Ziellinie
    // davor laege darunter.
    paths: [
      ...[1, 2, 3, 4, 5, 6].map(zugWeg),
      ...standardWege(STOPPBALL, STOPP_STOESSE).filter((p) => p.role === 'object'),
    ],
    // Gemessen: die weisse Zone von 81,6 bis 98,5 ueber fast die ganze Breite.
    fields: [
      {
        id: 'zone',
        x: 6.5 * DIA,
        y: 0,
        w: 1.5 * DIA,
        h: TABLE.width,
        label: 'Positionszone',
        labels: [{ text: 'Positionszone', at: { x: 7.25 * DIA, y: TABLE.width / 2 } }],
      },
    ],
    countMax: 12,
    skills: ['draw'],
    shotType: 'position',
    difficulty: 5,
    speed: 3,
    coachNotes:
      'Kugeln und Weiße genau wie gezeichnet aufsetzen; der Weiße steht immer auf der dritten ' +
      'Diamantlinie von rechts, auf einer Linie mit Kugel und Ecktasche. ' +
      'Jede versenkte Kugel zählt einen Punkt. Liegt die Mitte des Weißen danach in der ' +
      'Positionszone, gibt es einen weiteren – aber nur, wenn die Kugel auch gefallen ist. ' +
      'Höchstens 12 Punkte je Durchgang. ' +
      'Der Weiße muss die Kopfbande hinter sich berühren, sonst gibt es keinen Positionspunkt. ' +
      'Die Übung erweitert den Rücklauf über die Bande aus SFA-Teil 1 mit anderen Abständen und ' +
      'einer schmaleren Zone; sonst gelten dieselben Regeln: Eine lange Bande darf der Weiße nur ' +
      'bei den beiden äußeren Kugeln, 1 und 4, berühren. ' +
      'Deutlich unterhalb der Mitte treffen, ohne Effet zur Seite. Die oberen Kugeln liegen ' +
      'etwa 25 Zoll vor dem Weißen, die unteren nur etwa 12,5: oben braucht der Zugball mehr Kraft. ' +
      'Drei Durchgänge á 6 Stöße. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  {
    slug: 'nachlaeufer',
    level: 'B',
    since: 53,
    name: 'Nachläufer',
    description:
      'Sechs gerade Stöße in die beiden Ecken links, jeder mit Nachlauf. Oben steht alles wie ' +
      'beim Stoppball. Unten liegen die Kugeln auf der dritten Diamantlinie von rechts und die ' +
      'Weißen auf der zweiten, gerade dahinter. Der Weiße läuft der Kugel in die Positionszone ' +
      'vor ihrer Ecke nach.',
    balls: NACHLAEUFER,
    paths: standardWege(NACHLAEUFER, STOPP_STOESSE),
    // Gemessen: Zone 1 von 7,1 bis 24,6 auf 39,5 bis 48,5, Zone 2 von 31,7
    // bis 49,9 auf etwa 1 bis 12,5.
    fields: [
      { id: 'zone-oben', x: DIA / 2, y: TABLE.width - 10.5, w: 1.5 * DIA, h: 9, label: 'Positionszone 1' },
      { id: 'zone-unten', x: 2.5 * DIA, y: 1, w: 1.5 * DIA, h: 11.5, label: 'Positionszone 2' },
    ],
    countMax: 12,
    skills: ['follow'],
    shotType: 'position',
    difficulty: 4,
    speed: 3,
    coachNotes:
      'Kugeln und Weiße genau wie gezeichnet aufsetzen, jeder Weiße auf einer Linie mit Kugel ' +
      'und Ecktasche. ' +
      'Jede versenkte Kugel zählt einen Punkt. Liegt die Mitte des Weißen danach in der ' +
      'Positionszone vor der Ecke – Zone 1 für die oberen Kugeln, Zone 2 für die unteren –, gibt ' +
      'es einen weiteren, aber nur, wenn die Kugel auch gefallen ist. Höchstens 12 Punkte je ' +
      'Durchgang. ' +
      'Die Übung erweitert den Nachlauf in die Ecke aus SFA-Teil 1 mit anderen Abständen und ' +
      'Zonen; sonst gelten dieselben Regeln. ' +
      'Oberhalb der Mitte treffen, ohne Effet zur Seite. Unten liegt die Kugel gut 60 Zoll vor ' +
      'ihrer Ecke: hier entscheidet das Tempo, ob der Weiße bis in die Zone nachläuft. ' +
      'Drei Durchgänge á 6 Stöße. ' +
      'Nach dem Durchgang eintragen, wie viele Punkte er gebracht hat.',
  },
  ...STANDARD_POSITIONEN.map(standardPositionSpec),
  VIER_MAL_VIER,
  TREFFSICHERHEIT_2,
  SECHS_KUGELN,
  ENDLOS_KLEINER_BEREICH,
  GERADLINIGKEIT_SPEED_3,
  NACHLAUF_TASCHE,
  RUECKLAUF_ZONE,
  KLEINER_POSITIONSBEREICH_3,
  KLEINER_POSITIONSBEREICH_4,
  GROSSER_POSITIONSBEREICH_3,
  GROSSER_POSITIONSBEREICH_4,
  PRESS_BANDE_3,
  PRESS_BANDE_4,
  ENDLOS_UEBUNG,
  ...STANDARDPOSITIONSBAELLE,
  NEUN_BALL_SITUATION_2,
  GERADLINIGKEIT_FOKUSSIERUNG_1,
  WINKEL_FOKUSSIERUNG_1,
  ALTERNATIVE_NEUN_BALL,
  ENDLOS_PRESS_BANDE,
  ...FORTGESCHRITTENE_POSITIONEN.map(fortgeschrittenSpec),
  SPIELBALL_RICHTUNG_1,
  SPIELBALL_RICHTUNG_2,
  GERADLINIGKEIT_SPEED_4,
  RUECKLAEUFER,
  KLEINER_POSITIONSBEREICH_5,
  KLEINER_POSITIONSBEREICH_6,
  GROSSER_POSITIONSBEREICH_5,
  GROSSER_POSITIONSBEREICH_6,
  WINKEL_REIHE_1,
  WINKEL_KREUZ_SPEC,
  LANGE_BAELLE_1,
  LANGE_BAELLE_2,
  NEUN_BALL_SITUATION_3,
  NEUN_BALL_SITUATION_4,
  BANDENBAELLE,
  PRESS_BANDE_5,
  PRESS_BANDE_6,
  ZUGBALL_DOSIERUNG,
  UEBER_DIE_BANDE,
  ...SPOT_ON_THE_WALL,
  POSITIONSUEBUNG_LUECKEN,
  ...NACH_RUECK_LAEUFER,
  ...POSITIONSUEBUNG_WINKEL,
  ...HALBKREIS_MITTELTASCHE,
  ...MAL_SYSTEM,
  ZWEI_MINUTEN,
  SAFE_HINTER_DIE_9,
  SAFE_UEBER_DREI_BANDEN,
  SAFE_ENDLOS,
  ...DR_DAVE_SAFES_1,
  ...DR_DAVE_SAFES_2,
  ...DR_DAVE_SAFES_3,
  ...DR_DAVE_SAFES_4,
  ...REFERENZLINIEN,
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
    ...(spec.spinMark ? { spinMark: spec.spinMark } : {}),
    target: { pocketId: null, cheat: 0 },
    attributes: {
      shotType: spec.shotType,
      cutAngle: 0,
      spin: spec.spin ?? { x: 0, y: 0 },
      speed: spec.speed,
      difficulty: spec.difficulty,
      elevation: spec.elevation ?? 0,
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
