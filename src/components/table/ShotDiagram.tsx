/** Fertiges Diagramm eines Stosses, zum Ansehen. */

import type { Shot } from '@/domain/types'
import {
  AimLayer,
  AvoidZoneLayer,
  BallLayer,
  FieldLayer,
  PathLayer,
  SpinMarkLayer,
  TargetZoneLayer,
} from './Layers'
import { TableSvg } from './TableSvg'
import type { Orientation } from './space'

interface ShotDiagramProps {
  shot: Shot
  orientation?: Orientation
  clothColor?: string
  railColor?: string
  showAim?: boolean
  showZone?: boolean
  showPaths?: boolean
  showDiamonds?: boolean
  showMarkings?: boolean
  className?: string
}

export function ShotDiagram({
  shot,
  orientation = 'landscape',
  clothColor,
  railColor,
  showAim = false,
  showZone = true,
  showPaths = true,
  showDiamonds = true,
  showMarkings = true,
  className,
}: ShotDiagramProps) {
  return (
    <TableSvg
      orientation={orientation}
      clothColor={clothColor}
      railColor={railColor}
      markings={{ diamonds: showDiamonds, headString: showMarkings, spots: showMarkings }}
      className={className}
    >
      {showZone && <TargetZoneLayer zone={shot.scoring.targetZone} />}
      {showZone && <AvoidZoneLayer zone={shot.scoring.avoidZone} />}
      {showZone && <FieldLayer fields={shot.fields} />}
      {showZone && <SpinMarkLayer at={shot.spinMark} spin={shot.attributes.spin} />}
      {showPaths && <PathLayer paths={shot.paths} balls={shot.balls} />}
      {showAim && <AimLayer shot={shot} />}
      <BallLayer balls={shot.balls} />
    </TableSvg>
  )
}
