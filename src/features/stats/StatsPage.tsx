import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useActivePlayer } from '@/app/store'
import { useSessions, useShots } from '@/data/hooks'
import { statsByShot } from '@/domain/coach'
import { pocketCounts, pocketRate, proficiencyFor, scratchRate } from '@/domain/scoring'
import { overallRating, rankedSkills } from '@/domain/skills'
import { SKILL_LABELS, SKILL_TAGS } from '@/domain/types'
import { EmptyState, ProficiencyBadge, Stat } from '@/ui/bits'
import { Bars, SkillRadar, Sparkline } from './charts'
import { prozent } from '@/domain/text'

const DAY = 24 * 60 * 60 * 1000

type Range = 7 | 30 | 0

/**
 * Der Zeitpunkt, von dem aus "7 Tage" und "30 Tage" zurueckgerechnet werden.
 *
 * Die Uhr einfach beim Rechnen zu lesen hiesse: der Zeitraum steht ab dem
 * Aufbau der Seite fest. Wer die Statistik ueber Mitternacht offen laesst,
 * bekommt beim Hinsehen noch das Fenster von gestern. Aufgefrischt wird
 * darum, wenn die Seite wieder in den Blick kommt - das ist genau der
 * Moment, in dem jemand sie erneut liest. Ein Taktgeber im Hintergrund
 * waere Arbeit fuer nichts.
 */
function useNow(): number {
  const [jetzt, setJetzt] = useState(() => Date.now())
  useEffect(() => {
    const auffrischen = () => setJetzt(Date.now())
    window.addEventListener('focus', auffrischen)
    document.addEventListener('visibilitychange', auffrischen)
    return () => {
      window.removeEventListener('focus', auffrischen)
      document.removeEventListener('visibilitychange', auffrischen)
    }
  }, [])
  return jetzt
}

export function StatsPage() {
  const player = useActivePlayer()
  const shots = useShots()
  const sessions = useSessions(player?.id ?? null)
  const [range, setRange] = useState<Range>(30)
  const jetzt = useNow()

  const finished = useMemo(() => {
    const all = (sessions ?? [])
      .filter((s) => s.finishedAt !== null)
      .sort((a, b) => (a.finishedAt ?? 0) - (b.finishedAt ?? 0))
    if (range === 0) return all
    const since = jetzt - range * DAY
    return all.filter((s) => (s.finishedAt ?? 0) >= since)
  }, [sessions, range, jetzt])

  // Dieselbe Auswahl wie die Kennzahlen darueber. Aus allen Einheiten
  // gerechnet standen in einer Ansicht Zahlen aus zwei Zeitraeumen: wer
  // "7 Tage" gewaehlt hatte, las in der Tabelle Einheiten, Letztes, Bestes
  // und Mittel aus einem halben Jahr. statsByShot laesst unfertige Einheiten
  // selbst weg.
  const perShot = useMemo(() => statsByShot(finished), [finished])

  const rows = useMemo(() => {
    if (!shots) return []
    return shots
      .map((shot) => ({ shot, st: perShot.get(shot.id) }))
      .filter((r) => r.st)
      .sort((a, b) => (a.st?.lastScore ?? 0) - (b.st?.lastScore ?? 0))
  }, [shots, perShot])

  const allAttempts = finished.flatMap((s) => s.results)

  // Stoesse ohne Objektball koennen nichts einlochen, und bei einer Safe
  // soll der Ball gerade nicht fallen. Ihre Versuche gehoeren nicht in die
  // Trefferquote, sonst zoege jede Einheit an einem solchen Stoss die Quote
  // ueber alle Stoesse nach unten. Ein geloeschter Stoss laesst sich nicht
  // beurteilen und zaehlt wie bisher mit.
  const einlochbar = useMemo(() => {
    const byId = new Map((shots ?? []).map((s) => [s.id, s]))
    return finished
      .filter((s) => {
        const shot = byId.get(s.shotId)
        return !shot || pocketCounts(shot)
      })
      .flatMap((s) => s.results)
  }, [finished, shots])
  const rating = player ? overallRating(player.skillRatings) : 0
  const skills = player ? rankedSkills(player.skillRatings) : []
  const radar = useMemo(
    () =>
      player
        ? SKILL_TAGS.map((skill) => ({ skill, rating: player.skillRatings[skill] ?? 0 }))
        : [],
    [player],
  )

  if (!player) {
    return (
      <div className="page">
        <h1>Statistik</h1>
        <p className="muted">Kein Spielerprofil vorhanden.</p>
      </div>
    )
  }

  return (
    <div className="page stack">
      <div className="page__head">
        <div>
          <h1>Statistik</h1>
          <p className="page__sub">{player.name}</p>
        </div>
        <div className="row row--tight">
          {(
            [
              [7, '7 Tage'],
              [30, '30 Tage'],
              [0, 'Alles'],
            ] as const
          ).map(([r, label]) => (
            <button
              key={r}
              className={`chip${range === r ? ' is-on' : ''}`}
              onClick={() => setRange(r)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {finished.length === 0 ? (
        <EmptyState title="Noch keine Daten im gewählten Zeitraum">
          <Link className="btn btn--sm" to="/library">
            Eine Einheit trainieren
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
            {/* Das Niveau steht im Profil und kennt keinen Zeitraum. */}
            <Stat label="Gesamtniveau" value={rating.toFixed(0)} hint="über alle Einheiten" />
            <Stat label="Einheiten" value={finished.length} />
            <Stat label="Versuche" value={allAttempts.length} />
            <Stat
              label="Trefferquote"
              value={einlochbar.length ? prozent(pocketRate(einlochbar)) : '–'}
              hint={`Kratzer ${prozent(scratchRate(allAttempts))}`}
            />
          </div>

          <div className="detail">
            <div className="card stack">
              <h2>Ergebnisse im Verlauf</h2>
              <Sparkline values={finished.map((s) => s.score)} />
              <span className="small muted">
                Jeder Punkt eine Einheit, älteste links. Aktuelles Mittel{' '}
                {prozent(finished.reduce((a, s) => a + s.score, 0) / finished.length)}.
              </span>
            </div>

            <div className="card stack" style={{ alignItems: 'center' }}>
              <h2 style={{ alignSelf: 'flex-start' }}>Fähigkeitsprofil</h2>
              <SkillRadar values={radar} />
            </div>
          </div>

          <div className="card stack">
            <h2>Fähigkeiten im Einzelnen</h2>
            <Bars
              items={skills.map((s) => ({
                label: SKILL_LABELS[s.skill],
                value: s.rating,
                hint: s.practiced ? undefined : 'noch nie trainiert',
              }))}
              unit=""
            />
          </div>

          <div className="card stack">
            <h2>Übungen, schwächste zuerst</h2>
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Übung</th>
                    <th>Einheiten</th>
                    <th>Letztes</th>
                    <th>Bestes</th>
                    <th>Mittel</th>
                    <th>Einstufung</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ shot, st }) => (
                    <tr key={shot.id}>
                      <td>
                        <Link to={`/shot/${shot.id}`}>{shot.name}</Link>
                      </td>
                      <td>{st?.sessions}</td>
                      <td>{st?.lastScore != null ? prozent(st.lastScore) : ''}</td>
                      <td>{st?.bestScore != null ? prozent(st.bestScore) : ''}</td>
                      <td>{st?.avgScore != null ? prozent(st.avgScore) : ''}</td>
                      <td>
                        {st?.lastScore != null && (
                          <ProficiencyBadge
                            value={proficiencyFor(st.lastScore, shot.scoring.thresholds)}
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
