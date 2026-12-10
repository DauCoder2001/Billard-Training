/** Die Angaben zum Stoss, aufklappbar unter dem Tischbild. */

import { useRef, useState } from 'react'
import { POCKET_BY_ID } from '@/domain/geometry'
import { countMax, hasObjectBall, orderedThresholds, runTarget } from '@/domain/scoring'
import { computeCutAngle } from '@/domain/shot'
import { SPEED_MAX, SPEED_MIN, SPEED_STEP, speedLabel, speedName } from '@/domain/tempo'
import {
  LEVELS,
  LEVEL_LABELS,
  SHOT_TYPES,
  SHOT_TYPE_LABELS,
  SKILL_LABELS,
  SKILL_TAGS,
} from '@/domain/types'
import type { Level, ScoringMode, Shot, ShotType, SkillTag } from '@/domain/types'
import { useBuilder } from './store'
import { SpinPicker, spinLabel } from './SpinPicker'
import { prozent } from '@/domain/text'

type Tab = 'shot' | 'scoring' | 'coach' | 'advanced'

const TABS: { id: Tab; label: string }[] = [
  { id: 'shot', label: 'Stoß' },
  { id: 'scoring', label: 'Bewertung' },
  { id: 'coach', label: 'Coach' },
  { id: 'advanced', label: 'Erweitert' },
]

const SCORING_LABELS: Record<ScoringMode, string> = {
  pocket: 'Nur Einlochen',
  contact: 'Nur Berührung',
  position: 'Nur Position der Weißen',
  'pocket+position': 'Einlochen und Position',
  'pocket+breakout': 'Einlochen und Cluster öffnen',
  run: 'Serie: Kugeln am Stück',
  count: 'Punkte zählen je Durchgang',
}

export function AttributesPanel() {
  const shot = useBuilder((s) => s.shot)
  const change = useBuilder((s) => s.change)
  const apply = useBuilder((s) => s.apply)
  const beginChange = useBuilder((s) => s.beginChange)
  const [tab, setTab] = useState<Tab>('shot')

  const attrs = shot.attributes
  const scoring = shot.scoring
  const hatObjektball = hasObjectBall(shot)
  const pocket = shot.target.pocketId ? POCKET_BY_ID[shot.target.pocketId] : null

  const setAttr = <K extends keyof typeof attrs>(key: K, value: (typeof attrs)[K]) =>
    apply((s) => ({ ...s, attributes: { ...s.attributes, [key]: value } }))

  /*
   * Getippter Text in die Rueckgaengig-Historie, mit einem Eintrag je
   * Feldbesuch. Je Tastendruck waere die Historie nach einem Satz voll; schon
   * beim Betreten des Feldes anzulegen hiesse, ein blosses Hineinklicken
   * macht den Stoss "geaendert" - daran haengt die Frage beim Verlassen der
   * Seite. Also beim ersten Zeichen.
   */
  const frischImFeld = useRef(true)
  const feldBetreten = () => {
    frischImFeld.current = true
  }
  const tippen = (fn: (shot: Shot) => Shot) => {
    if (frischImFeld.current) {
      beginChange()
      frischImFeld.current = false
    }
    apply(fn)
  }

  const toggleSkill = (skill: SkillTag) =>
    change((s) => ({
      ...s,
      attributes: {
        ...s.attributes,
        skills: s.attributes.skills.includes(skill)
          ? s.attributes.skills.filter((x) => x !== skill)
          : [...s.attributes.skills, skill],
      },
    }))

  return (
    <div className="builder__panel">
      <div className="builder__tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`btn btn--sm${tab === t.id ? ' is-on' : ' btn--ghost'}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="builder__panel-body">
        {tab === 'shot' && (
          <div className="builder__cols">
            <div className="stack">
              <div className="field">
                <label htmlFor="a-type">Stoßart</label>
                <select
                  id="a-type"
                  className="select"
                  value={attrs.shotType}
                  onChange={(e) => change((s) => ({
                    ...s,
                    attributes: { ...s.attributes, shotType: e.target.value as ShotType },
                  }))}
                >
                  {SHOT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {SHOT_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>

              {/*
                * Die Zieltasche in Worten, seit 0.20.6 auch hier. Im Diagramm
                * zeigt sie nur noch der Weg des Objektballs - der Ring um die
                * Tasche fiel mit 0.20.5 weg -, und dieser Weg fehlt einer
                * frisch angelegten Uebung. Gewaehlt wird die Tasche weiter im
                * Diagramm; diese Zeile sagt, was gewaehlt ist.
                */}
              <div className="stack" style={{ gap: 6 }}>
                <span className="tiny">Zieltasche</span>
                <strong>{pocket ? pocket.label : 'Keine gewählt'}</strong>
                <span className="small muted">
                  {pocket
                    ? 'Ein Tippen im Diagramm wählt eine andere.'
                    : 'Tippe im Diagramm auf eine Tasche.'}
                </span>
              </div>

              <div className="field">
                <label htmlFor="a-level">Stufe</label>
                <select
                  id="a-level"
                  className="select"
                  value={shot.level ?? ''}
                  onChange={(e) => change((s) => ({
                    ...s,
                    // Leere Auswahl heisst: keine Stufe. Eine geratene waere
                    // schlechter als keine, denn die Stufe sagt etwas ueber
                    // das Thema aus - das kennt nur, wer die Uebung baut.
                    level: e.target.value === '' ? undefined : (e.target.value as Level),
                  }))}
                >
                  <option value="">Keine Stufe</option>
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      Stufe {l} – {LEVEL_LABELS[l]}
                    </option>
                  ))}
                </select>
                <span className="small muted">
                  Ordnet die Übung in der Sammlung ein. Sie sperrt nichts.
                </span>
              </div>

              <Range
                label={`Schwierigkeit ${attrs.difficulty}`}
                value={attrs.difficulty}
                min={1}
                max={10}
                onStart={beginChange}
                onChange={(v) => setAttr('difficulty', v)}
              />
              <Range
                label={`Tempo ${speedLabel(attrs.speed)} — ${speedName(attrs.speed)}`}
                value={attrs.speed}
                min={SPEED_MIN}
                max={SPEED_MAX}
                step={SPEED_STEP}
                onStart={beginChange}
                onChange={(v) => setAttr('speed', v)}
              />
            </div>

            <div className="stack">
              <span className="tiny">Treffpunkt auf der Weißen</span>
              <div className="row">
                <SpinPicker
                  value={attrs.spin}
                  onStart={beginChange}
                  onChange={(spin) => apply((s) => ({ ...s, attributes: { ...s.attributes, spin } }))}
                />
                <div className="stack" style={{ gap: 4 }}>
                  <strong>{spinLabel(attrs.spin)}</strong>
                  <span className="small muted">
                    hoch {attrs.spin.y.toFixed(2)} / seit {attrs.spin.x.toFixed(2)}
                  </span>
                  <button
                    className="btn btn--sm btn--ghost"
                    onClick={() =>
                      change((s) => ({ ...s, attributes: { ...s.attributes, spin: { x: 0, y: 0 } } }))
                    }
                  >
                    Mittig
                  </button>
                </div>
              </div>

              <div className="stack" style={{ gap: 6 }}>
                <span className="tiny">Schnittwinkel</span>
                <strong>{computeCutAngle(shot).toFixed(1)}°</strong>
                <span className="small muted">
                  Ergibt sich aus der Lage der Weißen und der Objektkugel und daraus, wohin
                  die Objektkugel läuft – beim Bandenball also zur Bande, nicht zur Tasche.
                </span>
              </div>
            </div>

            <div className="stack" style={{ gap: 6 }}>
              <span className="tiny">Fähigkeiten</span>
              <div className="row row--tight">
                {SKILL_TAGS.map((s) => (
                  <button
                    key={s}
                    className={`chip${attrs.skills.includes(s) ? ' is-on' : ''}`}
                    onClick={() => toggleSkill(s)}
                  >
                    {SKILL_LABELS[s]}
                  </button>
                ))}
              </div>
              <span className="small muted">
                Fähigkeiten steuern, welche Bewertungen der Coach fortschreibt.
              </span>
            </div>
          </div>
        )}

        {tab === 'scoring' && (
          <div className="builder__cols">
            <div className="stack">
              <div className="field">
                <label htmlFor="a-mode">Was zählt als Treffer</label>
                <select
                  id="a-mode"
                  className="select"
                  value={scoring.mode}
                  onChange={(e) =>
                    change((s) => ({
                      ...s,
                      scoring: { ...s.scoring, mode: e.target.value as ScoringMode },
                    }))
                  }
                >
                  {(Object.keys(SCORING_LABELS) as ScoringMode[]).map((m) => (
                    <option key={m} value={m}>
                      {SCORING_LABELS[m]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Die Zielmarke gehoert nur zur Serie. Sie steht nicht in
                  jedem Stoss: fehlt sie, gilt die Vorgabe aus scoring.ts -
                  ein Feld mehr in jedem Stoss aenderte den Fingerabdruck
                  jeder mitgelieferten Uebung (seedStamp.ts). */}
              {scoring.mode === 'run' && (
                <>
                  <Range
                    label={`Volle Punktzahl ab ${runTarget(scoring)} Kugeln am Stück`}
                    value={runTarget(scoring)}
                    min={2}
                    max={30}
                    onStart={beginChange}
                    onChange={(runTargetNeu) =>
                      apply((s) => ({
                        ...s,
                        scoring: { ...s.scoring, runTarget: runTargetNeu },
                      }))
                    }
                  />
                  <p className="small muted">
                    Ein Versuch ist ein ganzer Lauf: gespielt wird, bis eine Kugel danebengeht.
                    Gezählt wird, wie viele vorher gefallen sind.
                  </p>
                </>
              )}

              {scoring.mode === 'count' && (
                <>
                  <Range
                    label={`Höchstens ${countMax(scoring)} Punkte je Durchgang`}
                    value={countMax(scoring)}
                    min={1}
                    max={15}
                    onStart={beginChange}
                    onChange={(countMaxNeu) =>
                      apply((s) => ({
                        ...s,
                        scoring: { ...s.scoring, countMax: countMaxNeu },
                      }))
                    }
                  />
                  <p className="small muted">
                    Ein Versuch ist ein Durchgang aus mehreren Stößen. Nach dem Durchgang wird
                    eingetragen, wie viele davon gelungen sind.
                  </p>
                </>
              )}

              {scoring.targetZone ? (
                <>
                  <Range
                    label={`Radius der Zielzone ${scoring.targetZone.r.toFixed(1)} Zoll`}
                    value={scoring.targetZone.r}
                    min={2}
                    max={20}
                    step={0.5}
                    onStart={beginChange}
                    onChange={(r) =>
                      apply((s) => ({
                        ...s,
                        scoring: {
                          ...s.scoring,
                          targetZone: s.scoring.targetZone ? { ...s.scoring.targetZone, r } : null,
                        },
                      }))
                    }
                  />
                  <button
                    className="btn btn--sm"
                    onClick={() =>
                      change((s) => ({ ...s, scoring: { ...s.scoring, targetZone: null } }))
                    }
                  >
                    Zielzone entfernen
                  </button>
                </>
              ) : (
                <p className="small muted">
                  {scoring.mode === 'count'
                    ? 'Beim Zählen wird keine Zone gewertet – die Punkte je Durchgang trägt der Spieler selbst ein.'
                    : scoring.mode === 'run'
                    ? 'Bei der Serie wird keine Zone gewertet – weder Ziel- noch Sperrzone. Die Weiße bleibt innerhalb eines Laufs mehrfach liegen, und keine dieser Lagen ist die eine, an der sich der Versuch misst.'
                    : hatObjektball
                      ? 'Ohne Zielzone zählt nur das Einlochen. Zielzone im Werkzeug links setzen.'
                      : 'Ohne Objektkugel und ohne Zielzone gibt es nichts zu bewerten – das Training nimmt diese Übung nicht an. Zielzone im Werkzeug links setzen.'}
                </p>
              )}

              {scoring.avoidZone ? (
                <>
                  <Range
                    label={`Radius der Sperrzone ${scoring.avoidZone.r.toFixed(1)} Zoll`}
                    value={scoring.avoidZone.r}
                    min={2}
                    max={20}
                    step={0.5}
                    onStart={beginChange}
                    onChange={(r) =>
                      apply((s) => ({
                        ...s,
                        scoring: {
                          ...s.scoring,
                          avoidZone: s.scoring.avoidZone
                            ? { ...s.scoring.avoidZone, r }
                            : undefined,
                        },
                      }))
                    }
                  />
                  <button
                    className="btn btn--sm"
                    onClick={() =>
                      change((s) => ({ ...s, scoring: { ...s.scoring, avoidZone: undefined } }))
                    }
                  >
                    Sperrzone entfernen
                  </button>
                </>
              ) : scoring.mode === 'run' || scoring.mode === 'count' ? null : (
                <p className="small muted">
                  Eine Sperrzone kostet den ganzen Versuch, wenn die Weiße darin liegen bleibt –
                  auch bei gefallener Kugel. Im Werkzeug links setzen.
                </p>
              )}

              <label className="row" style={{ gap: 8 }}>
                <input
                  type="checkbox"
                  checked={scoring.scratchRisk ?? false}
                  onChange={(e) =>
                    change((s) => ({
                      ...s,
                      scoring: { ...s.scoring, scratchRisk: e.target.checked },
                    }))
                  }
                />
                <span className="small">Erhöhtes Kratzerrisiko</span>
              </label>
            </div>

            <div className="stack">
              <span className="tiny">Schwellen für die Einstufung</span>
              {(
                [
                  ['developing', 'Im Aufbau ab'],
                  ['proficient', 'Sicher ab'],
                  ['advanced', 'Fortgeschritten ab'],
                  ['exemplary', 'Meisterlich ab'],
                ] as const
              ).map(([key, label]) => (
                <Range
                  key={key}
                  label={`${label} ${prozent(scoring.thresholds[key])}`}
                  value={scoring.thresholds[key]}
                  min={0}
                  max={100}
                  step={5}
                  onStart={beginChange}
                  onChange={(v) =>
                    apply((s) => ({
                      ...s,
                      scoring: {
                        ...s.scoring,
                        thresholds: orderedThresholds({ ...s.scoring.thresholds, [key]: v }),
                      },
                    }))
                  }
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'coach' && (
          <div className="builder__cols">
            <div className="field">
              <label htmlFor="a-desc">Kurzbeschreibung</label>
              <input
                id="a-desc"
                className="input"
                value={shot.description}
                placeholder="Worum geht es bei dieser Übung?"
                onFocus={feldBetreten}
                onChange={(e) => tippen((s) => ({ ...s, description: e.target.value }))}
              />
            </div>
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label htmlFor="a-notes">Hinweis des Coachs</label>
              <textarea
                id="a-notes"
                className="textarea"
                value={shot.coachNotes}
                placeholder="Worauf soll beim Ueben geachtet werden?"
                onFocus={feldBetreten}
                onChange={(e) => tippen((s) => ({ ...s, coachNotes: e.target.value }))}
              />
            </div>
          </div>
        )}

        {tab === 'advanced' && (
          <div className="builder__cols">
            <div className="stack">
              <Range
                label={`Queue-Erhöhung ${attrs.elevation}°`}
                value={attrs.elevation}
                min={0}
                max={45}
                onStart={beginChange}
                onChange={(v) => setAttr('elevation', v)}
              />
              {pocket && (
                <Range
                  label={`Tasche anschneiden ${shot.target.cheat.toFixed(2)}`}
                  value={shot.target.cheat}
                  min={-1}
                  max={1}
                  step={0.05}
                  onStart={beginChange}
                  onChange={(cheat) => apply((s) => ({ ...s, target: { ...s.target, cheat } }))}
                />
              )}
              <span className="small muted">
                {pocket
                  ? `Zieltasche: ${pocket.label}. Anschneiden verschiebt den Zielpunkt in der Mündung.`
                  : 'Noch keine Zieltasche gewählt. Tippe im Diagramm auf eine Tasche.'}
              </span>
            </div>

            <div className="field">
              <label htmlFor="a-tags">Schlagworte, mit Komma getrennt</label>
              <input
                id="a-tags"
                className="input"
                value={shot.tags.join(', ')}
                onFocus={feldBetreten}
                onChange={(e) =>
                  tippen((s) => ({
                    ...s,
                    tags: e.target.value
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean),
                  }))
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface RangeProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onStart?: () => void
  onChange: (value: number) => void
}

/**
 * Schieberegler, der beim Anfassen einen Historieneintrag anlegt und danach
 * nur noch den Wert ersetzt. Sonst waere die Historie nach einem Zug voll.
 */
function Range({ label, value, min, max, step = 1, onStart, onChange }: RangeProps) {
  return (
    <div className="field">
      <label>{label}</label>
      <input
        className="slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={onStart}
        onKeyDown={onStart}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}
