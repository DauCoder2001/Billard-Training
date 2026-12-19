/** Die Erfassungsansicht einer Trainingseinheit.
 *
 *  Wird sowohl von der einzelnen Einheit als auch vom Workout benutzt, damit
 *  die Bedienung am Tisch in beiden Faellen dieselbe ist. */

import { useEffect, useRef, useState } from 'react'
import { useApp } from '@/app/store'
import {
  AimLayer,
  AvoidZoneLayer,
  BallLayer,
  FieldLayer,
  SpinMarkLayer,
  PathLayer,
  TargetZoneLayer,
} from '@/components/table/Layers'
import { TableSvg } from '@/components/table/TableSvg'
import { clientToTable, flipY } from '@/components/table/space'
import { clampBall } from '@/domain/geometry'
import {
  MAX_POINTS,
  buildAttempt,
  countMax,
  hasObjectBall,
  needsCueBallEnd,
  runTarget,
  shotMode,
  sessionScore,
} from '@/domain/scoring'
import { plural, prozent, zielwert } from '@/domain/text'
import type { Attempt, Point, Shot } from '@/domain/types'

interface TrainerViewProps {
  shot: Shot
  planned: number
  /**
   * Schnitt an Punkten je Durchgang, der 100 Prozent ergibt - der
   * Zielwert einer SFA-Uebung. Fehlt bei einer einzelnen Einheit und bei
   * eigenen Workouts: dort misst die Uebung an ihren eigenen Schwellen.
   */
  target?: number
  /**
   * Aus wie vielen Teilen die SFA-Uebung besteht.
   *
   * Bei mehreren Teilen misst der Zielwert am Schnitt ueber alle
   * Durchgaenge aller Teile. Er kann dann ueber dem liegen, was hier
   * ueberhaupt zu holen ist - die Zeile muss das sagen.
   */
  teile?: number
  /** Zusatz in der Kopfzeile, etwa die Position im Workout. */
  subtitle?: string
  onQuit: (recorded: number) => void
  /**
   * Meldet laufend, wie viele Versuche schon erfasst sind. Die Seite
   * darueber braucht die Zahl, um beim Verlassen zu wissen, was verloren
   * ginge - sie steht sonst nur hier drin.
   */
  onProgress?: (recorded: number) => void
  onComplete: (results: Attempt[]) => Promise<void> | void
  /** Scheitert das Abschliessen, bleibt die Erfassung sonst stumm gesperrt. */
  onError?: (error: unknown) => void
}

export function TrainerView({
  shot,
  planned,
  target,
  teile = 1,
  subtitle,
  onQuit,
  onProgress,
  onComplete,
  onError,
}: TrainerViewProps) {
  const settings = useApp((s) => s.settings)
  const spaceRef = useRef<SVGGElement>(null)
  const [results, setResults] = useState<Attempt[]>([])
  const [end, setEnd] = useState<Point | null>(null)
  const [balls, setBalls] = useState(0)
  const [busy, setBusy] = useState(false)

  // Zum Zuruecksetzen beim Wechsel auf einen anderen Stoss steht ein key am
  // Bauteil - beide aufrufenden Seiten setzen ihn. Ein Wechsel baut die
  // Ansicht damit neu auf, und der Zustand beginnt von selbst von vorn.

  // Eine Uebung aus nur dem Weissen hat nichts einzulochen: dann gibt es
  // kein "Eingelocht" und kein "Verfehlt", sondern nur den erfassten
  // Versuch - und den Kratzer, der auch hier ein Fehlversuch bleibt.
  const mitObjektball = hasObjectBall(shot)
  const needsPosition = needsCueBallEnd(shot)
  // Eine Safe: Gewertet wird allein die Lage des Weissen, und der Objektball
  // soll liegen bleiben. "Eingelocht" waere hier der Fehlversuch, deshalb
  // heissen die Knoepfe anders.
  //
  // Beim Kick zaehlt die Beruehrung: dort heisst der gelungene Versuch
  // "Getroffen", und "Verfehlt" muss die fehlende Beruehrung mitschreiben -
  // ohne sie gaebe es fuer den verfehlten Ball die volle Punktzahl.
  const modus = shotMode(shot)
  const safe = mitObjektball && modus === 'position'
  const kontakt = modus === 'contact'
  // Zaehlt der geoeffnete Cluster mit, hat ein Versuch vier Ausgaenge statt
  // zwei: Die beiden Haelften haengen nicht aneinander. Darum vier Knoepfe,
  // und nur der erste ist die Hauptaktion.
  const cluster = modus === 'pocket+breakout'
  // Ein Lauf: Ein Versuch ist hier keine Entscheidung, sondern eine Zahl.
  // Gezaehlt wird am Tisch Ball fuer Ball mit, statt am Ende aus dem
  // Gedaechtnis eingetippt - nach zwoelf Baellen weiss niemand mehr, ob es
  // elf oder dreizehn waren.
  const lauf = modus === 'run'
  // Gezaehlte Punkte: Ein Versuch ist ein Durchgang aus mehreren Stoessen,
  // und eingetragen wird danach eine Zahl - wie auf dem Papierbogen. Die
  // Hoechstzahl ist klein (meist vier), deshalb ein Knopf je moegliche
  // Zahl: ein Tipp je Durchgang, kein Hoch- und Runterzaehlen.
  const zaehlen = modus === 'count'
  const hoechstens = countMax(shot.scoring)
  // Was neben dem Tisch steht. Am Tisch liegt das Tablett zwei Meter weg:
  // wer die Regel der Uebung nachlesen will, soll dafuer nicht aus dem
  // laufenden Durchgang herausmuessen.
  //
  // Das Ziel ist die Zahl, die 100 Prozent bringt. Sie kommt von oben und
  // gehoert der SFA-Uebung, nicht dem Stoss - ohne sie bleibt die Zeile
  // weg, statt eine erfundene Zahl zu zeigen.
  const zielzeile =
    target === undefined
      ? null
      : !zaehlen
        ? `${zielwert(target)} Punkte je Versuch sind ${prozent(100)}`
        : teile > 1
          ? `${zielwert(target)} Punkte je Durchgang im Mittel ${teile === 2 ? 'beider' : `aller ${teile}`} Teile sind ` +
            `${prozent(100)} – hier sind bis zu ${hoechstens} möglich`
          : `${zielwert(target)} von ${hoechstens} Punkten je Durchgang sind ${prozent(100)}`
  const zeigtInfo = Boolean(shot.description || shot.coachNotes || zielzeile)
  useEffect(() => {
    onProgress?.(results.length)
  }, [results.length, onProgress])

  const index = results.length
  const done = index >= planned
  const running = sessionScore(results, Math.max(index, 1))

  const record = async (
    pocketed: boolean,
    scratch: boolean,
    touched?: boolean,
    separated?: boolean,
    runLength?: number,
    hits?: number,
  ) => {
    if (busy || done) return
    const next = [
      ...results,
      buildAttempt(shot, index, {
        pocketed,
        scratch,
        cueBallEnd: end,
        touched,
        separated,
        balls: runLength,
        hits,
      }),
    ]
    setResults(next)
    setEnd(null)
    setBalls(0)
    if (next.length >= planned) {
      setBusy(true)
      try {
        await onComplete(next)
      } catch (err) {
        // Den letzten Versuch zuruecknehmen und wieder freigeben: so steht
        // der Knopf erneut bereit, statt nach 20 Versuchen am Tisch grau
        // zu bleiben. Ohne das waere die Einheit verloren.
        setResults(results)
        setEnd(end)
        setBusy(false)
        onError?.(err)
      }
    }
  }

  return (
    <div className="builder">
      <header className="builder__head">
        <button className="btn btn--ghost btn--sm" onClick={() => onQuit(results.length)}>
          ← Abbrechen
        </button>
        <strong>{shot.name}</strong>
        {subtitle && <span className="muted small">{subtitle}</span>}
        <span className="spacer" />
        <span className="muted small">
          {zaehlen ? 'Durchgang' : 'Versuch'} {Math.min(index + 1, planned)} von {planned}
        </span>
        <span className="score-pill">{prozent(running)}</span>
      </header>

      <div className={`train__body${zeigtInfo ? ' train__body--info' : ''}`}>
        <div className="builder__stage">
          <TableSvg
            ref={spaceRef}
            orientation={settings.orientation}
            clothColor={settings.clothColor}
            railColor={settings.railColor}
            markings={settings.markings}
            interactive={needsPosition}
            onPointerDown={(e) => {
              if (!needsPosition) return
              const p = clientToTable(spaceRef.current, e.clientX, e.clientY)
              if (p) setEnd(clampBall(p))
            }}
          >
            <TargetZoneLayer zone={shot.scoring.targetZone} />
            <AvoidZoneLayer zone={shot.scoring.avoidZone} />
            <FieldLayer fields={shot.fields} />
            <SpinMarkLayer at={shot.spinMark} spin={shot.attributes.spin} />
            <PathLayer paths={shot.paths} balls={shot.balls} />
            <AimLayer shot={shot} />
            <BallLayer balls={shot.balls} />
            {end && (
              <g pointerEvents="none">
                <circle cx={end.x} cy={flipY(end.y)} r={1.4} fill="none" stroke="#f7f4ea" strokeWidth={0.35} />
                <path
                  d={`M ${end.x - 2.2} ${flipY(end.y)} h 4.4 M ${end.x} ${flipY(end.y) - 2.2} v 4.4`}
                  stroke="#f7f4ea"
                  strokeWidth={0.28}
                />
              </g>
            )}
          </TableSvg>
        </div>

        {zeigtInfo && (
          <aside className="train__info" aria-label="Zur Übung">
            {shot.description && (
              <section className="train__info-block">
                <h2>Beschreibung</h2>
                <p>{shot.description}</p>
              </section>
            )}
            {(zielzeile || shot.coachNotes) && (
              <section className="train__info-block">
                <h2>Ziel</h2>
                {zielzeile && <p className="train__goal">{zielzeile}</p>}
                {shot.coachNotes && <p>{shot.coachNotes}</p>}
              </section>
            )}
          </aside>
        )}
      </div>

      <div className="builder__actions">
        <div className="attempts">
          {Array.from({ length: planned }, (_, i) => {
            const r = results[i]
            const state = !r
              ? ''
              : r.points >= MAX_POINTS * 0.8
                ? ' is-good'
                : r.points > 0
                  ? ' is-ok'
                  : ' is-miss'
            return <span key={i} className={`attempts__dot${state}`} />
          })}
        </div>
        <span className="spacer" />
        {results.length > 0 && !done && (
          <button
            className="btn btn--sm"
            onClick={() => {
              setResults((r) => r.slice(0, -1))
              setEnd(null)
              setBalls(0)
            }}
          >
            Letzten zurücknehmen
          </button>
        )}
      </div>

      {zaehlen ? (
        <div className="train__buttons">
          <span className="small muted train__hint">
            Durchgang spielen, dann eintragen, wie viele Punkte er gebracht hat.
          </span>
          {/* Alle Zahlen gleich grau: Keine ist der Hauptweg, jede ist ein
              gueltiges Ergebnis. */}
          <div className="train__count" role="group" aria-label="Punkte in diesem Durchgang">
            {Array.from({ length: hoechstens + 1 }, (_, n) => (
              <button
                key={n}
                className="btn btn--wide"
                disabled={busy || done}
                aria-label={`${plural(n, 'Punkt', 'Punkte')} eintragen`}
                onClick={() => void record(false, false, undefined, undefined, undefined, n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ) : lauf ? (
        <div className="train__buttons">
          {/* Der Zaehler steht ueber den Knoepfen und ist die groesste Zahl
              auf dem Bildschirm: Er ist das Ergebnis, nicht eine Beigabe. */}
          <div className="train__run">
            <span className="train__run-count">{balls}</span>
            <span className="small muted">
              {balls === 1 ? 'Kugel am Stück' : 'Kugeln am Stück'} · volle Punkte ab{' '}
              {runTarget(shot.scoring)}
            </span>
          </div>
          {/* Bernstein traegt die eine Handlung, die sich waehrend eines
              Laufs immer wieder wiederholt. Der Lauf endet daneben, in
              gewoehnlichem Grau - ein Fehler ist kein Hauptweg. */}
          <button
            className="btn btn--wide btn--primary train__run-plus"
            disabled={busy || done}
            onClick={() => setBalls((b) => b + 1)}
          >
            Kugel gefallen
          </button>
          <button
            className="btn btn--wide"
            disabled={busy || done || balls === 0}
            onClick={() => setBalls((b) => Math.max(0, b - 1))}
          >
            Einen zurück
          </button>
          {/* Ein Kratzer beendet den Lauf wie ein Fehlstoss. Ein eigener
              Knopf dafuer gaebe nichts her: die Baelle davor zaehlen so
              oder so, und die Kratzerquote ueber Laeufe sagt nichts. */}
          <button
            className="btn btn--wide btn--span3"
            disabled={busy || done}
            onClick={() => void record(false, false, undefined, undefined, balls)}
          >
            {balls === 0 ? 'Lauf ohne Kugel eintragen' : `Lauf mit ${balls} eintragen`}
          </button>
        </div>
      ) : (
        <div className="train__buttons">
          {needsPosition && (
            <span className="small muted train__hint">
              {end
                ? 'Position erfasst. Jetzt das Ergebnis wählen.'
                : 'Auf den Tisch tippen, wo die Weiße liegen geblieben ist.'}
            </span>
          )}
          {/* Zaehlt die Position mit, waere ein Treffer ohne erfasste Position
              automatisch nur halb so viel wert. Lieber erst danach fragen. */}
          {/* Ohne Objektball wurde nichts eingelocht: pocketed bleibt falsch,
              sonst zaehlte die Trefferquote jeden erfassten Versuch als
              Treffer - auch in der Statistik ueber alle Stoesse. Auf die
              Punkte wirkt es sich nicht aus, dort zaehlt dann die Lage. */}
          {/* Bei einer Safe heisst der Haupt-Knopf "Ball liegt": das ist der
              gelungene Versuch. "Ball gefallen" und "Nicht getroffen" sind
              die beiden Arten, sie zu vergeben, und brauchen keine erfasste
              Lage - sie geben ohnehin null Punkte. */}
          <button
            className="btn btn--wide btn--primary"
            disabled={busy || done || (needsPosition && !end)}
            onClick={() =>
              void record(
                safe || kontakt ? false : mitObjektball,
                false,
                safe || kontakt ? true : undefined,
                cluster ? true : undefined,
              )
            }
          >
            {kontakt
              ? 'Getroffen'
              : safe
                ? 'Kugel liegt'
                : cluster
                  ? 'Gelocht, Cluster offen'
                  : mitObjektball
                    ? 'Eingelocht'
                    : 'Erfassen'}
          </button>
          {safe && (
            <>
              <button
                className="btn btn--wide"
                disabled={busy || done}
                onClick={() => void record(true, false, true)}
              >
                Kugel gefallen
              </button>
              <button
                className="btn btn--wide"
                disabled={busy || done}
                onClick={() => void record(false, false, false)}
              >
                Nicht getroffen
              </button>
            </>
          )}
          {cluster && (
            <>
              <button
                className="btn btn--wide"
                disabled={busy || done}
                onClick={() => void record(true, false, undefined, false)}
              >
                Nur gelocht
              </button>
              <button
                className="btn btn--wide"
                disabled={busy || done}
                onClick={() => void record(false, false, undefined, true)}
              >
                Nur Cluster offen
              </button>
            </>
          )}
          {mitObjektball && !safe && (
            <button
              className="btn btn--wide"
              disabled={busy || done}
              onClick={() =>
                void record(false, false, kontakt ? false : undefined, cluster ? false : undefined)
              }
            >
              Verfehlt
            </button>
          )}
          <button className="btn btn--wide btn--scratch" disabled={busy || done} onClick={() => void record(false, true)}>
            Kratzer
          </button>
        </div>
      )}
    </div>
  )
}
