/** Erzeugen, Kopieren und Umformen von Stoessen. */

import {
  POCKET_BY_ID,
  TABLE,
  clampBall,
  controlThrough,
  cutAngle,
  distance,
  ghostBall,
  pocketAimPoint,
} from './geometry'
import { DEFAULT_THRESHOLDS } from './types'
import type { Ball, BallPath, PathRole, Point, Shot } from './types'

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `id-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`
}

/** Ein neuer Stoss mit Weissem und einem Objektball in Standardlage. */
export function createShot(partial: Partial<Shot> = {}): Shot {
  const now = Date.now()
  const cue: Ball = { id: newId(), kind: 'cue', x: 25, y: 25 }
  const object: Ball = { id: newId(), kind: 'object', number: 1, x: 62.5, y: 25, order: 1 }
  return {
    id: newId(),
    name: 'Neue Übung',
    description: '',
    balls: [cue, object],
    target: { pocketId: 'br', cheat: 0 },
    paths: [],
    attributes: {
      shotType: 'cut',
      cutAngle: 0,
      spin: { x: 0, y: 0 },
      speed: 2,
      difficulty: 5,
      elevation: 0,
      skills: [],
    },
    scoring: {
      mode: 'pocket+position',
      targetZone: { x: 75, y: 12.5, r: 6 },
      thresholds: { ...DEFAULT_THRESHOLDS },
      scratchRisk: false,
    },
    coachNotes: '',
    tags: [],
    favorite: false,
    createdAt: now,
    updatedAt: now,
    ...partial,
  }
}

export function cueBall(shot: Shot): Ball | undefined {
  return shot.balls.find((b) => b.kind === 'cue')
}

/** Objektbaelle in Trefferreihenfolge. */
export function objectBalls(shot: Shot): Ball[] {
  return shot.balls
    .filter((b) => b.kind === 'object')
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
}

/** Der Zielpunkt in der gewaehlten Tasche, oder null ohne Tasche. */
export function aimPoint(shot: Shot): Point | null {
  if (!shot.target.pocketId) return null
  return pocketAimPoint(POCKET_BY_ID[shot.target.pocketId], shot.target.cheat)
}

/** Der Weg eines bestimmten Balles, falls er einen hat. */
function ballPath(shot: Shot, ball: Ball | undefined, role: PathRole): BallPath | undefined {
  if (!ball) return undefined
  return shot.paths.find((p) => p.role === role && p.ballId === ball.id)
}

/**
 * Wohin der Objektball laeuft - nicht wo er am Ende landet.
 *
 * Das ist der erste Punkt seines eigenen Weges. Bei einem geraden Einlocher
 * ist das die Tasche, beim Bandenball der Punkt an der Bande, bei einer
 * Kombination der Kontaktpunkt am zweiten Ball. Nur wenn der Objektball
 * keinen gezeichneten Weg hat, bleibt die Tasche uebrig.
 *
 * Bis 0.20.3 stand hier immer die Tasche, und zwar an jeder Stelle, die den
 * Geisterball zeichnet oder den Schnittwinkel rechnet. Beim Bandenball ueber
 * die Langbande lag der Geisterball dadurch 3,4 Zoll neben seinem Platz und
 * der Editor meldete 102,3 Grad Schnitt fuer eine Uebung, die mit 0 Grad
 * gebaut ist - gespeichert wurde die falsche Zahl beim naechsten Sichern
 * gleich mit (saveShot ruft touchShot).
 *
 * Ein gebogenes erstes Segment laeuft anfangs auf seinen Kontrollpunkt zu,
 * nicht auf sein Ende; deshalb steht dort dieser Punkt.
 */
export function objectAimPoint(shot: Shot): Point | null {
  const obj = objectBalls(shot)[0]
  const erst = ballPath(shot, obj, 'object')?.segments[0]
  if (obj && erst) {
    return erst.curve ? controlThrough(obj, erst.curve, erst.to) : erst.to
  }
  return aimPoint(shot)
}

/**
 * Von wo aus der Weisse auf den Geisterball zulaeuft.
 *
 * Beim Kick ist das nicht seine Lage, sondern die Bande, von der er
 * zurueckkommt - dort beginnt die Anspiellinie, die den Schnittwinkel
 * bestimmt. Gezaehlt wird die letzte Bande vor dem Treffer: Was danach im
 * Weg des Weissen steht, ist sein Lauf nach dem Stoss.
 */
export function cueApproachPoint(shot: Shot): Point | null {
  const cue = cueBall(shot)
  if (!cue) return null
  const hier: Point = { x: cue.x, y: cue.y }
  const obj = objectBalls(shot)[0]
  const aim = objectAimPoint(shot)
  const segmente = ballPath(shot, cue, 'cue')?.segments ?? []
  if (!obj || !aim || segmente.length === 0) return hier

  const ghost = ghostBall({ x: obj.x, y: obj.y }, aim)
  let letzte: Point | null = null
  for (const seg of segmente) {
    // Am Geisterball ist der Stoss vorbei. Was danach im Weg des Weissen
    // steht, ist sein Lauf nach dem Treffer: Eine Bande dort gehoert nicht
    // zur Anspiellinie. Die mitgelieferten Wege enden oder knicken genau
    // dort (build.ts), deshalb reicht ein Ballradius als Mass.
    if (distance(seg.to, ghost) < TABLE.ballRadius) break
    if (seg.rail) letzte = seg.to
  }
  return letzte ?? hier
}

/**
 * Schnittwinkel aus der aktuellen Lage. Bei Kombinationen wird der erste
 * Objektball betrachtet, weil er den Anspielwinkel bestimmt.
 */
export function computeCutAngle(shot: Shot): number {
  const von = cueApproachPoint(shot)
  const obj = objectBalls(shot)[0]
  const aim = objectAimPoint(shot)
  if (!von || !obj || !aim) return 0
  const angle = cutAngle(von, obj, aim)
  return Number.isFinite(angle) ? Math.round(angle * 10) / 10 : 0
}

/** Stoss mit frisch berechnetem Schnittwinkel und Zeitstempel. */
export function touchShot(shot: Shot): Shot {
  return {
    ...shot,
    attributes: { ...shot.attributes, cutAngle: computeCutAngle(shot) },
    updatedAt: Date.now(),
  }
}

/** Kopie mit neuen Ids, damit Original und Kopie unabhaengig bleiben. */
export function duplicateShot(shot: Shot, name?: string): Shot {
  const idMap = new Map<string, string>()
  const balls = shot.balls.map((b) => {
    const id = newId()
    idMap.set(b.id, id)
    return { ...b, id }
  })
  const paths: BallPath[] = shot.paths.map((p) => ({
    ...p,
    id: newId(),
    ballId: p.ballId ? (idMap.get(p.ballId) ?? null) : null,
    segments: p.segments.map((s) => ({ ...s, to: { ...s.to }, curve: s.curve ? { ...s.curve } : undefined })),
  }))
  const now = Date.now()
  return {
    ...shot,
    id: newId(),
    name: name ?? `${shot.name} (Kopie)`,
    balls,
    paths,
    ...(shot.fields ? { fields: shot.fields.map((f) => ({ ...f, id: newId() })) } : {}),
    builtIn: false,
    createdAt: now,
    updatedAt: now,
  }
}

type Axis = 'horizontal' | 'vertical'

const MIRROR_POCKETS: Record<Axis, Record<string, string>> = {
  // Spiegelung an der Laengsachse: oben und unten tauschen.
  horizontal: { tl: 'bl', tm: 'bm', tr: 'br', bl: 'tl', bm: 'tm', br: 'tr' },
  // Spiegelung an der Querachse: links und rechts tauschen.
  vertical: { tl: 'tr', tr: 'tl', bl: 'br', br: 'bl', tm: 'tm', bm: 'bm' },
}

function mirrorPoint(p: Point, axis: Axis): Point {
  return axis === 'horizontal'
    ? { x: p.x, y: TABLE.width - p.y }
    : { x: TABLE.length - p.x, y: p.y }
}

/** Spiegelt die gesamte Anordnung, damit ein Stoss auch andersherum geuebt wird. */
export function mirrorShot(shot: Shot, axis: Axis): Shot {
  const pocketId = shot.target.pocketId
  return touchShot({
    ...shot,
    balls: shot.balls.map((b) => ({ ...b, ...clampBall(mirrorPoint(b, axis)) })),
    ...(shot.spinMark ? { spinMark: mirrorPoint(shot.spinMark, axis) } : {}),
    // Ein Feld spiegelt sich an seiner Ecke: die untere linke wird zur
    // oberen linken (bzw. unteren rechten), deshalb die Breite mit abziehen.
    ...(shot.fields
      ? {
          fields: shot.fields.map((f) =>
            axis === 'horizontal'
              ? {
                  ...f,
                  y: TABLE.width - f.y - f.h,
                  ...(f.labels ? { labels: f.labels.map((l) => ({ ...l, at: mirrorPoint(l.at, axis) })) } : {}),
                }
              : {
                  ...f,
                  x: TABLE.length - f.x - f.w,
                  ...(f.labels ? { labels: f.labels.map((l) => ({ ...l, at: mirrorPoint(l.at, axis) })) } : {}),
                },
          ),
        }
      : {}),
    paths: shot.paths.map((p) => ({
      ...p,
      from: p.from ? mirrorPoint(p.from, axis) : undefined,
      segments: p.segments.map((s) => ({
        ...s,
        to: mirrorPoint(s.to, axis),
        curve: s.curve ? mirrorPoint(s.curve, axis) : undefined,
      })),
    })),
    target: {
      ...shot.target,
      pocketId: pocketId
        ? (MIRROR_POCKETS[axis][pocketId] as typeof pocketId)
        : null,
      // Die Muendungsrichtung dreht sich mit, also auch das Cheaten.
      cheat: -shot.target.cheat,
    },
    scoring: {
      ...shot.scoring,
      targetZone: shot.scoring.targetZone
        ? { ...shot.scoring.targetZone, ...mirrorPoint(shot.scoring.targetZone, axis) }
        : null,
      // Die Sperrzone wandert mit, sonst laege sie nach dem Spiegeln auf
      // der Seite, die gar nicht mehr gespielt wird. Optional: fehlt sie,
      // bleibt das Feld weg.
      ...(shot.scoring.avoidZone
        ? {
            avoidZone: {
              ...shot.scoring.avoidZone,
              ...mirrorPoint(shot.scoring.avoidZone, axis),
            },
          }
        : {}),
    },
    attributes: { ...shot.attributes, spin: { x: -shot.attributes.spin.x, y: shot.attributes.spin.y } },
  })
}
