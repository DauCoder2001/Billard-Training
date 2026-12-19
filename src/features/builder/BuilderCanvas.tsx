/** Die Zeichenflaeche des Builders: Baelle setzen und ziehen, Tasche
 *  waehlen, Ballwege formen, Zielzone platzieren. */

import { memo, useCallback, useMemo, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { POCKETS, TABLE, clampBall, midpoint, resolveOverlaps, snapToGrid } from '@/domain/geometry'
import { newId } from '@/domain/shot'
import type { Ball, Point, TargetField, TargetZone } from '@/domain/types'
import {
  AimLayer,
  AvoidZoneLayer,
  BallLayer,
  FieldLayer,
  SpinMarkLayer,
  PathLayer,
  TargetZoneLayer,
  pathStart,
} from '@/components/table/Layers'
import { TableSvg } from '@/components/table/TableSvg'
import { clientToTable, flipY, type Orientation } from '@/components/table/space'
import { useApp } from '@/app/store'
import { clampField, useBuilder } from './store'

/**
 * Ein angetipptes statt aufgezogenes Zielfeld bekommt diese Groesse: zwei
 * Diamanten breit, einer tief - das Feld des SFA-Bogens.
 */
const FIELD_DEFAULT = { w: TABLE.length / 4, h: TABLE.width / 4 }

/** Rechteck zwischen zwei Ecken, in Zoll. */
function spanne(a: Point, b: Point): { x: number; y: number; w: number; h: number } {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(a.x - b.x),
    h: Math.abs(a.y - b.y),
  }
}

/** Ein Punkt auf der Spielflaeche, ohne Ballradius: Felder reichen bis an die Bande. */
function aufFlaeche(p: Point): Point {
  return {
    x: Math.min(Math.max(p.x, 0), TABLE.length),
    y: Math.min(Math.max(p.y, 0), TABLE.width),
  }
}

interface BuilderCanvasProps {
  orientation: Orientation
  showAim: boolean
}

export function BuilderCanvas({ orientation, showAim }: BuilderCanvasProps) {
  const spaceRef = useRef<SVGGElement>(null)
  const settings = useApp((s) => s.settings)

  const shot = useBuilder((s) => s.shot)
  const mode = useBuilder((s) => s.mode)
  const drag = useBuilder((s) => s.drag)
  const selectedBallId = useBuilder((s) => s.selectedBallId)
  const selectedPathId = useBuilder((s) => s.selectedPathId)
  const selectedZone = useBuilder((s) => s.selectedZone)
  const selectedFieldId = useBuilder((s) => s.selectedFieldId)

  const { select, setDrag, beginChange, apply, change, addBall, appendPathPoint } =
    useBuilder.getState()

  const snap = useCallback(
    (p: Point): Point => (settings.snapToGrid ? snapToGrid(p, settings.snapStep) : p),
    [settings.snapToGrid, settings.snapStep],
  )

  const pointAt = useCallback(
    (e: { clientX: number; clientY: number }): Point | null =>
      clientToTable(spaceRef.current, e.clientX, e.clientY),
    [],
  )

  const capture = (pointerId: number) => {
    spaceRef.current?.ownerSVGElement?.setPointerCapture(pointerId)
  }

  // ------------------------------------------------------------ Aufsetzen

  const onSurfaceDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const p = pointAt(e)
    if (!p) return

    switch (mode) {
      case 'addCue':
        // Mehrere Weisse sind erlaubt: eine Uebung kann mehrere Startpunkte
        // haben, etwa vier Stoesse in vier Tempi. Sie werden dann
        // durchnummeriert (numberCueBalls). Ziellinie und Machbarkeit
        // rechnen weiter mit dem ersten.
        addBall('cue', clampBall(snap(p)))
        return
      case 'field': {
        // Aufziehen: die erste Ecke liegt hier, die zweite folgt dem Finger.
        // Bleibt es beim Antippen, bekommt das Feld die Standardgroesse.
        const ecke = aufFlaeche(snap(p))
        const id = newId()
        beginChange()
        apply((s) => ({
          ...s,
          fields: [...(s.fields ?? []), { id, ...ecke, w: 0, h: 0, label: '' }],
        }))
        useBuilder.getState().selectField(id)
        setDrag({ kind: 'fieldNew', fieldId: id, anchor: ecke, offset: { x: 0, y: 0 } })
        capture(e.pointerId)
        return
      }
      case 'addObject':
        addBall('object', clampBall(snap(p)))
        return
      case 'addObstacle':
        addBall('obstacle', clampBall(snap(p)))
        return
      case 'addGhost':
        addBall('ghost', clampBall(snap(p)))
        return
      case 'path':
        appendPathPoint(snap(p))
        return
      case 'zone':
        change((s) => ({
          ...s,
          scoring: {
            ...s.scoring,
            targetZone: {
              r: s.scoring.targetZone?.r ?? settings.defaultTargetRadius,
              ...clampBall(p),
            },
          },
        }))
        return
      case 'avoid':
        change((s) => ({
          ...s,
          scoring: {
            ...s.scoring,
            avoidZone: {
              r: s.scoring.avoidZone?.r ?? settings.defaultTargetRadius,
              ...clampBall(p),
            },
          },
        }))
        return
      default:
        select(null, null)
    }
  }

  const onBallDown = (ball: Ball, e: ReactPointerEvent<SVGGElement>) => {
    e.stopPropagation()
    if (mode === 'path') {
      // Im Pfadmodus startet ein Tippen auf einen Ball einen neuen Weg.
      if (!selectedPathId) useBuilder.getState().startPath(ball.id, null)
      else appendPathPoint({ x: ball.x, y: ball.y })
      return
    }
    if (mode !== 'select') return
    select(ball.id, null)
    if (ball.locked) return
    const p = pointAt(e)
    if (!p) return
    beginChange()
    setDrag({ kind: 'ball', ballId: ball.id, offset: { x: ball.x - p.x, y: ball.y - p.y } })
    capture(e.pointerId)
  }

  const onHandleDown = (
    e: ReactPointerEvent<SVGCircleElement>,
    kind: 'pathPoint' | 'pathCurve',
    pathId: string,
    segmentIndex: number,
    current: Point,
  ) => {
    e.stopPropagation()
    const p = pointAt(e)
    if (!p) return
    beginChange()
    setDrag({ kind, pathId, segmentIndex, offset: { x: current.x - p.x, y: current.y - p.y } })
    capture(e.pointerId)
  }

  const onZoneDown = (e: ReactPointerEvent<SVGCircleElement>) => {
    e.stopPropagation()
    const zone = shot.scoring.targetZone
    if (!zone) return
    // Antippen heisst waehlen - danach nimmt die Entf-Taste sie weg. Das
    // steht vor dem Punkt: Gewaehlt wird auch dann, wenn sich der
    // Tischpunkt nicht ausrechnen laesst.
    select(null, null, 'target')
    const p = pointAt(e)
    if (!p) return
    beginChange()
    setDrag({ kind: 'zone', offset: { x: zone.x - p.x, y: zone.y - p.y } })
    capture(e.pointerId)
  }

  const onFieldDown = (field: TargetField, e: ReactPointerEvent<SVGRectElement>) => {
    e.stopPropagation()
    useBuilder.getState().selectField(field.id)
    const p = pointAt(e)
    if (!p) return
    beginChange()
    setDrag({ kind: 'field', fieldId: field.id, offset: { x: field.x - p.x, y: field.y - p.y } })
    capture(e.pointerId)
  }

  const onAvoidDown = (e: ReactPointerEvent<SVGCircleElement>) => {
    e.stopPropagation()
    const sperre = shot.scoring.avoidZone
    if (!sperre) return
    select(null, null, 'avoid')
    const p = pointAt(e)
    if (!p) return
    beginChange()
    setDrag({ kind: 'avoidZone', offset: { x: sperre.x - p.x, y: sperre.y - p.y } })
    capture(e.pointerId)
  }

  // -------------------------------------------------------------- Ziehen

  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drag) return
    const raw = pointAt(e)
    if (!raw) return
    const target = { x: raw.x + drag.offset.x, y: raw.y + drag.offset.y }

    if (drag.kind === 'ball') {
      const others = shot.balls.filter((b) => b.id !== drag.ballId)
      const next = resolveOverlaps(snap(target), others)
      apply((s) => ({
        ...s,
        balls: s.balls.map((b) => {
          if (b.id !== drag.ballId) return b
          // Wer den Ball wegzieht, hebt den vorgegebenen Bandenabstand auf -
          // die gestrichelten Baelle stimmten sonst nicht mehr.
          const { railGap: _weg, ...rest } = b
          return { ...rest, x: next.x, y: next.y }
        }),
      }))
      return
    }

    if (drag.kind === 'fieldNew' && drag.anchor) {
      const r = spanne(drag.anchor, aufFlaeche(snap(raw)))
      apply((s) => ({
        ...s,
        fields: (s.fields ?? []).map((f) => (f.id === drag.fieldId ? { ...f, ...r } : f)),
      }))
      return
    }

    if (drag.kind === 'field') {
      const ziel = snap(target)
      apply((s) => ({
        ...s,
        fields: (s.fields ?? []).map((f) =>
          f.id === drag.fieldId ? clampField({ ...f, x: ziel.x, y: ziel.y }) : f,
        ),
      }))
      return
    }

    if (drag.kind === 'zone') {
      apply((s) => ({
        ...s,
        scoring: {
          ...s.scoring,
          targetZone: s.scoring.targetZone
            ? { ...s.scoring.targetZone, ...clampBall(target) }
            : null,
        },
      }))
      return
    }

    if (drag.kind === 'avoidZone') {
      apply((s) => ({
        ...s,
        scoring: {
          ...s.scoring,
          avoidZone: s.scoring.avoidZone
            ? { ...s.scoring.avoidZone, ...clampBall(target) }
            : undefined,
        },
      }))
      return
    }

    const point = snap(target)
    apply((s) => ({
      ...s,
      paths: s.paths.map((path) => {
        if (path.id !== drag.pathId) return path
        return {
          ...path,
          segments: path.segments.map((seg, i) => {
            if (i !== drag.segmentIndex) return seg
            if (drag.kind === 'pathPoint') return { ...seg, to: point }
            // Griff zurueck auf die Sehne gezogen bedeutet: wieder gerade.
            const from = i === 0 ? (pathStart(path, s.balls) ?? seg.to) : path.segments[i - 1].to
            const straight = midpoint(from, seg.to)
            const isStraight = Math.hypot(point.x - straight.x, point.y - straight.y) < 1.2
            return { ...seg, curve: isStraight ? undefined : point }
          }),
        }
      }),
    }))
  }

  const onUp = () => {
    if (drag?.kind === 'fieldNew') {
      // Ein nur angetipptes Feld waere ein Strich. Dann die Standardgroesse,
      // mit der Ecke dort, wo getippt wurde.
      apply((s) => ({
        ...s,
        fields: (s.fields ?? []).map((f) => {
          if (f.id !== drag.fieldId) return f
          const klein = f.w < 1 || f.h < 1
          return clampField(klein ? { ...f, ...FIELD_DEFAULT } : f)
        }),
      }))
      useBuilder.getState().setMode('select')
      useBuilder.getState().selectField(drag.fieldId ?? null)
    }
    setDrag(null)
  }

  // ------------------------------------------------------------ Zeichnen

  const zone = shot.scoring.targetZone
  const sperre = shot.scoring.avoidZone
  const activePath = shot.paths.find((p) => p.id === selectedPathId) ?? null

  return (
    <TableSvg
      ref={spaceRef}
      orientation={orientation}
      clothColor={settings.clothColor}
      railColor={settings.railColor}
      markings={settings.markings}
      interactive
      onPointerDown={onSurfaceDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
    >
      {settings.markings.grid && <GridLayer step={settings.snapStep} />}
      <TargetZoneLayer zone={zone} />
      {zone && selectedZone === 'target' && <ZoneSelection zone={zone} />}
      {/* Die unsichtbaren Ziehflaechen gibt es nur im Auswahlmodus. Sonst
          wuerden sie Tippen zum Setzen von Baellen und Wegpunkten schlucken. */}
      {zone && mode === 'select' && (
        <circle
          data-griff="zielzone"
          cx={zone.x}
          cy={flipY(zone.y)}
          r={Math.max(zone.r, 3)}
          fill="transparent"
          onPointerDown={onZoneDown}
          style={{ cursor: 'move' }}
        />
      )}

      <FieldLayer
        fields={shot.fields}
        selectedId={selectedFieldId}
        onFieldPointerDown={mode === 'select' ? onFieldDown : undefined}
      />
      <SpinMarkLayer at={shot.spinMark} spin={shot.attributes.spin} />

      <AvoidZoneLayer zone={sperre} />
      {sperre && selectedZone === 'avoid' && <ZoneSelection zone={sperre} />}
      {sperre && mode === 'select' && (
        <circle
          data-griff="sperrzone"
          cx={sperre.x}
          cy={flipY(sperre.y)}
          r={Math.max(sperre.r, 3)}
          fill="transparent"
          onPointerDown={onAvoidDown}
          style={{ cursor: 'move' }}
        />
      )}

      <PathLayer
        paths={shot.paths}
        balls={shot.balls}
        selectedPathId={selectedPathId}
        onPathPointerDown={(path, e) => {
          e.stopPropagation()
          if (mode === 'select') select(null, path.id)
        }}
      />

      {showAim && <AimLayer shot={shot} />}

      <BallLayer
        balls={shot.balls}
        selectedId={selectedBallId}
        onBallPointerDown={mode === 'select' || mode === 'path' ? onBallDown : undefined}
      />

      <PocketTargets interactive={mode === 'select'} />

      {activePath && <PathHandles pathId={activePath.id} onHandleDown={onHandleDown} />}
    </TableSvg>
  )
}

/**
 * Der Ring um eine gewaehlte Zone - derselbe Akzent und dieselbe Staerke
 * wie beim gewaehlten Ball, damit "gewaehlt" ueberall gleich aussieht.
 */
function ZoneSelection({ zone }: { zone: TargetZone }) {
  return (
    <circle
      cx={zone.x}
      cy={flipY(zone.y)}
      r={zone.r + 1}
      fill="none"
      stroke="var(--accent)"
      strokeWidth={0.4}
      pointerEvents="none"
    />
  )
}

// ------------------------------------------------------------------ Raster

/**
 * Das Raster haengt allein an der Rasterweite.
 *
 * Beim Ziehen eines Balls zeichnet die Leinwand mit jeder Fingerbewegung neu.
 * Ohne das Merken entstanden die Punkte jedes Mal mit - 465 in der
 * Standardweite, 1953 bei Achtel-Diamanten. Gemessen auf dem Notebook kostete
 * das Raster damit das Dreifache des uebrigen Diagramms (1,5 ms ohne, 4,5 ms
 * mit) und in der feinsten Stufe 14 ms je Bild, also fast einen ganzen
 * Bildschirmtakt. Auf einem alten iPad faengt das Ziehen davon an zu ruckeln.
 *
 * memo haelt das Bauteil stehen, solange step gleich bleibt; useMemo haelt
 * die Liste.
 */
const GridLayer = memo(function GridLayer({ step }: { step: number }) {
  const dots = useMemo(() => {
    const out: Point[] = []
    if (step <= 0) return out
    for (let x = step; x < TABLE.length; x += step) {
      for (let y = step; y < TABLE.width; y += step) out.push({ x, y })
    }
    return out
  }, [step])

  if (dots.length === 0) return null
  return (
    <g data-ebene="raster" pointerEvents="none" fill="#ffffff" opacity={0.13}>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={flipY(d.y)} r={0.18} />
      ))}
    </g>
  )
})

// ------------------------------------------------------------------ Taschen

/**
 * Die Taschen als Schaltflaechen: ein Tippen waehlt die Zieltasche.
 *
 * Nur die Trefferflaechen, kein Ring um die gewaehlte Tasche mehr (0.20.5).
 * Er war bernsteinfarben wie der Weg des Objektballs, der ohnehin mit einer
 * Pfeilspitze genau dort endet - zwei Zeichen fuer dieselbe Sache, und
 * Bernstein ist im Diagramm der Weg. Welche Tasche gewaehlt ist, sagt die
 * Angabenleiste in Worten ("Zieltasche: Ecke unten rechts").
 */
function PocketTargets({ interactive }: { interactive: boolean }) {
  const change = useBuilder((s) => s.change)
  return (
    <g>
      {POCKETS.map((p) => {
        return (
          <g key={p.id}>
            {interactive && (
              <circle
                cx={p.center.x}
                cy={flipY(p.center.y)}
                r={3.4}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  change((s) => ({ ...s, target: { ...s.target, pocketId: p.id } }))
                }}
              >
                <title>{p.label}</title>
              </circle>
            )}
          </g>
        )
      })}
    </g>
  )
}

// ------------------------------------------------------------------- Griffe

interface PathHandlesProps {
  pathId: string
  onHandleDown: (
    e: ReactPointerEvent<SVGCircleElement>,
    kind: 'pathPoint' | 'pathCurve',
    pathId: string,
    segmentIndex: number,
    current: Point,
  ) => void
}

/** Zieh-Griffe an den Segmentenden und in der Mitte jedes Segments. */
function PathHandles({ pathId, onHandleDown }: PathHandlesProps) {
  const shot = useBuilder((s) => s.shot)
  const path = shot.paths.find((p) => p.id === pathId)
  if (!path) return null
  const start = pathStart(path, shot.balls)
  if (!start) return null

  // seg.curve ist der Punkt, durch den die Kurve laufen soll; der Griff sitzt
  // also genau dort. Ohne Kurve liegt er auf der Mitte der Sehne.
  let prev = start
  const nodes: { seg: number; point: Point; curve: Point }[] = []
  for (const [i, seg] of path.segments.entries()) {
    nodes.push({ seg: i, point: seg.to, curve: seg.curve ?? midpoint(prev, seg.to) })
    prev = seg.to
  }

  return (
    <g>
      {nodes.map((n) => (
        <g key={n.seg}>
          <circle cx={n.curve.x} cy={flipY(n.curve.y)} r={1.2} fill="var(--info)" opacity={0.8} pointerEvents="none" />
          <circle
            cx={n.curve.x}
            cy={flipY(n.curve.y)}
            r={3}
            fill="transparent"
            style={{ cursor: 'move' }}
            onPointerDown={(e) => onHandleDown(e, 'pathCurve', pathId, n.seg, n.curve)}
          >
            <title>Segment biegen</title>
          </circle>
          <circle
            cx={n.point.x}
            cy={flipY(n.point.y)}
            r={1.5}
            fill="var(--accent)"
            stroke="#0d1512"
            strokeWidth={0.2}
            pointerEvents="none"
          />
          {/* Groessere unsichtbare Trefferflaechen: die sichtbaren Griffe sind
              auf dem Tablet nur wenige Pixel breit. */}
          <circle
            cx={n.point.x}
            cy={flipY(n.point.y)}
            r={3.4}
            fill="transparent"
            style={{ cursor: 'move' }}
            onPointerDown={(e) => onHandleDown(e, 'pathPoint', pathId, n.seg, n.point)}
          >
            <title>Punkt verschieben</title>
          </circle>
        </g>
      ))}
    </g>
  )
}
