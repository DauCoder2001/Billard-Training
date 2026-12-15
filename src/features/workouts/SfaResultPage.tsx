/** Die Ergebnisseite eines SFA-Teils: Gesamtwertung, Abzeichen, die zehn
 *  Uebungen und die Fieberkurve der gewaehlten Uebung.
 *
 *  Gerechnet wird in domain/sfa.ts; hier wird nur gezeichnet. */

import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useActivePlayer } from '@/app/store'
import { useSessions, useShots } from '@/data/hooks'
import { builtinWorkout } from '@/data/seed/workouts'
import { countMax } from '@/domain/scoring'
import {
  SFA_BADGES,
  SFA_EXERCISES,
  exerciseMaxPoints,
  feverCurve,
  levelMaxPoints,
  levelResult,
  sfaSessions,
} from '@/domain/sfa'
import type { SfaBadge, SfaExercise, SfaExerciseResult, SfaLevelNr, SfaTermin } from '@/domain/sfa'
import { dezimal as dez, prozent, zielStellen, zielwert } from '@/domain/text'
import { EmptyState } from '@/ui/bits'

/** Zahlen mit Komma, wie auf dem Papierbogen. */
function nummer(nr: number): string {
  return String(nr).padStart(2, '0')
}

function datum(ms: number): string {
  return new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
}

export function SfaResultPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const player = useActivePlayer()
  const sessions = useSessions(player?.id ?? null)
  const shots = useShots()
  const workout = id ? builtinWorkout(id) : undefined
  const sfa = workout?.sfa

  const eigene = useMemo(
    () => (sessions && workout ? sfaSessions(sessions, workout.id) : []),
    [sessions, workout],
  )
  const ergebnis = useMemo(() => (sfa ? levelResult(sfa, eigene) : null), [sfa, eigene])
  const [gewaehlt, setGewaehlt] = useState<number | null>(null)

  if (!workout || !sfa) {
    return (
      <div className="page stack">
        <EmptyState title="Kein SFA-Teil">
          Diese Seite gibt es nur für die vier SFA-Teile.
        </EmptyState>
        <button className="btn" onClick={() => navigate('/workouts')}>
          Zu den Workouts
        </button>
      </div>
    )
  }

  // Ohne Spieler liefert useSessions sofort eine leere Liste - die Seite
  // zeigte dann kurz 0 Punkte, bevor die echten Einheiten da sind.
  if (!player || !sessions || !shots || !ergebnis) {
    return (
      <div className="page">
        <p className="muted">Wird geladen …</p>
      </div>
    )
  }

  const kopf = (
    <div className="page__head">
      <div>
        <span className="tiny">Ergebnis</span>
        <h1>{workout.name}</h1>
        <p className="page__sub">Es zählt jeweils, wie du die Übung zuletzt gespielt hast.</p>
      </div>
    </div>
  )

  if (sfa.exercises.length === 0) {
    return (
      <div className="page stack">
        {kopf}
        <EmptyState title="Die Übungen folgen">
          Sobald die zehn Übungen dieses Teils eingetragen sind, steht hier die Wertung.
        </EmptyState>
        <button className="btn" onClick={() => navigate('/workouts')}>
          Zu den Workouts
        </button>
      </div>
    )
  }

  // Hoechstzahl je Durchgang einer Teiluebung, aus der Sammlung.
  const maxOf = (shotId: string) => {
    const s = shots.find((x) => x.id === shotId)
    return s ? countMax(s.scoring) : undefined
  }
  const hoechst = levelMaxPoints(sfa, maxOf)

  const maxVon = (e: SfaExercise) =>
    Math.max(
      ...e.parts.map((p) => {
        const s = shots.find((x) => x.id === p.shotId)
        return s ? countMax(s.scoring) : e.target
      }),
    )
  const auswahl =
    sfa.exercises.find((e) => e.nr === gewaehlt) ??
    ergebnis.exercises.find((r) => r.playedAt !== null)?.exercise ??
    sfa.exercises[0]
  const zeilen = Array.from({ length: SFA_EXERCISES }, (_, i) => {
    const nr = i + 1
    return { nr, r: ergebnis.exercises.find((x) => x.exercise.nr === nr) ?? null }
  })

  return (
    <div className="page stack">
      {kopf}

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        <div className="card card--flat">
          <div className="tiny">Gesamtwertung</div>
          <div className="sfa__total">
            <strong>{ergebnis.total.toLocaleString('de-DE')}</strong>
            <span className="muted">/ 1.000 Punkte</span>
          </div>
          <div className="small muted">
            {ergebnis.played} von {SFA_EXERCISES} Übungen gespielt
            {hoechst !== null && ` · höchstens ${hoechst.toLocaleString('de-DE')} möglich`}
          </div>
        </div>
        <div className="card card--flat sfa__badge-card">
          <Medaille badge={ergebnis.badge} level={sfa.level} />
          <div>
            <div className="tiny">Abzeichen</div>
            <div className="sfa__badge-name">{ergebnis.badge?.name ?? 'Noch keins'}</div>
            <div className="small muted">
              {ergebnis.badge
                ? `${ergebnis.badge.note} · ab ${ergebnis.badge.from} Punkten`
                : `das erste gibt es ab ${SFA_BADGES[sfa.level][0].from} Punkten`}
            </div>
          </div>
        </div>
      </div>

      <Leiter level={sfa.level} total={ergebnis.total} />

      <div className="card stack" style={{ gap: 0 }}>
        {zeilen.map(({ nr, r }) => (
          <Zeile
            key={nr}
            nr={nr}
            r={r}
            max={r ? exerciseMaxPoints(r.exercise, maxOf) : null}
            aktiv={r !== null && r.exercise.nr === auswahl.nr}
            onWaehlen={() => setGewaehlt(nr)}
            onSpielen={() => navigate(`/workout/${workout.id}/run?uebung=${nr}`)}
          />
        ))}
        <div className="sfa__sum">
          <span>Summe</span>
          <span>
            <strong>{ergebnis.total.toLocaleString('de-DE')}</strong>
            {hoechst !== null && (
              <span className="small muted"> von höchstens {hoechst.toLocaleString('de-DE')}</span>
            )}
          </span>
        </div>
      </div>

      <Fieberkurve
        exercise={auswahl}
        max={maxVon(auswahl)}
        termine={feverCurve(auswahl, eigene)}
      />

      <div className="row">
        <button
          className="btn btn--primary"
          onClick={() => navigate(`/workout/${workout.id}/run`)}
        >
          Teil starten
        </button>
        <button className="btn" onClick={() => navigate('/workouts')}>
          Zu den Workouts
        </button>
      </div>
    </div>
  )
}

/** Das Abzeichen als Scheibe; zweifarbig je zur Haelfte. */
function Medaille({ badge, level }: { badge: SfaBadge | null; level: SfaLevelNr }) {
  const [a, b] = badge ? badge.colors : ['var(--surface-3)']
  return (
    <svg viewBox="0 0 40 40" width={56} height={56} role="img" aria-label={badge ? `Abzeichen ${badge.name}` : 'Noch kein Abzeichen'}>
      <circle cx={20} cy={20} r={18} fill={a} stroke="var(--line)" strokeWidth={2} />
      {b && <path d="M 20 2 A 18 18 0 0 1 20 38 Z" fill={b} />}
      <circle cx={20} cy={20} r={10} fill="var(--surface)" />
      <text x={20} y={24} textAnchor="middle" fontSize={10} fill="var(--text)">
        S{level}
      </text>
    </svg>
  )
}

/** Wo der Spieler zwischen den Abzeichen seines Levels steht. */
function Leiter({ level, total }: { level: SfaLevelNr; total: number }) {
  const stufen = SFA_BADGES[level]
  const ende = 1000
  const pos = (p: number) => `${(Math.min(p, ende) / ende) * 100}%`
  return (
    <div className="card card--flat stack" style={{ gap: 6 }}>
      <div className="tiny">Abzeichen in diesem Teil</div>
      <div className="sfa__ladder">
        <div className="sfa__ladder-step sfa__ladder-step--none" style={{ width: pos(stufen[0].from) }}>
          noch keins
        </div>
        {stufen.map((b, i) => {
          const bis = stufen[i + 1]?.from ?? ende
          const [c1, c2] = b.colors
          return (
            <div
              key={b.name}
              className="sfa__ladder-step"
              style={{
                width: `${((bis - b.from) / ende) * 100}%`,
                background: c2
                  ? `repeating-linear-gradient(90deg, ${c1} 0 8px, ${c2} 8px 16px)`
                  : c1,
              }}
            >
              <span>{b.name}</span>
            </div>
          )
        })}
        <div className="sfa__ladder-mark" style={{ left: pos(total) }} aria-hidden="true" />
      </div>
      <div className="sfa__ladder-axis small muted">
        <span>0</span>
        {stufen.map((b) => (
          <span key={b.name} style={{ left: pos(b.from) }}>
            {b.from}
          </span>
        ))}
        <span style={{ left: '100%' }}>1.000+</span>
      </div>
      {/* Auf schmalen Schirmen passen die Namen nicht in die Stufen
          (Dunkelgruen, Schwarz-Weiss, die drei 150er-Stufen von Teil 3):
          dort stehen sie hier darunter. */}
      <ul className="sfa__ladder-legend small">
        {stufen.map((b) => (
          <li key={b.name}>
            <i
              style={{
                background: b.colors[1]
                  ? `linear-gradient(90deg, ${b.colors[0]} 50%, ${b.colors[1]} 50%)`
                  : b.colors[0],
              }}
            />
            {b.name} ab {b.from.toLocaleString('de-DE')}
          </li>
        ))}
      </ul>
      <span className="small muted">
        Du stehst bei {total.toLocaleString('de-DE')} Punkten.
      </span>
    </div>
  )
}

function Zeile({
  nr,
  r,
  max,
  aktiv,
  onWaehlen,
  onSpielen,
}: {
  nr: number
  r: SfaExerciseResult | null
  /** Die hoechsten Punkte dieser Uebung, oder null, wenn unbekannt. */
  max: number | null
  aktiv: boolean
  onWaehlen: () => void
  onSpielen: () => void
}) {
  if (!r) {
    return (
      <div className="sfa__row">
        <span className="muted">Übung {nummer(nr)} · folgt</span>
        <span />
        <span className="sfa__points muted">–</span>
        <span />
      </div>
    )
  }
  const e = r.exercise
  // Der Balken reicht bis 133 Prozent, der Strich steht bei 100.
  const voll = 400 / 3
  const farbe =
    r.points >= 100 ? 'var(--ok)' : r.points >= 80 ? 'var(--warn)' : 'var(--danger)'
  return (
    <div className={`sfa__row${aktiv ? ' is-active' : ''}`}>
      <button className="sfa__name" onClick={onWaehlen} aria-pressed={aktiv}>
        <span>
          Übung {nummer(e.nr)} · {e.name}
          {e.parts.length > 1 && <span className="muted"> · {e.parts.length} Teile</span>}
        </span>
        <span className="small muted">
          {r.average === null
            ? 'noch nicht gespielt'
            : `Mittel ${dez(r.average, zielStellen(e.target))} / ${zielwert(e.target)}${r.playedAt ? ` · ${datum(r.playedAt)}` : ''}${r.missing === 0 ? '' : r.missing === 1 ? ' · ein Teil fehlt' : ` · ${r.missing} Teile fehlen`}`}
          {max !== null && ` · höchstens ${max} Punkte`}
        </span>
      </button>
      <div className="sfa__bar" aria-hidden="true">
        <div style={{ width: `${(Math.min(r.points, voll) / voll) * 100}%`, background: farbe }} />
        <span style={{ left: `${(100 / voll) * 100}%` }} />
      </div>
      <strong className="sfa__points">{r.points}</strong>
      <button className="btn btn--sm" onClick={onSpielen}>
        Spielen
      </button>
    </div>
  )
}

/** Verlauf einer Uebung: Schnitt je Termin, mit den Linien bei 100 und 80 Prozent. */
function Fieberkurve({
  exercise,
  max,
  termine,
}: {
  exercise: SfaExercise
  max: number
  termine: SfaTermin[]
}) {
  const sichtbar = termine.slice(-12)
  const w = 320
  const h = 150
  const links = 30
  const unten = 18
  const x = (i: number) =>
    links + (sichtbar.length > 1 ? (i / (sichtbar.length - 1)) * (w - links - 10) : (w - links - 10) / 2)
  const y = (v: number) => 6 + (1 - Math.min(v, max) / max) * (h - unten - 6)
  const ziel = exercise.target
  const achtzig = ziel * 0.8
  const teile = exercise.parts.length
  const durchgaenge = exercise.parts.reduce((a, p) => a + p.attempts, 0)
  const tabelle = sichtbar.slice(-8)
  const zeilen = Math.max(0, ...tabelle.map((t) => t.hits.length))

  return (
    <div className="card stack">
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
        <h3 style={{ flex: 1 }}>
          Übung {nummer(exercise.nr)} · {exercise.name} · Fieberkurve
        </h3>
        <span className="small muted">
          Zielwert {zielwert(ziel)} · höchstens {dez(max)} je Durchgang ·{' '}
          {teile > 1 ? `${teile} Teile, ` : ''}
          {durchgaenge} Durchgänge
        </span>
      </div>
      {sichtbar.length === 0 ? (
        <p className="small muted">Noch nicht gespielt. Nach dem ersten Spiel erscheint hier die Kurve.</p>
      ) : (
        <>
          <div className="sfa__legend small muted">
            <span><i style={{ background: 'var(--accent)' }} />Mittel an jedem Spieltag</span>
            <span><i style={{ background: 'var(--ok)' }} />100 % ({zielwert(ziel)})</span>
            <span><i className="is-dashed" />{prozent(80)} ({dez(achtzig)})</span>
          </div>
          <svg
            viewBox={`0 0 ${w} ${h}`}
            width="100%"
            role="img"
            aria-label={`Fieberkurve, ${sichtbar.length} Spieltage, zuletzt Mittel ${dez(sichtbar[sichtbar.length - 1].average)}`}
          >
            {Array.from({ length: 6 }, (_, i) => (max * i) / 5).map((v) => (
              <g key={v}>
                <line x1={links} x2={w - 4} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={0.5} />
                <text x={links - 4} y={y(v) + 3} textAnchor="end" fontSize={8} fill="var(--muted)">
                  {dez(v)}
                </text>
              </g>
            ))}
            <line x1={links} x2={w - 4} y1={y(ziel)} y2={y(ziel)} stroke="var(--ok)" strokeWidth={1.6} />
            <line
              x1={links}
              x2={w - 4}
              y1={y(achtzig)}
              y2={y(achtzig)}
              stroke="var(--warn)"
              strokeWidth={1.6}
              strokeDasharray="5 3"
            />
            {sichtbar.length > 1 && (
              <polyline
                points={sichtbar.map((t, i) => `${x(i)},${y(t.average)}`).join(' ')}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
            )}
            {sichtbar.map((t, i) => (
              <g key={t.day}>
                <circle cx={x(i)} cy={y(t.average)} r={2.8} fill="var(--accent)">
                  <title>{`${datum(t.day)}: Mittel ${dez(t.average)}`}</title>
                </circle>
                <text x={x(i)} y={h - 4} textAnchor="middle" fontSize={8} fill="var(--muted)">
                  {datum(t.day)}
                </text>
              </g>
            ))}
          </svg>
          <div className="sfa__table-wrap">
            <table className="sfa__table">
              <thead>
                <tr>
                  <th scope="row">Datum</th>
                  {tabelle.map((t) => (
                    <th key={t.day} scope="col">{datum(t.day)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: zeilen }, (_, k) => (
                  <tr key={k}>
                    <th scope="row">Durchgang {k + 1}</th>
                    {tabelle.map((t) => (
                      <td key={t.day}>{t.hits[k] ?? ''}</td>
                    ))}
                  </tr>
                ))}
                <tr className="sfa__table-avg">
                  <th scope="row">Mittel</th>
                  {tabelle.map((t) => (
                    <td key={t.day}>{dez(t.average)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
