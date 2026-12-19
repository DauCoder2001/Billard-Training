/** Ein Workout am Stueck durchlaufen. */

import { useCallback, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useActivePlayer } from '@/app/store'
import { useLeaveGuard } from '@/app/useLeaveGuard'
import { useShots, useWorkout } from '@/data/hooks'
import { sfaOf } from '@/data/seed/workouts'
import { storageErrorText } from '@/data/errors'
import { finishSession, startSession } from '@/data/repositories/sessions'
import { isScorable, proficiencyFor, shotMode } from '@/domain/scoring'
import { plural, prozent } from '@/domain/text'
import type { Attempt, Session } from '@/domain/types'
import { useDialogs } from '@/ui/Dialogs'
import { ProficiencyBadge, Stat } from '@/ui/bits'
import { TrainerView } from '@/features/training/TrainerView'

export function WorkoutRunPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dialogs = useDialogs()
  const workout = useWorkout(id)
  const shots = useShots()
  const player = useActivePlayer()
  const [params] = useSearchParams()

  const [step, setStep] = useState(0)
  const [done, setDone] = useState<Session[]>([])

  // Jedes Workout laesst sich ganz oder Uebung fuer Uebung spielen
  // (?uebung=3); bei einem SFA-Teil zaehlt die Nummer der Uebung, sonst
  // ihre Stelle im Workout - die Wertung nimmt ohnehin den letzten Termin jeder
  // Uebung, egal an welchem Tag. Jeder Schritt kennt dann seine Uebung,
  // damit die Kopfzeile "Übung 03 · Teil 1 von 2" sagen kann.
  const sfa = sfaOf(id)
  const nurUebung = Number(params.get('uebung')) || null
  const entries = useMemo(() => {
    if (!workout || !shots) return []
    const roh = sfa
      ? sfa.exercises
          .filter((e) => nurUebung === null || e.nr === nurUebung)
          .flatMap((e) =>
            e.parts.map((p, i) => ({
              ...p,
              label:
                `Übung ${String(e.nr).padStart(2, '0')}` +
                (e.parts.length > 1 ? ` · Teil ${i + 1} von ${e.parts.length}` : ''),
              // Der Zielwert gehoert zur Uebung, nicht zum Stoss: dieselbe
              // Uebung kann in einem anderen SFA-Teil anders zaehlen.
              target: e.target as number | undefined,
              teile: e.parts.length,
            })),
          )
      : workout.entries
          .map((e, i) => ({
            ...e,
            // Einzeln gestartet (?uebung=2): die Kopfzeile sagt, welche es ist.
            label: nurUebung === null ? '' : `Übung ${i + 1} von ${workout.entries.length}`,
            target: undefined as number | undefined,
            teile: 1,
            nr: i + 1,
          }))
          .filter((e) => nurUebung === null || e.nr === nurUebung)
    return roh.filter((e) => shots.some((s) => s.id === e.shotId))
  }, [workout, shots, sfa, nurUebung])

  // Der Stand des Trainers, gemeldet von unten.
  const erfasst = useRef(0)
  const meldeStand = useCallback((n: number) => {
    erfasst.current = n
  }, [])

  // Nachgefragt wird nur, wenn etwas verloren ginge: ein erfasster Versuch
  // oder Durchgang der laufenden Uebung (0.133.0). Ohne ihn fuehrt Zurueck
  // ohne Rueckfrage in die Uebersicht - beendete Uebungen sind ohnehin
  // gespeichert. Auf der Schlussuebersicht steht nichts mehr offen.
  useLeaveGuard(
    useCallback(() => {
      if (entries.length === 0 || step >= entries.length) return null
      const n = erfasst.current
      if (n === 0) return null
      // Bei einer zaehlenden Uebung ist jeder erfasste Eintrag ein Durchgang.
      const shot = shots?.find((s) => s.id === entries[step]?.shotId)
      const gezaehlt = shot !== undefined && shotMode(shot) === 'count'
      return {
        title: 'Workout abbrechen?',
        message: `${
          gezaehlt
            ? plural(n, 'erfasster Durchgang dieser Übung wird', 'erfasste Durchgänge dieser Übung werden')
            : plural(n, 'erfasster Versuch dieser Übung wird', 'erfasste Versuche dieser Übung werden')
        } verworfen. Bereits beendete Übungen bleiben gespeichert.`,
        confirmLabel: 'Abbrechen',
        cancelLabel: 'Fortsetzen',
        danger: true,
      }
    }, [entries, shots, step]),
  )

  if (!workout || !shots || !player) {
    return (
      <div className="page">
        <p className="muted">Wird geladen …</p>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="page stack">
        <h1>{workout.name}</h1>
        <p className="muted">Dieses Workout enthält keine vorhandenen Übungen mehr.</p>
        <button className="btn" onClick={() => navigate('/workouts')}>
          Zurück
        </button>
      </div>
    )
  }

  // Ein SFA-Teil hat seine eigene Ergebnisseite: Gesamtwertung, Abzeichen
  // und Fieberkurve stehen dort, nicht in der allgemeinen Uebersicht.
  if (step >= entries.length && sfa) {
    return <Navigate to={`/workout/${workout.id}/sfa`} replace />
  }

  // Alle Abschnitte erledigt: Uebersicht ueber das ganze Workout.
  if (step >= entries.length) {
    const total = done.reduce((a, s) => a + s.score, 0) / Math.max(done.length, 1)
    // Erfasste Eintraege, getrennt nach Versuchen und Durchgaengen.
    const zaehlt = (s: Session) => {
      const shot = shots.find((x) => x.id === s.shotId)
      return shot !== undefined && shotMode(shot) === 'count'
    }
    const durchgaenge = done.filter(zaehlt).reduce((a, s) => a + s.results.length, 0)
    const versuche = done.reduce((a, s) => a + s.results.length, 0) - durchgaenge
    return (
      <div className="page stack">
        <div className="page__head">
          <div>
            <span className="tiny">Workout beendet</span>
            <h1>{workout.name}</h1>
          </div>
          <ProficiencyBadge value={proficiencyFor(total)} />
        </div>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
          <Stat label="Mittel" value={prozent(total)} />
          <Stat label="Übungen" value={done.length} />
          {(versuche > 0 || durchgaenge === 0) && <Stat label="Versuche" value={versuche} />}
          {durchgaenge > 0 && <Stat label="Durchgänge" value={durchgaenge} />}
        </div>

        <div className="card stack">
          <h3>Übungen</h3>
          {done.map((session, i) => (
            <div key={session.id} className="row">
              <span style={{ flex: 1 }}>
                {i + 1}. {shots.find((s) => s.id === session.shotId)?.name}
              </span>
              <strong>{prozent(session.score)}</strong>
              <ProficiencyBadge value={session.proficiency} />
            </div>
          ))}
        </div>

        <div className="row">
          <button
            className="btn btn--primary"
            onClick={() => {
              setDone([])
              setStep(0)
            }}
          >
            Nochmal
          </button>
          <button className="btn" onClick={() => navigate('/workouts')}>
            Zu den Workouts
          </button>
          <button className="btn" onClick={() => navigate('/stats')}>
            Zur Statistik
          </button>
        </div>
      </div>
    )
  }

  const entry = entries[step]
  const shot = shots.find((s) => s.id === entry.shotId)
  if (!shot) return null

  const complete = async (results: Attempt[]) => {
    const session = startSession(shot, player.id, 'custom', entry.attempts, workout.id)
    const finished = await finishSession(session, shot, results)
    setDone((d) => [...d, finished])
    // Der Abschnitt steht in der Datenbank; es gibt nichts mehr zu verwerfen.
    // Sonst traegt der Zaehler seinen Stand in einen Abschnitt hinueber, in
    // dem die Erfassung gar nicht erst aufgebaut wird.
    erfasst.current = 0
    setStep((s) => s + 1)
  }

  // Die Rueckfrage stellt der Waechter - hier bleibt nur der Weg.
  const quit = () => navigate(sfa ? `/workout/${workout.id}/sfa` : '/workouts')

  // Ein Abschnitt ohne Massstab (kein Objektball, keine Zielzone) wird nicht
  // stillschweigend uebersprungen: sonst stuende im Ergebnis ein Abschnitt
  // weniger, ohne dass jemand wuesste, warum.
  if (!isScorable(shot)) {
    return (
      <div className="page stack">
        <h1>Übung {step + 1} lässt sich nicht bewerten</h1>
        <p className="muted">
          „{shot.name}" hat weder eine Objektkugel noch eine Zielzone. Ohne Objektkugel
          gibt es nichts einzulochen, ohne Zielzone nichts zu messen. Im Baukasten lässt
          sich das nachholen; die übrigen Übungen sind davon nicht betroffen.
        </p>
        <div className="row">
          <button className="btn btn--primary" onClick={() => setStep((s) => s + 1)}>
            Übung überspringen
          </button>
          <button className="btn" onClick={quit}>
            Abbrechen
          </button>
        </div>
      </div>
    )
  }

  return (
    <TrainerView
      key={`${shot.id}-${step}`}
      shot={shot}
      planned={entry.attempts}
      target={entry.target}
      teile={entry.teile}
      subtitle={entry.label || `Workout ${step + 1} von ${entries.length}`}
      onQuit={quit}
      onProgress={meldeStand}
      onComplete={complete}
      onError={(err) => dialogs.toast(`Nicht gespeichert: ${storageErrorText(err)}`, 'error')}
    />
  )
}
