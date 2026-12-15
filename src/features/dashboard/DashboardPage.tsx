import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useActivePlayer, useApp } from '@/app/store'
import { ShotDiagram } from '@/components/table/ShotDiagram'
import { usePlayers, useSessions, useShots } from '@/data/hooks'
import { recommend } from '@/domain/coach'
import { evaluateAchievements } from '@/domain/achievements'
import { overallRating, rankedSkills } from '@/domain/skills'
import { SKILL_LABELS, formatAttempts } from '@/domain/types'
import { shotMode } from '@/domain/scoring'
import { Bars } from '@/features/stats/charts'
import { EmptyState, Stat } from '@/ui/bits'
import { useDialogs } from '@/ui/Dialogs'

const DAY = 24 * 60 * 60 * 1000

export function DashboardPage() {
  const navigate = useNavigate()
  const player = useActivePlayer()
  const players = usePlayers() ?? []
  const setActivePlayer = useApp((s) => s.setActivePlayer)
  const dialogs = useDialogs()
  const settings = useApp((s) => s.settings)
  const shots = useShots()
  const sessions = useSessions(player?.id ?? null)

  // Der Profilwechsel wird gespeichert. Lehnt der Browserspeicher ab, bliebe
  // sonst einfach das alte Profil stehen, ohne dass jemand erfaehrt, warum.
  const spielerWaehlen = async (id: string) => {
    const fehler = await setActivePlayer(id)
    if (fehler) dialogs.toast(`Nicht gespeichert: ${fehler}`, 'error')
  }

  const recommendations = useMemo(() => {
    if (!player || !shots || !sessions) return []
    return recommend({ shots, sessions, player }, 4)
  }, [player, shots, sessions])

  const finished = useMemo(
    () => (sessions ?? []).filter((s) => s.finishedAt !== null),
    [sessions],
  )

  // Die Uhr beim Rendern zu lesen ist hier gewollt: "in den letzten 7 Tagen"
  // soll bei jedem Rendern stimmen, nicht ab dem Aufbau der Seite feststehen.
  // eslint-disable-next-line react-hooks/purity -- siehe oben
  const lastWeek = finished.filter((s) => (s.finishedAt ?? 0) > Date.now() - 7 * DAY)
  const attemptsWeek = lastWeek.reduce((a, s) => a + s.results.length, 0)
  const rating = player ? overallRating(player.skillRatings) : 0

  const weakest = useMemo(() => {
    if (!player) return []
    return rankedSkills(player.skillRatings)
      .slice(0, 5)
      .map((e) => ({
        label: SKILL_LABELS[e.skill],
        value: e.rating,
        hint: e.practiced ? undefined : 'noch nie trainiert',
      }))
  }, [player])

  const unlocked = useMemo(() => {
    if (!player || !shots || !sessions) return 0
    return evaluateAchievements({ player, shots, sessions }).filter((a) => a.unlocked).length
  }, [player, shots, sessions])

  return (
    <div className="page stack">
      <div className="page__head">
        <div>
          <h1>Start</h1>
          <p className="page__sub">
            {player ? `Profil: ${player.name}` : 'Kein Spielerprofil vorhanden'}
          </p>
        </div>
        {players.length > 1 && (
          <div className="row row--tight">
            {players.map((p) => (
              <button
                key={p.id}
                className={`chip${p.id === player?.id ? ' is-on' : ''}`}
                onClick={() => void spielerWaehlen(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
        <Stat label="Gesamtniveau" value={rating.toFixed(0)} hint="Mittel über alle Fähigkeiten" />
        <Stat label="Einheiten" value={finished.length} hint={`${lastWeek.length} in den letzten 7 Tagen`} />
        <Stat label="Versuche diese Woche" value={attemptsWeek} />
        <Stat label="Erfolge" value={unlocked} hint="freigeschaltet" />
      </div>

      <section className="stack">
        <div className="row">
          <h2>Der Coach empfiehlt</h2>
          <span className="spacer" />
          <Link className="btn btn--sm btn--ghost" to="/library">
            Alle Übungen
          </Link>
        </div>

        {recommendations.length === 0 ? (
          <EmptyState title="Noch keine Empfehlungen">
            <span className="small muted">Erst ein paar Einheiten trainieren.</span>
          </EmptyState>
        ) : (
          <div className="grid">
            {recommendations.map((rec, i) => (
              <div key={rec.shot.id} className="card stack" style={{ gap: 10 }}>
                <Link to={`/shot/${rec.shot.id}`} style={{ display: 'block' }}>
                  <ShotDiagram
                    shot={rec.shot}
                    clothColor={settings.clothColor}
                    railColor={settings.railColor}
                    showDiamonds={false}
                    showMarkings={false}
                  />
                </Link>
                <strong>{rec.shot.name}</strong>
                <span className="small muted">{rec.reason}</span>
                {/* Bernstein nur fuer die erste Empfehlung: eine Hauptaktion je Abschnitt. */}
                <button
                  className={i === 0 ? 'btn btn--sm btn--primary' : 'btn btn--sm'}
                  onClick={() =>
                    navigate(
                      `/train/${rec.shot.id}?format=quick&attempts=${formatAttempts('quick', shotMode(rec.shot) === 'count')}`,
                    )
                  }
                >
                  Kurze Einheit
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card stack">
        <h2>Schwächste Fähigkeiten</h2>
        <Bars items={weakest} unit="" />
        <Link className="btn btn--sm btn--ghost" to="/stats">
          Zur Statistik
        </Link>
      </section>
    </div>
  )
}
