/** Angaben zum gewaehlten Zielfeld oder Ball, direkt unter dem Tisch.
 *
 *  Erscheint nur, wenn es zur Auswahl etwas einzustellen gibt: beim
 *  Zielfeld Beschriftung und Groesse, beim Ball der Abstand zur Bande. */

import { TABLE } from '@/domain/geometry'
import { clampField, useBuilder } from './store'

/** Ein Diamant in Zoll - die Einheit, in der Felder angegeben werden. */
const DIAMANT = TABLE.length / 8

function diamanten(zoll: number): number {
  return Math.round((zoll / DIAMANT) * 4) / 4
}

export function SelectionBar() {
  const shot = useBuilder((s) => s.shot)
  const selectedFieldId = useBuilder((s) => s.selectedFieldId)
  const selectedBallId = useBuilder((s) => s.selectedBallId)
  const mode = useBuilder((s) => s.mode)
  const { change, apply, beginChange, setRailGap } = useBuilder.getState()

  if (mode !== 'select') return null

  const feld = shot.fields?.find((f) => f.id === selectedFieldId)
  if (feld) {
    const setze = (teil: { w?: number; h?: number }) =>
      change((s) => ({
        ...s,
        fields: (s.fields ?? []).map((f) => (f.id === feld.id ? clampField({ ...f, ...teil }) : f)),
      }))
    return (
      <div className="builder__selection" role="group" aria-label="Zielfeld">
        <span className="tiny">Zielfeld</span>
        <label className="builder__selection-field">
          <span className="small muted">Beschriftung</span>
          <input
            className="input"
            value={feld.label}
            maxLength={40}
            placeholder="z. B. Speed 1"
            onFocus={beginChange}
            onChange={(e) =>
              apply((s) => ({
                ...s,
                fields: (s.fields ?? []).map((f) =>
                  f.id === feld.id ? { ...f, label: e.target.value } : f,
                ),
              }))
            }
          />
        </label>
        <label className="builder__selection-field">
          <span className="small muted">Breite in Diamanten</span>
          <input
            className="input"
            type="number"
            min={0.25}
            max={8}
            step={0.25}
            value={diamanten(feld.w)}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (v > 0) setze({ w: v * DIAMANT })
            }}
          />
        </label>
        <label className="builder__selection-field">
          <span className="small muted">Tiefe in Diamanten</span>
          <input
            className="input"
            type="number"
            min={0.25}
            max={4}
            step={0.25}
            value={diamanten(feld.h)}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (v > 0) setze({ h: v * DIAMANT })
            }}
          />
        </label>
        <span className="small muted">Verschieben: Feld ziehen. Entfernen: Entf-Taste.</span>
      </div>
    )
  }

  const ball = shot.balls.find((b) => b.id === selectedBallId)
  if (ball && ball.kind !== 'ghost') {
    const n = ball.railGap ?? 0
    return (
      <div className="builder__selection" role="group" aria-label="Abstand zur Bande">
        <span className="tiny">
          {ball.kind === 'cue'
            ? ball.mark
              ? `Weiße ${ball.mark}`
              : 'Weiße'
            : `Kugel ${ball.number ?? ''}`}
        </span>
        <span className="small muted">Abstand zur Bande</span>
        <div className="row row--tight">
          {[0, 1, 2, 3].map((k) => (
            <button
              key={k}
              className={`btn btn--sm${n === k ? ' is-on' : ''}`}
              aria-pressed={n === k}
              onClick={() => setRailGap(ball.id, k)}
            >
              {k === 0 ? 'frei' : k === 1 ? '1 Kugel' : `${k} Kugeln`}
            </button>
          ))}
        </div>
        <span className="small muted">
          Legt die Kugel so weit an die nächste Bande und zeichnet die Kugeln dazwischen gestrichelt.
        </span>
      </div>
    )
  }

  return null
}
