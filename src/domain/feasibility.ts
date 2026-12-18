/**
 * Geht dieser Aufbau am echten Tisch auf?
 *
 * Eine reine Funktion ueber die Uebung, keine Simulation: gerechnet werden
 * Abstaende und Winkel aus der Lage der Baelle. Dieselbe Geometrie prueft
 * schon die mitgelieferten Uebungen (data/seed/drills.test.ts) - hier steht
 * sie fuer die Aufbauten des Nutzers, waehrend er sie baut.
 *
 * Hinweise, keine Verbote: ein Trickshot darf unmoeglich aussehen, und wer
 * eine Uebung absichtlich hart baut, soll sie bauen duerfen. Nur eine Lage
 * ist ein echtes Hindernis, und die lehnt die App auch heute schon ab: eine
 * Uebung ohne Massstab (isScorable).
 *
 * Nicht geprueft wird, was das Datenmodell nicht kennt: ein Sprungball
 * fliegt ueber einen Ball hinweg, aber ein Weg weiss heute nicht, dass er
 * durch die Luft geht. Bis das Modell das kann (Stufe D, Spezialtechniken),
 * meldet die Sichtlinie bei einem Sprungball einen Hinweis, der keiner ist.
 */

import { POCKET_BY_ID, TABLE, distance, ghostBall, pocketAimPoint } from './geometry'
import { isScorable } from './scoring'
import type { Ball, Point, Shot } from './types'

const D = TABLE.ballDiameter

/** Ab hier traegt der Objektball praktisch nicht mehr. */
export const MAX_CUT_ANGLE = 85

/**
 * Luft zwischen Ballkante und Bande, unter der das Queue nicht mehr flach
 * anzusetzen ist: ein Zoll. Darunter muss erhoeht werden - eine andere
 * Technik als die, die eine Uebung beschreibt. Nennt die Uebung selbst eine
 * Queue-Erhoehung, ist genau das gewollt, und die Pruefung schweigt (seit
 * 0.85.0, "Geradlinigkeit und Fokussierung 1": der Weisse fest an der Bande).
 */
export const MIN_CUE_ROOM = 1

/**
 * Wie gerade der Stoss von der Bande wegzeigen muss, damit die Enge
 * ueberhaupt stoert. 0,5 ist der Kosinus von 60 Grad: laeuft der Weisse
 * flacher an der Bande entlang, liegt das Queue neben ihr statt darueber.
 */
const AWAY_FROM_RAIL = 0.5

export const FEASIBILITY_CHECKS = [
  'scorable',
  'overlap',
  'cueRoom',
  'ghostOnTable',
  'sightLine',
  'cutAngle',
  'objectPath',
  'pocketBlocked',
] as const

export type FeasibilityCheck = (typeof FEASIBILITY_CHECKS)[number]

/**
 * 'blocker' ist, was die App selbst ablehnt - heute nur die Uebung ohne
 * Massstab. Alles andere ist 'warn': auffaellig, aber erlaubt.
 */
export type HintLevel = 'blocker' | 'warn'

export interface FeasibilityHint {
  check: FeasibilityCheck
  level: HintLevel
  text: string
}

// ------------------------------------------------------------- Hilfsmittel --

/** Die Baelle, die wirklich auf dem Tisch liegen. */
function realBalls(shot: Shot): Ball[] {
  // Der Geisterball ist eine Markierung, kein Ball: er steht niemandem im
  // Weg und liegt auch in keinem anderen Ball drin.
  return shot.balls.filter((b) => b.kind !== 'ghost')
}

function at(b: Ball): Point {
  return { x: b.x, y: b.y }
}

/** 'die Weisse', 'Kugel 3' - so, wie ein Satz die Kugel nennt. */
function label(ball: Ball): string {
  switch (ball.kind) {
    case 'cue':
      return 'die Weiße'
    case 'obstacle':
      return ball.number ? `Störkugel ${ball.number}` : 'eine Störkugel'
    case 'ghost':
      return 'die Geisterkugel'
    default:
      return ball.number ? `Kugel ${ball.number}` : 'die Objektkugel'
  }
}

/** Derselbe Name am Satzanfang. */
function gross(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Kuerzester Abstand eines Punktes zu einer Strecke. */
function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len2 = dx * dx + dy * dy
  if (len2 < 1e-12) return distance(p, a)
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2))
  return distance(p, { x: a.x + t * dx, y: a.y + t * dy })
}

function richtung(von: Point, nach: Point | null): Point {
  return nach ? { x: nach.x - von.x, y: nach.y - von.y } : { x: 0, y: 0 }
}

function norm(d: Point): Point | null {
  const len = Math.hypot(d.x, d.y)
  return len < 1e-9 ? null : { x: d.x / len, y: d.y / len }
}

function cueBall(shot: Shot): Ball | undefined {
  return shot.balls.find((b) => b.kind === 'cue')
}

/** Der Objektball, der zuerst getroffen wird. */
function firstObject(shot: Shot): Ball | undefined {
  return shot.balls
    .filter((b) => b.kind === 'object')
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))[0]
}

/** Zielpunkt in der gewaehlten Tasche, oder null ohne Tasche. */
function pocketAim(shot: Shot): Point | null {
  const id = shot.target.pocketId
  return id ? pocketAimPoint(POCKET_BY_ID[id], shot.target.cheat) : null
}

/**
 * Der Punkt, auf den der Objektball laeuft.
 *
 * Nicht immer die Tasche: bei einem Bandenball zuerst die Bande, bei einer
 * Kombination der zweite Ball. Sein eigener Weg sagt es genau.
 */
function objectAim(shot: Shot): Point | null {
  const weg = shot.paths.find((p) => p.role === 'object')
  return weg?.segments[0]?.to ?? pocketAim(shot)
}

/**
 * Der Punkt, von dem aus der Weisse den Geisterball anlaeuft.
 *
 * Beim Kick kommt er ueber eine Bande - dann zaehlt der letzte Bandenpunkt.
 * Der Schnittwinkel entsteht beim Kontakt, nicht dort, wo der Weisse
 * losgefahren ist.
 */
function cueApproachFrom(shot: Shot, cue: Ball): Point {
  let letzteBande: Point | null = null
  for (const segment of shot.paths.find((p) => p.role === 'cue')?.segments ?? []) {
    if (segment.rail) letzteBande = segment.to
  }
  return letzteBande ?? at(cue)
}

/**
 * Wohin der Weisse bis zum ersten Kontakt faehrt.
 *
 * Mit eigenem Weg (Kick, Karambolage) zaehlt dessen erstes Stueck, sonst die
 * gerade Linie zum Geisterball.
 */
function cueFirstLeg(shot: Shot): Point | null {
  const eigenes = shot.paths.find((p) => p.role === 'cue')?.segments[0]
  if (eigenes) return eigenes.to
  const objekt = firstObject(shot)
  const ziel = objectAim(shot)
  if (!objekt || !ziel) return null
  // Er faehrt nicht auf den Ball zu, sondern auf die Stelle, an der er im
  // Moment des Treffens steht.
  return ghostBall(at(objekt), ziel)
}

/**
 * Der ganze Weg des Objektballs bis in die Tasche, als Kette von Punkten.
 *
 * Gezeichnete Wege zuerst; endet die Kette nicht an der Tasche - bei einer
 * Kombination am zweiten Ball -, kommt die Tasche hinten dran. So ist das
 * letzte Stueck immer das in die Tasche, und nur fuer dieses gibt es die
 * eigene Meldung "verdeckt die Tasche".
 */
function objectRoute(shot: Shot): Point[] {
  const objekt = firstObject(shot)
  if (!objekt) return []
  const weg = shot.paths.find((p) => p.role === 'object')
  const punkte = [at(objekt), ...(weg?.segments ?? []).map((s) => s.to)]
  const tasche = pocketAim(shot)
  if (tasche && distance(punkte[punkte.length - 1], tasche) > D) punkte.push(tasche)
  return punkte.length > 1 ? punkte : []
}

/**
 * Der Ball, der einer Strecke am naechsten kommt - oder keiner.
 *
 * Baelle an den beiden Enden zaehlen nicht: dort steht, was angespielt wird
 * (der zweite Ball einer Kombination) oder was gerade losfaehrt. Ein
 * Hindernis liegt dazwischen.
 *
 * Gemeldet wird der naechste, nicht der erste: stehen zwei im Weg, ist der
 * dichteste der, um den es geht.
 */
function blockingBall(balls: Ball[], von: Point, nach: Point, egal: string[]): Ball | null {
  let naechster: Ball | null = null
  // Ausdruecklich number: TABLE steht unter "as const", damit hat D den
  // Typ 2.25 und nicht number - ohne die Angabe liesse sich hier nichts
  // anderes mehr zuweisen.
  let abstand: number = D
  for (const ball of balls) {
    if (egal.includes(ball.id)) continue
    const p = at(ball)
    if (distance(p, von) < D || distance(p, nach) < D) continue
    const d = distanceToSegment(p, von, nach)
    if (d < abstand) {
      abstand = d
      naechster = ball
    }
  }
  return naechster
}

/** Das erste Ballpaar, das ineinander liegt. */
function overlappingPair(balls: Ball[]): [Ball, Ball] | null {
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      if (distance(at(balls[i]), at(balls[j])) < D - 1e-9) return [balls[i], balls[j]]
    }
  }
  return null
}

/**
 * Schnittwinkel in Grad, oder null, wenn die Punkte zusammenfallen.
 *
 * Eigene Rechnung statt geometry.cutAngle: die liefert bei entarteten Lagen
 * NaN, und ein Vergleich mit NaN ist still - der Hinweis bliebe stumm, ohne
 * dass jemand es merkt.
 */
function cutAngleOf(cue: Point, objekt: Point, ziel: Point): number | null {
  const ghost = ghostBall(objekt, ziel)
  const anlauf = norm(richtung(cue, ghost))
  const lauf = norm(richtung(ghost, objekt))
  if (!anlauf || !lauf) return null
  const cos = Math.max(-1, Math.min(1, anlauf.x * lauf.x + anlauf.y * lauf.y))
  return (Math.acos(cos) * 180) / Math.PI
}

/**
 * Wie weit der Geisterball ueber den Rand der Spielflaeche hinausliegt.
 *
 * Null, solange er erreichbar ist. Der Geisterball ist die Stelle, an der
 * die Mitte des Weissen im Augenblick des Treffens steht - und eine
 * Ballmitte kommt keiner Bande naeher als einen Radius. Liegt er darueber
 * hinaus, ist der Stoss nicht zu spielen, auch wenn das Bild harmlos
 * aussieht.
 *
 * Gefunden an "Ball an der Bande": ein an der Langbande festliegender
 * Objektball, bei dem die Anspiellinie zur Ecke den Weissen 0,05 Zoll
 * ueber den Rand schiebt. Alle anderen Pruefungen schwiegen dazu (0.19.1).
 */
function ghostUeberRand(ghost: Point): number {
  const r = TABLE.ballRadius
  return Math.max(
    0,
    r - ghost.x,
    ghost.x - (TABLE.length - r),
    r - ghost.y,
    ghost.y - (TABLE.width - r),
  )
}

/**
 * Die Bande, die dem Weissen den Platz fuer das Queue nimmt - oder keine.
 *
 * Zwei Bedingungen zusammen: zu wenig Luft zwischen Ballkante und Bande,
 * und ein Stoss, der von dieser Bande wegfuehrt. Nur dann liegt das Queue
 * ueber der Bande statt neben ihr. Ein Weisser, der an der Langbande liegt
 * und an ihr entlangspielt, steht frei genug.
 */
function engeBande(cue: Point, stoss: Point): string | null {
  const banden = [
    { luft: cue.x - TABLE.ballRadius, weg: stoss.x, name: 'Kopfbande' },
    { luft: TABLE.length - TABLE.ballRadius - cue.x, weg: -stoss.x, name: 'Fußbande' },
    { luft: cue.y - TABLE.ballRadius, weg: stoss.y, name: 'unteren Langbande' },
    { luft: TABLE.width - TABLE.ballRadius - cue.y, weg: -stoss.y, name: 'oberen Langbande' },
  ]
  for (const b of banden) {
    if (b.luft < MIN_CUE_ROOM && b.weg > AWAY_FROM_RAIL) return b.name
  }
  return null
}

// ------------------------------------------------------------- Die Pruefung --

/**
 * Ein Tisch, auf dem noch gar nichts liegt.
 *
 * Seit 0.21.0 faengt jede neue Uebung so an. Das ist kein Fehler, sondern
 * ein Anfang - die Pruefung schweigt deshalb, solange weder ein Ball noch
 * eine Zone noch ein Weg da ist. Mit dem ersten davon gelten alle Regeln
 * wieder, die Meldung "nichts zu bewerten" eingeschlossen.
 *
 * Am Training aendert das nichts: Dort entscheidet isScorable, und das
 * nimmt eine Uebung ohne Objektball und ohne Zielzone weiter nicht an.
 */
export function istUnberuehrt(shot: Shot): boolean {
  return (
    shot.balls.length === 0 &&
    shot.paths.length === 0 &&
    !shot.scoring.targetZone &&
    !shot.scoring.avoidZone
  )
}

/**
 * Alle Hinweise zu einem Aufbau, in Lesereihenfolge: erst was die App selbst
 * ablehnt, dann der Aufbau als Ganzes, dann der Stoss von vorn nach hinten -
 * Queue, Anspiellinie, Kontakt, Weg des Objektballs, Tasche.
 *
 * Je Pruefung hoechstens ein Hinweis. Drei Saetze ueber denselben Ball helfen
 * niemandem beim Aufraeumen.
 */
export function feasibilityHints(shot: Shot): FeasibilityHint[] {
  const hints: FeasibilityHint[] = []
  if (istUnberuehrt(shot)) return hints

  const balls = realBalls(shot)
  const cue = cueBall(shot)
  const objekt = firstObject(shot)

  if (!isScorable(shot)) {
    hints.push({
      check: 'scorable',
      level: 'blocker',
      text:
        'Ohne Objektkugel und ohne Zielzone gibt es nichts zu bewerten – ' +
        'das Training nimmt diese Übung nicht an.',
    })
  }

  const paar = overlappingPair(balls)
  if (paar) {
    hints.push({
      check: 'overlap',
      level: 'warn',
      text: `${gross(label(paar[0]))} und ${label(paar[1])} liegen ineinander.`,
    })
  }

  const erstesStueck = cueFirstLeg(shot)

  if (cue && !(shot.attributes.elevation > 0)) {
    const stoss = norm(richtung(at(cue), erstesStueck))
    const bande = stoss ? engeBande(at(cue), stoss) : null
    if (bande) {
      hints.push({
        check: 'cueRoom',
        level: 'warn',
        text: `Die Weiße liegt zu dicht an der ${bande}, um das Queue für diesen Stoß flach anzusetzen.`,
      })
    }
  }

  const zielPunkt = objectAim(shot)
  if (objekt && zielPunkt) {
    const ueber = ghostUeberRand(ghostBall(at(objekt), zielPunkt))
    if (ueber > 1e-9) {
      hints.push({
        check: 'ghostOnTable',
        level: 'warn',
        text:
          `Die Weiße müsste beim Treffen ${ueber.toFixed(2)}" außerhalb der Spielfläche stehen. ` +
          'So ist die Kugel nicht in diese Tasche zu spielen.',
      })
    }
  }

  if (cue && erstesStueck) {
    // Endet das erste Stueck am Geisterball, ist der Objektball dahinter
    // das Ziel des Stosses und nicht sein Hindernis.
    //
    // **Hier lag ein Fehler (Befund 82).** Der Objektball steht genau
    // einen Balldurchmesser hinter dem Geisterball - also haargenau auf
    // der Grenze, an der blockingBall abschneidet. Gerechnet kam fuer
    // denselben Abstand einmal 2,250000000000001 heraus (zum Geisterball,
    // also nicht uebersprungen) und einmal 2,249999999999999 (zur
    // Strecke, also im Weg): Der Ball meldete sich als sein eigenes
    // Hindernis. Welche Uebung es traf, entschied die sechzehnte
    // Nachkommastelle - aufgefallen am 04.12.2026 beim "Endlosen Lauf",
    // dessen Weisser mit "Ball 1 steht im Weg des Weissen" bedacht wurde.
    //
    // Nicht uebersprungen wird er beim Kick: dort endet das erste Stueck
    // an der Bande, und ein Objektball davor steht wirklich im Weg.
    const geisterball = objekt && zielPunkt ? ghostBall(at(objekt), zielPunkt) : null
    const zielIstGeisterball =
      geisterball !== null && distance(geisterball, erstesStueck) < 1e-6
    const egal = zielIstGeisterball && objekt ? [cue.id, objekt.id] : [cue.id]
    const stoerer = blockingBall(balls, at(cue), erstesStueck, egal)
    if (stoerer) {
      hints.push({
        check: 'sightLine',
        level: 'warn',
        text: `${gross(label(stoerer))} steht im Weg der Weißen.`,
      })
    }
  }

  const ziel = objectAim(shot)
  if (cue && objekt && ziel) {
    const winkel = cutAngleOf(cueApproachFrom(shot, cue), at(objekt), ziel)
    if (winkel !== null && winkel > MAX_CUT_ANGLE) {
      hints.push({
        check: 'cutAngle',
        level: 'warn',
        text:
          `Der Schnittwinkel beträgt ${winkel.toFixed(0)}°. ` +
          `Über ${MAX_CUT_ANGLE}° trägt die Objektkugel praktisch nicht mehr.`,
      })
    }
  }

  // Der Weg des Objektballs, Stueck fuer Stueck. Das letzte ist das in die
  // Tasche, und das bekommt seine eigene Meldung.
  // Der Objektball selbst ist nie sein Hindernis: Laeuft er ueber eine
  // nahe Bande fast denselben Weg zurueck, ist seine Ausgangsstelle laengst
  // frei. Ohne diese Regel meldete jeder Bandenball einer Kugel, die eine
  // Kugelbreite vor der Bande liegt, "Kugel 1 verdeckt die Tasche"
  // (aufgefallen an den "Bandenbaellen", 0.104.0).
  const route = objectRoute(shot)
  const unbeteiligt = [cue?.id, objekt?.id].filter((id): id is string => id !== undefined)
  for (let i = 0; i + 1 < route.length; i++) {
    const stoerer = blockingBall(balls, route[i], route[i + 1], unbeteiligt)
    if (!stoerer) continue
    const letztes = i + 2 === route.length
    hints.push({
      check: letztes ? 'pocketBlocked' : 'objectPath',
      level: 'warn',
      text: letztes
        ? `${gross(label(stoerer))} verdeckt die Tasche.`
        : `${gross(label(stoerer))} steht im Weg der Objektkugel.`,
    })
    break
  }

  return hints
}
