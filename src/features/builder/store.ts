/** Zustand des Shot Builders inklusive Undo/Redo.
 *
 *  Beim Ziehen entstehen viele Zwischenzustaende. Damit die Historie
 *  brauchbar bleibt, wird einmal zu Beginn einer Aenderung ein Schnappschuss
 *  abgelegt (beginChange) und danach nur noch der aktuelle Stand ersetzt.
 */

import { create } from 'zustand'
import { TABLE } from '@/domain/geometry'
import { createShot, newId } from '@/domain/shot'
import type { Ball, BallKind, BallPath, Point, Shot, TargetField } from '@/domain/types'

const HISTORY_LIMIT = 60

export type BuilderMode =
  | 'select'
  | 'addCue'
  | 'addObject'
  | 'addObstacle'
  | 'addGhost'
  | 'path'
  | 'zone'
  | 'avoid'
  | 'field'

/**
 * Welche Zone gerade gewaehlt ist. Baelle und Wege haben eine Id, Zonen
 * nicht - es gibt je Stoss hoechstens eine von jeder Art.
 */
export type ZoneKind = 'target' | 'avoid'

export interface Drag {
  kind: 'ball' | 'pathPoint' | 'pathCurve' | 'zone' | 'avoidZone' | 'field' | 'fieldNew'
  ballId?: string
  fieldId?: string
  /** Beim Aufziehen eines Zielfelds: die Ecke, an der es begann. */
  anchor?: Point
  pathId?: string
  segmentIndex?: number
  /** Versatz zwischen Fingerpunkt und Objektmittelpunkt beim Aufsetzen. */
  offset: Point
}

interface BuilderState {
  shot: Shot
  past: Shot[]
  future: Shot[]
  mode: BuilderMode
  selectedBallId: string | null
  selectedPathId: string | null
  selectedZone: ZoneKind | null
  selectedFieldId: string | null
  /**
   * Die Nummer, die der naechste gelegte Ball bekommt - gewaehlt in der
   * Ballleiste. null heisst: die kleinste freie, wie bis 0.21.8 immer.
   */
  pendingNumber: number | null
  /** Rolle des naechsten neu gezeichneten Weges. */
  pathRole: BallPath['role']
  drag: Drag | null
  dirty: boolean
  /** true, solange der Stoss noch nie gespeichert wurde. */
  isNew: boolean

  init: (shot: Shot, isNew: boolean) => void
  setMode: (mode: BuilderMode) => void
  select: (ballId: string | null, pathId?: string | null, zone?: ZoneKind | null) => void
  /** Ein Ball der Ballleiste: der Weisse oder eine der Nummern 1 bis 15. */
  ballWaehlen: (wahl: number | 'cue') => void
  setDrag: (drag: Drag | null) => void
  setPathRole: (role: BallPath['role']) => void

  beginChange: () => void
  apply: (fn: (shot: Shot) => Shot) => void
  change: (fn: (shot: Shot) => Shot) => void
  undo: () => void
  redo: () => void
  markSaved: (shot: Shot) => void

  addBall: (kind: BallKind, at: Point) => void
  removeBall: (id: string) => void
  startPath: (ballId: string | null, from: Point | null) => void
  appendPathPoint: (to: Point) => void
  removePath: (id: string) => void
  removeZone: (kind: ZoneKind) => void
  selectField: (id: string | null) => void
  removeField: (id: string) => void
  /** Setzt den Ball in n Ballbreiten Abstand an die naechste Bande; 0 hebt es auf. */
  setRailGap: (ballId: string, n: number) => void
}

/**
 * Nummeriert die Weissen der Reihe nach, sobald es mehr als einen gibt -
 * und nimmt die Nummer wieder weg, wenn nur einer bleibt. Die Reihenfolge
 * bleibt die bisherige: zuerst die schon nummerierten nach ihrer Nummer,
 * dann die neuen in der Reihenfolge des Legens.
 */
export function numberCueBalls(balls: Ball[]): Ball[] {
  const weisse = balls.filter((b) => b.kind === 'cue')
  if (weisse.length <= 1) {
    return balls.map((b) => {
      if (b.kind !== 'cue' || b.mark === undefined) return b
      const { mark: _weg, ...rest } = b
      return rest
    })
  }
  const reihe = [...weisse].sort(
    (a, b) => (a.mark ?? Infinity) - (b.mark ?? Infinity) || weisse.indexOf(a) - weisse.indexOf(b),
  )
  const nummer = new Map(reihe.map((b, i) => [b.id, i + 1]))
  return balls.map((b) => (b.kind === 'cue' ? { ...b, mark: nummer.get(b.id) } : b))
}

/** Mittelpunkt in n Ballbreiten Abstand zur naechsten Bande. */
export function atRailGap(p: Point, n: number): Point {
  const r = TABLE.ballRadius
  const abstand = r + n * 2 * r
  const kandidaten: [number, Point][] = [
    [p.x, { x: abstand, y: p.y }],
    [TABLE.length - p.x, { x: TABLE.length - abstand, y: p.y }],
    [p.y, { x: p.x, y: abstand }],
    [TABLE.width - p.y, { x: p.x, y: TABLE.width - abstand }],
  ]
  kandidaten.sort((a, b) => a[0] - b[0])
  return kandidaten[0][1]
}

/** Ein neues Zielfeld, ganz auf der Spielflaeche. */
export function clampField(f: TargetField): TargetField {
  const w = Math.min(Math.max(f.w, 0.5), TABLE.length)
  const h = Math.min(Math.max(f.h, 0.5), TABLE.width)
  return {
    ...f,
    w,
    h,
    x: Math.min(Math.max(f.x, 0), TABLE.length - w),
    y: Math.min(Math.max(f.y, 0), TABLE.width - h),
  }
}

function nextNumber(balls: Ball[]): number {
  const used = new Set(balls.map((b) => b.number).filter(Boolean) as number[])
  for (let n = 1; n <= 15; n++) if (!used.has(n)) return n
  return 1
}

export const useBuilder = create<BuilderState>((set, get) => ({
  shot: createShot(),
  past: [],
  future: [],
  mode: 'select',
  selectedBallId: null,
  selectedPathId: null,
  selectedZone: null,
  selectedFieldId: null,
  pendingNumber: null,
  pathRole: 'cue',
  drag: null,
  dirty: false,
  isNew: true,

  init: (shot, isNew) =>
    set({
      shot,
      past: [],
      future: [],
      mode: 'select',
      selectedBallId: null,
      selectedPathId: null,
      selectedZone: null,
      selectedFieldId: null,
      pendingNumber: null,
      drag: null,
      dirty: false,
      isNew,
    }),

  setMode: (mode) =>
    set((s) => ({
      mode,
      selectedPathId: mode === 'path' ? s.selectedPathId : null,
      // Eine gewaehlte Zone gehoert zur Auswahl; ein anderes Werkzeug
      // hebt sie auf, sonst loeschte Entf spaeter unversehens.
      selectedZone: null,
      selectedFieldId: null,
      // Die gewaehlte Nummer gilt fuer Objekt- und Stoerball. Zwischen
      // diesen beiden bleibt sie stehen - wer in der Leiste die 9 waehlt
      // und dann auf "Stoerball" umschaltet, meint die 9 als Stoerball.
      pendingNumber: mode === 'addObject' || mode === 'addObstacle' ? s.pendingNumber : null,
    })),
  select: (ballId, pathId = null, zone = null) =>
    set({ selectedBallId: ballId, selectedPathId: pathId, selectedZone: zone, selectedFieldId: null }),

  /**
   * Ein Tippen in der Ballleiste - zweierlei, je nachdem, wo der Ball ist.
   *
   * Liegt er schon auf dem Tisch, wird er ausgewaehlt: derselbe Ring wie
   * beim Antippen im Diagramm, und danach greifen Ziehen, Entf und das
   * Werkzeug "Entfernen" wie gewohnt. So laesst sich jeder Ball einzeln und
   * in beliebiger Reihenfolge fassen, auch einer, der dicht an einem anderen
   * liegt.
   *
   * Liegt er noch nicht, ist er der naechste, der gelegt wird. Die Leiste
   * sagt dabei die Nummer, die Werkzeuge links sagen die Art: steht
   * "Stoerball" an, bleibt es dabei, sonst wird es ein Objektball.
   */
  ballWaehlen: (wahl) => {
    const { shot, mode } = get()
    const vorhanden =
      wahl === 'cue'
        ? shot.balls.find((b) => b.kind === 'cue')
        : shot.balls.find((b) => b.number === wahl)

    if (vorhanden) {
      set({
        mode: 'select',
        selectedBallId: vorhanden.id,
        selectedPathId: null,
        selectedZone: null,
        pendingNumber: null,
      })
      return
    }

    set({
      mode: wahl === 'cue' ? 'addCue' : mode === 'addObstacle' ? 'addObstacle' : 'addObject',
      pendingNumber: wahl === 'cue' ? null : wahl,
      selectedBallId: null,
      selectedPathId: null,
      selectedZone: null,
    })
  },
  setDrag: (drag) => set({ drag }),
  setPathRole: (pathRole) => set({ pathRole }),

  beginChange: () =>
    set((s) => ({
      past: [...s.past, s.shot].slice(-HISTORY_LIMIT),
      future: [],
      dirty: true,
    })),

  /** Aendert den Stoss ohne neuen Historieneintrag (waehrend eines Zuges). */
  apply: (fn) => set((s) => ({ shot: fn(s.shot), dirty: true })),

  /** Aendert den Stoss und legt einen Historieneintrag an. */
  change: (fn) =>
    set((s) => ({
      past: [...s.past, s.shot].slice(-HISTORY_LIMIT),
      future: [],
      shot: fn(s.shot),
      dirty: true,
    })),

  undo: () =>
    set((s) => {
      if (s.past.length === 0) return s
      const previous = s.past[s.past.length - 1]
      return {
        past: s.past.slice(0, -1),
        future: [s.shot, ...s.future].slice(0, HISTORY_LIMIT),
        shot: previous,
        dirty: true,
      }
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return s
      const [next, ...rest] = s.future
      return {
        past: [...s.past, s.shot].slice(-HISTORY_LIMIT),
        future: rest,
        shot: next,
        dirty: true,
      }
    }),

  markSaved: (shot) => set({ shot, dirty: false, isNew: false }),

  // Legt einen Ball an, gleich welcher Art - den Weissen eingeschlossen.
  // Dass es nur einen Weissen geben darf, haelt die Leinwand fest, bevor
  // sie hierher ruft; ein Ersetzen findet nicht statt. Wege eines
  // entfernten Balls raeumt removeBall mit weg, sie koennen also nicht auf
  // eine tote Id zeigen.
  //
  // Das Werkzeug bleibt danach stehen: wer eine Aufstellung baut, setzt
  // meist mehrere Baelle hintereinander. Zurueck zur Auswahl fuehren der
  // Knopf und die Esc-Taste. Der Weisse ist die Ausnahme - es gibt nur
  // einen, und sein Knopf sperrt sich danach ohnehin selbst.
  addBall: (kind, at) => {
    const id = newId()
    const gewaehlt = get().pendingNumber
    get().change((shot) => {
      // Die in der Leiste gewaehlte Nummer geht vor. Liegt sie inzwischen
      // doch schon auf dem Tisch, zaehlt wieder die kleinste freie: zwei
      // gleiche Baelle gibt es am echten Tisch nicht.
      const frei = gewaehlt !== null && !shot.balls.some((b) => b.number === gewaehlt)
      const ball: Ball = {
        id,
        kind,
        x: at.x,
        y: at.y,
        number:
          kind === 'object' || kind === 'obstacle'
            ? (frei ? gewaehlt : nextNumber(shot.balls))
            : undefined,
        order:
          kind === 'object' ? shot.balls.filter((b) => b.kind === 'object').length + 1 : undefined,
      }
      const balls = [...shot.balls, ball]
      return { ...shot, balls: kind === 'cue' ? numberCueBalls(balls) : balls }
    })
    // Die Wahl ist verbraucht: der Ball liegt. Das Werkzeug bleibt stehen,
    // ein weiterer Tipp legt wieder die kleinste freie Nummer.
    set(
      kind === 'cue'
        ? { selectedBallId: id, mode: 'select', pendingNumber: null }
        : { selectedBallId: id, pendingNumber: null },
    )
  },

  removeBall: (id) => {
    get().change((shot) => ({
      ...shot,
      balls: numberCueBalls(shot.balls.filter((b) => b.id !== id)),
      // Wege ohne Ball wuerden ins Leere zeigen und werden mit entfernt.
      paths: shot.paths.filter((p) => p.ballId !== id),
    }))
    set({ selectedBallId: null })
  },

  /**
   * Nimmt die Ziel- oder Sperrzone weg. Dieselbe Wirkung haben die Knoepfe
   * unter "Bewertung"; hier liegt der Weg ueber Auswahl und Entf-Taste.
   */
  removeZone: (kind) => {
    get().change((shot) => ({
      ...shot,
      scoring:
        kind === 'target'
          ? { ...shot.scoring, targetZone: null }
          : { ...shot.scoring, avoidZone: undefined },
    }))
    set({ selectedZone: null })
  },

  selectField: (id) =>
    set({ selectedFieldId: id, selectedBallId: null, selectedPathId: null, selectedZone: null }),

  removeField: (id) => {
    get().change((shot) => {
      const rest = (shot.fields ?? []).filter((f) => f.id !== id)
      // Das letzte Feld nimmt die Liste mit: `fields` fehlt dann wieder,
      // wie bei einer Uebung, die nie eines hatte (siehe Shot.fields).
      if (rest.length > 0) return { ...shot, fields: rest }
      const { fields: _weg, ...ohne } = shot
      return ohne
    })
    set({ selectedFieldId: null })
  },

  setRailGap: (ballId, n) => {
    get().change((shot) => ({
      ...shot,
      balls: shot.balls.map((b) => {
        if (b.id !== ballId) return b
        if (n <= 0) {
          const { railGap: _weg, ...rest } = b
          return rest
        }
        return { ...b, ...atRailGap(b, n), railGap: n }
      }),
    }))
  },

  startPath: (ballId, from) => {
    const id = newId()
    get().change((shot) => ({
      ...shot,
      paths: [
        ...shot.paths,
        { id, ballId, role: get().pathRole, from: from ?? undefined, segments: [] },
      ],
    }))
    set({ selectedPathId: id, selectedBallId: null, mode: 'path' })
  },

  appendPathPoint: (to) => {
    const pathId = get().selectedPathId
    if (!pathId) return
    get().change((shot) => ({
      ...shot,
      paths: shot.paths.map((p) =>
        p.id === pathId ? { ...p, segments: [...p.segments, { to }] } : p,
      ),
    }))
  },

  removePath: (id) => {
    get().change((shot) => ({ ...shot, paths: shot.paths.filter((p) => p.id !== id) }))
    set({ selectedPathId: null })
  },
}))
