import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { storageErrorText } from '@/data/errors'
import { useActivePlayer } from '@/app/store'
import { useSessions, useShots, useWorkouts } from '@/data/hooks'
import { createWorkout, deleteWorkout, saveWorkout } from '@/data/repositories/workouts'
import { shotMode } from '@/domain/scoring'
import { plural, umfang } from '@/domain/text'
import type { Shot, Workout } from '@/domain/types'
import { BUILTIN_WORKOUTS, WORKOUT_GROUPS, sfaOf } from '@/data/seed/workouts'
import { SFA_EXERCISES, levelResult, sfaSessions, type SfaLevelResult } from '@/domain/sfa'
import { EmptyState } from '@/ui/bits'
import { useDialogs } from '@/ui/Dialogs'
import { Modal } from '@/ui/Modal'

export function WorkoutsPage() {
  const workouts = useWorkouts()
  const shots = useShots()
  const dialogs = useDialogs()
  const [editing, setEditing] = useState<Workout | null>(null)
  const player = useActivePlayer()
  const sessions = useSessions(player?.id ?? null)
  const sfaTeile = useMemo(() => BUILTIN_WORKOUTS.filter((w) => w.group === 'sfa'), [])
  // Ein Bernstein-Knopf fuer den ganzen Abschnitt, auch ueber beide Reihen.
  const weitere = useMemo(
    () => mitHervorhebung(BUILTIN_WORKOUTS.filter((w) => w.group !== 'sfa')),
    [],
  )
  // Stand jedes SFA-Teils fuer den aktiven Spieler - dieselbe Rechnung wie
  // auf der Ergebnisseite. Solange Spieler oder Einheiten laden: undefined.
  // Ohne Spieler liefert useSessions sofort eine leere Liste; damit stuende
  // kurz Teil 0 als naechster da, auch wenn er laengst ein Abzeichen hat
  // (Befund 87).
  const sfaStand = useMemo(
    () =>
      !player || sessions === undefined
        ? undefined
        : new Map(
            sfaTeile.flatMap((w) => {
              const level = sfaOf(w.id)
              return level ? [[w.id, levelResult(level, sfaSessions(sessions, w.id))] as const] : []
            }),
          ),
    [player, sessions, sfaTeile],
  )
  const naechster = sfaStand === undefined ? -1 : naechsterSfaTeil(sfaTeile, (id) => sfaStand.get(id))

  const add = async () => {
    const name = await dialogs.prompt({
      title: 'Neues Workout',
      label: 'Name',
      initial: 'Aufwärmen',
    })
    if (name === null) return
    setEditing({ ...createWorkout(name.trim() || 'Neues Workout') })
  }

  const remove = async (workout: Workout) => {
    const ok = await dialogs.confirm({
      title: `"${workout.name}" löschen?`,
      confirmLabel: 'Löschen',
      danger: true,
    })
    if (!ok) return
    try {
      await deleteWorkout(workout.id)
    } catch (err) {
      dialogs.toast(`Nicht gelöscht: ${storageErrorText(err)}`, 'error')
    }
  }

  return (
    <div className="page stack">
      <div className="page__head">
        <div>
          <h1>Workouts</h1>
          <p className="page__sub">Mehrere Übungen hintereinander als eine Einheit.</p>
        </div>
      </div>

      <section className="stack" aria-labelledby="w-sfa">
        <div>
          <h2 id="w-sfa">{WORKOUT_GROUPS.sfa.title}</h2>
          <p className="small muted" style={{ margin: 0 }}>
            {WORKOUT_GROUPS.sfa.sub}
          </p>
        </div>
        <div className="grid">
          {sfaTeile.map((w, i) => (
            <WorkoutCard
              key={w.id}
              workout={w}
              shots={shots}
              hervorheben={i === naechster}
              naechster={i === naechster}
              stand={sfaStand?.get(w.id)}
            />
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="w-weitere">
        <h2 id="w-weitere">Weitere Workouts</h2>
        {(['null', 'technik'] as const).map((reihe) => (
          <div className="grid" key={reihe}>
            {weitere
              .filter(([w]) => (w.group ?? 'null') === reihe)
              .map(([w, vorn]) => (
                <WorkoutCard key={w.id} workout={w} shots={shots} hervorheben={vorn} />
              ))}
          </div>
        ))}
      </section>

      <section className="stack" aria-labelledby="w-eigene">
        <div className="row">
          <h2 id="w-eigene">Eigene Workouts</h2>
          <span className="spacer" />
          <button className="btn btn--primary" onClick={() => void add()}>
            Neues Workout
          </button>
        </div>
        {workouts && workouts.length === 0 ? (
          <EmptyState title="Noch kein eigenes Workout angelegt">
            <span className="small muted">
              Ein Workout bündelt Übungen in fester Reihenfolge, etwa zum Aufwärmen.
            </span>
          </EmptyState>
        ) : (
          <div className="grid">
            {(workouts ?? []).map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                shots={shots}
                onEdit={() => setEditing(workout)}
                onRemove={() => void remove(workout)}
              />
            ))}
          </div>
        )}
      </section>

      {editing && (
        <WorkoutEditor
          workout={editing}
          onClose={() => setEditing(null)}
          onSave={async (w) => {
            try {
              await saveWorkout(w)
            } catch (err) {
              // Das Fenster bleibt offen: die Zusammenstellung steht sonst
              // nirgends und waere mit dem Schliessen weg.
              dialogs.toast(`Nicht gespeichert: ${storageErrorText(err)}`, 'error')
              return
            }
            setEditing(null)
            dialogs.toast('Workout gespeichert', 'ok')
          }}
        />
      )}
    </div>
  )
}

/**
 * Bernstein ist die eine Hauptaktion eines Abschnitts: von mehreren Karten
 * traegt nur die erste, die sich starten laesst, den hervorgehobenen
 * "Starten"-Knopf. Gesperrte Karten werden nie hervorgehoben.
 */
export function mitHervorhebung<W extends Workout>(workouts: W[]): [W, boolean][] {
  const erste = workouts.findIndex((w) => w.entries.length > 0)
  return workouts.map((w, i) => [w, i === erste])
}

/**
 * Welcher SFA-Teil dran ist: der erste, der sich spielen laesst und noch
 * kein Abzeichen hat. Die Teile bauen aufeinander auf und werden der Reihe
 * nach gespielt. Haben alle spielbaren Teile ein Abzeichen, ist keiner
 * dran (-1), bis der naechste Teil Uebungen bekommt.
 */
export function naechsterSfaTeil(
  teile: Workout[],
  standVon: (id: string) => SfaLevelResult | undefined,
): number {
  return teile.findIndex((w) => w.entries.length > 0 && !standVon(w.id)?.badge)
}

interface CardProps {
  workout: Workout
  shots: Shot[] | undefined
  /** Traegt diese Karte die Hauptaktion ihres Abschnitts? */
  hervorheben?: boolean
  /** Ist dieser SFA-Teil als Naechstes dran? */
  naechster?: boolean
  /** Stand eines SFA-Teils: zeigt das erreichte Abzeichen. */
  stand?: SfaLevelResult
  /** Nur eigene Workouts lassen sich bearbeiten und loeschen. */
  onEdit?: () => void
  onRemove?: () => void
}

function WorkoutCard({
  workout,
  shots,
  hervorheben = false,
  naechster = false,
  stand,
  onEdit,
  onRemove,
}: CardProps) {
  const navigate = useNavigate()
  const total = workout.entries.reduce((a, e) => a + e.attempts, 0)
  const eigen = onEdit !== undefined
  const leer = workout.entries.length === 0
  // Ein SFA-Teil zeigt seine Uebungen mit Nummer statt der Liste der
  // Teiluebungen - so heissen sie auch auf der Ergebnisseite.
  const sfa = sfaOf(workout.id)
  // Zaehlende Uebungen spielen Durchgaenge, die anderen Versuche.
  const gezaehlt = (shotId: string) => {
    const shot = shots?.find((s) => s.id === shotId)
    return shot !== undefined && shotMode(shot) === 'count'
  }
  const versuche = workout.entries.reduce((a, e) => a + (gezaehlt(e.shotId) ? 0 : e.attempts), 0)
  const name = (shotId: string) =>
    shots === undefined
      ? '…'
      : (shots.find((s) => s.id === shotId)?.name ?? 'nicht mehr in deiner Sammlung')
  return (
    <div className="card stack workout-karte">
      <strong>{workout.name}</strong>
      {/* Rechts neben dem Namen, damit der Name in einer Flucht mit den
          anderen Karten bleibt. */}
      {naechster && <span className="tiny workout-vermerk">Als Nächstes</span>}
      {stand?.badge && (
        <span className="small">
          Abzeichen {stand.badge.name} · {stand.total.toLocaleString('de-DE')} Punkte
        </span>
      )}
      {!leer && (
        <span className="small muted">
          {sfa
            ? `${sfa.exercises.length} von ${SFA_EXERCISES} Übungen · ${plural(total, 'Durchgang', 'Durchgänge')}`
            : `${plural(workout.entries.length, 'Übung', 'Übungen')} · ${umfang(versuche, total - versuche)}`}
        </span>
      )}
      {workout.description && (
        <span className="small" style={{ whiteSpace: 'pre-line' }}>
          {workout.description}
        </span>
      )}
      {!leer && sfa && (
        // Wie bei den anderen Workouts: alle Uebungen, jede anklickbar, die
        // Liste rollt ab der fuenften. Beim SFA-Teil zaehlt die Uebungsnummer.
        <ul className="small muted workout-liste">
          {sfa.exercises.map((e) => {
            const text = `Übung ${String(e.nr).padStart(2, '0')} · ${e.name}`
            const spielbar = e.parts.every((p) => shots?.some((s) => s.id === p.shotId))
            return (
              <li key={e.nr}>
                {spielbar ? (
                  <button
                    type="button"
                    className="workout-uebung"
                    title="Nur diese Übung spielen"
                    onClick={() => navigate(`/workout/${workout.id}/run?uebung=${e.nr}`)}
                  >
                    {text}
                  </button>
                ) : (
                  text
                )}
              </li>
            )
          })}
        </ul>
      )}
      {!leer && !sfa && (
        // Alle Uebungen, jede anklickbar; ab der fuenften rollt die Liste.
        <ol className="small muted workout-liste">
          {workout.entries.map((entry, i) => (
            <li key={i}>
              {/* Ein Klick spielt nur diese Uebung; fehlt sie, gibt es nichts zu spielen. */}
              {shots?.some((s) => s.id === entry.shotId) ? (
                <button
                  type="button"
                  className="workout-uebung"
                  title="Nur diese Übung spielen"
                  onClick={() => navigate(`/workout/${workout.id}/run?uebung=${i + 1}`)}
                >
                  {name(entry.shotId)}
                </button>
              ) : (
                name(entry.shotId)
              )}
            </li>
          ))}
        </ol>
      )}
      {leer && (
        <span className="small muted">
          {eigen ? 'Noch keine Übung hinzugefügt – über „Bearbeiten“ eine auswählen.' : 'Übungen folgen.'}
        </span>
      )}
      <div className="row row--tight">
        <button
          className={hervorheben && !leer ? 'btn btn--sm btn--primary' : 'btn btn--sm'}
          disabled={leer}
          onClick={() => navigate(`/workout/${workout.id}/run`)}
        >
          Starten
        </button>
        {sfa && !leer && (
          <button className="btn btn--sm" onClick={() => navigate(`/workout/${workout.id}/sfa`)}>
            Ergebnis
          </button>
        )}
        {onEdit && (
          <button className="btn btn--sm" onClick={onEdit}>
            Bearbeiten
          </button>
        )}
        {onRemove && (
          <button className="btn btn--sm btn--danger" onClick={onRemove}>
            Löschen
          </button>
        )}
      </div>
    </div>
  )
}

interface EditorProps {
  workout: Workout
  onClose: () => void
  onSave: (workout: Workout) => Promise<void>
}

function WorkoutEditor({ workout, onClose, onSave }: EditorProps) {
  const shots = useShots()
  const [draft, setDraft] = useState<Workout>(workout)
  const [pick, setPick] = useState('')

  const move = (index: number, delta: number) => {
    const next = [...draft.entries]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setDraft({ ...draft, entries: next })
  }

  return (
    <Modal onClose={onClose} wide label="Workout bearbeiten">
      <div className="modal__head">
        <h2>Workout bearbeiten</h2>
      </div>
      <div className="modal__body stack">
        <div className="field">
          <label htmlFor="w-name">Name</label>
          <input
            id="w-name"
            className="input"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="w-desc">Beschreibung</label>
          <textarea
            id="w-desc"
            className="textarea"
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          />
        </div>

        <div className="stack" style={{ gap: 8 }}>
          <span className="tiny">Übungen in dieser Reihenfolge</span>
          {draft.entries.length === 0 && (
            <span className="small muted">Noch keine Übung hinzugefügt.</span>
          )}
          {draft.entries.map((entry, i) => (
            <div key={i} className="row row--tight">
              <span style={{ flex: 1 }}>
                {i + 1}. {shots?.find((s) => s.id === entry.shotId)?.name ?? 'Unbekannt'}
              </span>
              <input
                className="input"
                style={{ width: 78 }}
                type="number"
                min={1}
                max={100}
                value={entry.attempts}
                onChange={(e) => {
                  const attempts = Math.max(1, Math.min(100, Number(e.target.value) || 1))
                  setDraft({
                    ...draft,
                    entries: draft.entries.map((x, j) => (j === i ? { ...x, attempts } : x)),
                  })
                }}
              />
              <button className="btn btn--sm btn--icon" onClick={() => move(i, -1)} title="Nach oben">
                ↑
              </button>
              <button className="btn btn--sm btn--icon" onClick={() => move(i, 1)} title="Nach unten">
                ↓
              </button>
              <button
                className="btn btn--sm btn--icon btn--danger"
                title="Entfernen"
                onClick={() =>
                  setDraft({ ...draft, entries: draft.entries.filter((_, j) => j !== i) })
                }
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="row">
          <select
            className="select"
            style={{ flex: 1 }}
            value={pick}
            onChange={(e) => setPick(e.target.value)}
          >
            <option value="">Übung auswählen …</option>
            {(shots ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            className="btn"
            disabled={!pick}
            onClick={() => {
              setDraft({ ...draft, entries: [...draft.entries, { shotId: pick, attempts: 10 }] })
              setPick('')
            }}
          >
            Hinzufügen
          </button>
        </div>
      </div>
      <div className="modal__foot">
        <button className="btn" onClick={onClose}>
          Abbrechen
        </button>
        <button className="btn btn--primary" onClick={() => void onSave(draft)}>
          Speichern
        </button>
      </div>
    </Modal>
  )
}
