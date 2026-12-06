/** Der Shot Builder: Stoesse aufbauen, formen und speichern. */

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { lazyChunk } from '@/app/lazyChunk'
import { useApp } from '@/app/store'
import { useLeaveGuard } from '@/app/useLeaveGuard'
import { pathStart } from '@/components/table/Layers'
import { db } from '@/data/db'
import { storageErrorText } from '@/data/errors'
import { deleteShot, saveShot } from '@/data/repositories/shots'
import { castToRail } from '@/domain/geometry'
import { applyRack, shuffleObjectBalls } from '@/domain/rack'
import { createShot, duplicateShot, mirrorShot } from '@/domain/shot'
import type { BallPath, Markings, Point, Shot } from '@/domain/types'
import { useDialogs } from '@/ui/Dialogs'
import { useToolFit } from '@/ui/toolFit'
import { AttributesPanel } from './AttributesPanel'
import { BallStrip } from './BallStrip'
import { FeasibilityHints } from './FeasibilityHints'
import { SelectionBar } from './SelectionBar'
import { SeriesDialog } from './SeriesDialog'
import { BuilderCanvas } from './BuilderCanvas'
import { useBuilder } from './store'

// Der Teilen-Dialog bringt den QR-Code-Erzeuger mit und wird nur auf Druck
// geoeffnet: er kommt als eigenes Buendel nach.
const ShareDialog = lazyChunk(() =>
  import('@/features/share/ShareDialog').then((m) => ({ default: m.ShareDialog })),
)

/**
 * Nimmt weg, was gerade gewaehlt ist - Ball, Weg, Zielzone oder Sperrzone.
 *
 * Gewaehlt ist immer hoechstens eines: select() setzt alle drei Felder auf
 * einmal. Die Reihenfolge hier ist deshalb nur Form, keine Rangfolge.
 * Dieselbe Stelle bedient die Entf-Taste und das Werkzeug "Entfernen";
 * bis 0.21.2 kannte sie nur Baelle und Wege, und die Zonen gingen allein
 * ueber die Knoepfe unter "Bewertung" weg.
 */
function entferneGewaehltes(store: ReturnType<typeof useBuilder.getState>) {
  if (store.selectedBallId) store.removeBall(store.selectedBallId)
  else if (store.selectedPathId) store.removePath(store.selectedPathId)
  else if (store.selectedZone) store.removeZone(store.selectedZone)
  else if (store.selectedFieldId) store.removeField(store.selectedFieldId)
}

export function BuilderPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const dialogs = useDialogs()
  const settings = useApp((s) => s.settings)
  const patchSettings = useApp((s) => s.patchSettings)

  const shot = useBuilder((s) => s.shot)
  const mode = useBuilder((s) => s.mode)
  const dirty = useBuilder((s) => s.dirty)
  const isNew = useBuilder((s) => s.isNew)
  const selectedBallId = useBuilder((s) => s.selectedBallId)
  const selectedPathId = useBuilder((s) => s.selectedPathId)
  const selectedZone = useBuilder((s) => s.selectedZone)
  const selectedFieldId = useBuilder((s) => s.selectedFieldId)
  const canUndo = useBuilder((s) => s.past.length > 0)
  const canRedo = useBuilder((s) => s.future.length > 0)

  const [loaded, setLoaded] = useState(false)
  const [showAim, setShowAim] = useState(true)
  const [shareOpen, setShareOpen] = useState(false)
  const [seriesOpen, setSeriesOpen] = useState(false)
  const [panelOpen, setPanelOpen] = useState(true)

  // Haelt die Werkzeugleiste auf ganzen Knoepfen - siehe ui/toolFit.ts.
  const werkzeugliste = useToolFit()

  /**
   * Eine neue Uebung faengt auf leerem Tisch an: keine Baelle, keine
   * Zielzone, kein Weg. Bis 0.20.8 lagen Weisser und Objektball schon in
   * Standardlage da und eine Zielzone dazu - wer etwas anderes bauen
   * wollte, musste erst aufraeumen. Die Schwellen kommen weiter aus den
   * Einstellungen, der Radius der Zielzone auch: er greift, sobald der
   * Nutzer mit dem Werkzeug eine Zone setzt.
   */
  const neueUebung = () =>
    createShot({
      balls: [],
      scoring: {
        mode: 'pocket+position',
        targetZone: null,
        thresholds: { ...settings.defaultThresholds },
        scratchRisk: false,
      },
    })

  // Laden bzw. neuen Stoss anlegen.
  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const { init } = useBuilder.getState()
      if (id) {
        const existing = await db.shots.get(id)
        if (cancelled) return
        if (existing) init(existing, false)
        else init(neueUebung(), true)
      } else {
        init(neueUebung(), true)
      }
      if (!cancelled) setLoaded(true)
    }
    void run()
    return () => {
      cancelled = true
    }
    // An Id und Navigationsschluessel haengen: die Einstellungen liefern nur
    // Startwerte und duerfen den Editor nicht mitten in der Arbeit
    // zuruecksetzen, ein erneutes Oeffnen von /builder aber schon. Die Liste
    // ist deshalb absichtlich unvollstaendig - settings fehlt darin.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- siehe oben
  }, [id, location.key])

  // Tastenkuerzel fuer die Arbeit am Notebook.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      // Offener Dialog (Modal): Tasten gehoeren ihm, sonst loescht Entf
      // hinter einer Rueckfrage den gewaehlten Ball
      if (document.querySelector('dialog[open]')) return
      const store = useBuilder.getState()
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        store.redo()
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        entferneGewaehltes(store)
      } else if (e.key === 'Escape') {
        store.setMode('select')
        store.select(null, null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Fragt auf jedem Weg hinaus nach, solange etwas Ungespeichertes
  // offensteht - auch bei der Zurueck-Taste und beim Neuladen.
  const { ohneNachfrage } = useLeaveGuard(
    useCallback(
      () =>
        useBuilder.getState().dirty
          ? {
              title: 'Änderungen verwerfen?',
              message: 'Die Übung wurde noch nicht gespeichert.',
              confirmLabel: 'Verwerfen',
              danger: true,
            }
          : null,
      [],
    ),
  )

  /**
   * Speichert den Stoss. null heisst: der Browserspeicher hat abgelehnt.
   *
   * Ohne diese Klammer blieb ein voller Speicher stumm - der Druck auf
   * "Speichern" sah aus wie nichts. Die Arbeit ist dabei nicht verloren: der
   * Stoss bleibt offen, die Marke "ungespeichert" stehen, und der Waechter
   * fragt beim Verlassen weiter nach.
   */
  const save = async () => {
    try {
      // Ein mitgelieferter Stoss, den der Nutzer hier speichert, ist ab jetzt
      // seine Fassung: builtIn faellt weg. Sonst ueberschrieb die naechste
      // Aktualisierung der Sammlung seine Aenderungen (siehe bootstrap.ts),
      // und geloescht werden durfte er trotzdem nur hier.
      const saved = await saveShot({ ...shot, builtIn: false })
      useBuilder.getState().markSaved(saved)
      dialogs.toast('Gespeichert', 'ok')
      if (isNew) navigate(`/builder/${saved.id}`, { replace: true })
      return saved
    } catch (err) {
      dialogs.toast(`Nicht gespeichert: ${storageErrorText(err)}`, 'error')
      return null
    }
  }

  const rename = async () => {
    const name = await dialogs.prompt({
      title: 'Übung benennen',
      label: 'Name',
      initial: shot.name,
    })
    if (name !== null && name.trim()) {
      useBuilder.getState().change((s) => ({ ...s, name: name.trim() }))
    }
  }

  /** Haengt an den aktiven Weg eine Bandenreflexion an. */
  const addRailBounce = () => {
    const store = useBuilder.getState()
    const path = store.shot.paths.find((p) => p.id === store.selectedPathId)
    if (!path || path.segments.length === 0) {
      dialogs.toast('Erst einen Weg mit mindestens einem Punkt zeichnen', 'error')
      return
    }
    // Dieselbe Frage wie beim Zeichnen, deshalb dieselbe Antwort: ein Weg
    // ohne Ball und ohne eigenen Startpunkt hat keinen Anfang. Eine eigene
    // Fassung rechnete hier aus der Tischecke heraus - und der Strahl kam
    // irgendwo an, waehrend derselbe Weg ungezeichnet blieb.
    const start = pathStart(path, store.shot.balls)
    if (!start) {
      dialogs.toast('Dieser Weg hat keinen Anfang', 'error')
      return
    }
    const points: Point[] = [start, ...path.segments.map((s) => s.to)]
    const last = points[points.length - 1]
    const prev = points[points.length - 2]
    const hit = castToRail(last, { x: last.x - prev.x, y: last.y - prev.y })
    if (!hit) {
      dialogs.toast('Aus dieser Richtung ergibt sich keine Bande', 'error')
      return
    }
    // Nach der Bande ein Stueck weiterlaufen, aber hoechstens bis zur
    // naechsten Bande, damit der Weg nicht ueber den Tisch hinausragt.
    const next = castToRail(hit.point, hit.direction)
    const reach = next
      ? Math.min(25, Math.hypot(next.point.x - hit.point.x, next.point.y - hit.point.y))
      : 25
    store.change((s) => ({
      ...s,
      paths: s.paths.map((p) =>
        p.id === path.id
          ? {
              ...p,
              segments: [
                ...p.segments,
                { to: hit.point, rail: true },
                {
                  to: {
                    x: hit.point.x + hit.direction.x * reach,
                    y: hit.point.y + hit.direction.y * reach,
                  },
                },
              ],
            }
          : p,
      ),
    }))
  }

  // Ein Stoss darf ohne Weissen sein - es gibt Uebungen, die aus nur einer
  // Kugel bestehen. Seit 0.28.0 auch mit mehreren: jeder weitere ist ein
  // weiterer Startpunkt und bekommt eine Nummer.
  const hatWeissen = shot.balls.some((b) => b.kind === 'cue')

  // Ohne Objektbaelle gaebe es nichts zu mischen. Der Knopf bleibt trotzdem
  // stehen und nennt den Grund - ausgeblendete Knoepfe sucht man sonst.
  const hatObjektbaelle = shot.balls.some((b) => b.kind === 'object')

  const removeSelected = () => entferneGewaehltes(useBuilder.getState())

  /**
   * Raeumt den Tisch leer - derselbe Ausgangszustand, mit dem seit 0.21.0
   * auch eine neue Uebung anfaengt.
   *
   * Bis 0.21.3 legte das Zuruecksetzen stattdessen Weissen und Objektball in
   * Standardlage zurueck auf den Tisch und ruehrte die Sperrzone gar nicht
   * an. Seit die neue Uebung leer beginnt, hiesse "Ausgangszustand" damit an
   * zwei Stellen zweierlei.
   *
   * Stehen bleibt, was nicht auf dem Tisch liegt: Name, Beschreibung, Stufe,
   * Stossart, Tempo, Schwellen, Hinweis des Coachs, Schlagworte. Die
   * Zieltasche faellt auf die Ecke unten rechts zurueck, denn ohne Tasche
   * waere der Stoss ohne Ziel.
   */
  const resetShot = async () => {
    const ok = await dialogs.confirm({
      title: 'Alles zurücksetzen?',
      message:
        'Der Tisch wird leer geräumt: Kugeln, Wege, Zielzone, Sperrzone und Zielfelder werden entfernt. ' +
        'Die Zieltasche geht zurück auf die Ecke unten rechts.',
      confirmLabel: 'Zurücksetzen',
      danger: true,
    })
    if (!ok) return
    const store = useBuilder.getState()
    store.change((s) => {
      const { fields: _weg, ...ohneFelder } = s
      return {
        ...ohneFelder,
        balls: [],
        paths: [],
        target: createShot().target,
        scoring: { ...s.scoring, targetZone: null, avoidZone: undefined },
      }
    })
    // Was gewaehlt war, liegt nicht mehr da.
    store.select(null, null, null)
  }

  /**
   * Legt die Reihe an: erst das Original sichern, dann die neuen Uebungen.
   *
   * Dieselbe Reihenfolge wie beim Duplizieren - sonst traegt die Reihe die
   * Aenderungen und das Original faellt still auf seinen alten Stand
   * zurueck. Danach in die Sammlung, denn dort liegen die neuen Uebungen;
   * im Baukasten waere von ihnen nichts zu sehen.
   */
  const createSeries = async (neue: Shot[]) => {
    if (neue.length === 0) return
    if (dirty && !(await save())) return
    try {
      for (const s of neue) await saveShot(s)
      setSeriesOpen(false)
      dialogs.toast(`${neue.length} Übungen angelegt`, 'ok')
      navigate('/library')
    } catch (err) {
      dialogs.toast(`Nicht gespeichert: ${storageErrorText(err)}`, 'error')
    }
  }

  const duplicate = async () => {
    // Erst das Original sichern - sonst traegt die Kopie die Aenderungen und
    // das Original faellt beim Wechsel still auf seinen alten Stand zurueck.
    // Nur bei dirty: einen unberuehrten neuen Stoss ungefragt anzulegen waere
    // ein zweiter Stoss, den niemand wollte.
    if (dirty && !(await save())) return
    try {
      const copy = await saveShot(duplicateShot(useBuilder.getState().shot))
      dialogs.toast('Kopie angelegt', 'ok')
      navigate(`/builder/${copy.id}`)
    } catch (err) {
      dialogs.toast(`Nicht gespeichert: ${storageErrorText(err)}`, 'error')
    }
  }

  const remove = async () => {
    const ok = await dialogs.confirm({
      title: `"${shot.name}" löschen?`,
      message: 'Die Übung und ihre Trainingshistorie werden entfernt.',
      confirmLabel: 'Löschen',
      danger: true,
    })
    if (!ok) return
    try {
      await deleteShot(shot.id)
    } catch (err) {
      dialogs.toast(`Nicht gelöscht: ${storageErrorText(err)}`, 'error')
      return
    }
    // Der Stoss ist weg - eine Frage nach seinen Aenderungen waere unsinnig.
    ohneNachfrage(() => navigate('/library', { replace: true }))
  }

  /**
   * Die beiden Schalter der Werkzeugleiste sind dieselben wie in den
   * Einstellungen - was hier umgelegt wird, bleibt umgelegt. Dasselbe tut
   * der Knopf fuer die Ausrichtung schon lange.
   */
  const markierung = async (feld: keyof Markings, an: boolean) => {
    const fehler = await patchSettings({ markings: { ...settings.markings, [feld]: an } })
    if (fehler) dialogs.toast(`Nicht gespeichert: ${fehler}`, 'error')
  }

  const ausrichten = async () => {
    const fehler = await patchSettings({
      orientation: settings.orientation === 'landscape' ? 'portrait' : 'landscape',
    })
    if (fehler) dialogs.toast(`Nicht gespeichert: ${fehler}`, 'error')
  }

  const train = async () => {
    const saved = dirty || isNew ? await save() : shot
    // Nicht gespeichert heisst: nicht trainieren. Sonst liefe die Einheit auf
    // einem Stand, den es nirgends gibt.
    if (!saved) return
    navigate(`/train/${saved.id}`)
  }

  if (!loaded) {
    return (
      <div className="page">
        <p className="muted">Wird geladen …</p>
      </div>
    )
  }

  const orientation = settings.orientation

  return (
    <div className="builder">
      <header className="builder__head">
        <button className="btn btn--ghost btn--sm" onClick={() => navigate('/library')}>
          ← Übungen
        </button>
        <button className="btn btn--ghost" onClick={() => void rename()} title="Umbenennen">
          <strong>{shot.name}</strong>
          {dirty && <span className="muted small"> • ungespeichert</span>}
        </button>
        <span className="spacer" />
        <button className="btn btn--sm btn--icon" disabled={!canUndo} title="Rückgängig" onClick={() => useBuilder.getState().undo()}>
          ↶
        </button>
        <button className="btn btn--sm btn--icon" disabled={!canRedo} title="Wiederholen" onClick={() => useBuilder.getState().redo()}>
          ↷
        </button>
        <button
          className="btn btn--sm"
          title="Ausrichtung wechseln"
          onClick={() => void ausrichten()}
        >
          {orientation === 'landscape' ? '▭' : '▯'}
        </button>
        <button className="btn btn--sm" onClick={() => setShareOpen(true)}>
          Teilen
        </button>
        <button className="btn btn--sm btn--primary" onClick={() => void save()}>
          Speichern
        </button>
        <button className="btn btn--sm" onClick={() => void train()}>
          Trainieren
        </button>
      </header>

      <div className="builder__body">
        <div className="builder__tools">
          <div className="builder__tool-list" ref={werkzeugliste}>
            <Tool active={mode === 'select'} label="Auswahl" icon="↖" onClick={() => useBuilder.getState().setMode('select')} />
            <Tool
              active={mode === 'addCue'}
              label="Weiße"
              icon="◉"
              title={
                hatWeissen
                  ? 'Eine weitere Weiße setzen – für Übungen mit mehreren Startpunkten. Die Weißen werden dann durchnummeriert.'
                  : 'Die Weiße aufs Tuch setzen'
              }
              onClick={() => useBuilder.getState().setMode('addCue')}
            />
            <Tool active={mode === 'addObject'} label="Objektkugel" icon="●" onClick={() => useBuilder.getState().setMode('addObject')} />
            <Tool active={mode === 'addObstacle'} label="Störkugel" icon="◍" onClick={() => useBuilder.getState().setMode('addObstacle')} />
            <Tool active={mode === 'addGhost'} label="Geisterkugel" icon="○" onClick={() => useBuilder.getState().setMode('addGhost')} />
            <Tool active={mode === 'path'} label="Weg" icon="↗" onClick={() => useBuilder.getState().setMode('path')} />
            <Tool active={mode === 'zone'} label="Zielzone" icon="◎" onClick={() => useBuilder.getState().setMode('zone')} />
            <Tool
              active={mode === 'avoid'}
              label="Sperrzone"
              icon="⊘"
              title="Bereich, in dem die Weiße nicht liegenbleiben darf"
              onClick={() => useBuilder.getState().setMode('avoid')}
            />
            <Tool
              active={mode === 'field'}
              label="Zielfeld"
              icon="▭"
              title="Rechteckiges Zielfeld aufziehen – oder antippen für ein Feld von 2 × 1 Diamanten. Nur gezeichnet, nicht gewertet."
              onClick={() => useBuilder.getState().setMode('field')}
            />
            <div className="builder__sep" />
            <Tool
              active={settings.markings.guides}
              label="Hilfslinien"
              icon="⊞"
              title="Linien von Diamant zu Diamant. Weitere Markierungen in den Einstellungen."
              onClick={() => void markierung('guides', !settings.markings.guides)}
            />
            <Tool
              active={settings.markings.grid}
              label="Raster"
              icon="⋯"
              title="Feines Punkteraster im Abstand des Einrastens"
              onClick={() => void markierung('grid', !settings.markings.grid)}
            />
            <Tool active={showAim} label="Ziellinie" icon="⌖" onClick={() => setShowAim((v) => !v)} />
            <div className="builder__sep" />
            <Tool
              label="Entfernen"
              title="Markiertes entfernen: erst eine Kugel, einen Weg, ein Zielfeld, die Zielzone oder die Sperrzone antippen, dann hier oder mit der Entf-Taste. Zonen gehen auch über die eingeblendeten Angaben unter „Bewertung“ weg."
              icon="✕"
              disabled={!selectedBallId && !selectedPathId && !selectedZone && !selectedFieldId}
              onClick={removeSelected}
            />
          </div>
        </div>

        <div className="builder__stage">
          <BuilderCanvas orientation={orientation} showAim={showAim} />
        </div>
      </div>

      <div className="builder__actions">
        {mode === 'path' ? (
          <>
            <span className="small muted">
              {selectedPathId
                ? 'Auf den Tisch tippen setzt weitere Punkte.'
                : 'Auf eine Kugel tippen startet den Weg.'}
            </span>
            <span className="spacer" />
            <select
              className="select"
              style={{ width: 170 }}
              value={useBuilder.getState().pathRole}
              onChange={(e) => useBuilder.getState().setPathRole(e.target.value as BallPath['role'])}
            >
              <option value="cue">Weg der Weißen</option>
              <option value="object">Weg der Objektkugel</option>
              <option value="secondary">Weiterer Weg</option>
              <option value="route">Laufweg mit Pfeil</option>
            </select>
            <button className="btn btn--sm" onClick={addRailBounce}>
              Bande anhängen
            </button>
            <button
              className="btn btn--sm btn--primary"
              onClick={() => {
                useBuilder.getState().select(null, null)
                useBuilder.getState().setMode('select')
              }}
            >
              Weg fertig
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn--sm"
              title="Volles Dreieck auf den Fußpunkt stellen"
              onClick={() => useBuilder.getState().change((s) => applyRack(s, 'eight'))}
            >
              Rack 8
            </button>
            <button
              className="btn btn--sm"
              title="Neuner-Raute auf den Fußpunkt stellen"
              onClick={() => useBuilder.getState().change((s) => applyRack(s, 'nine'))}
            >
              Rack 9
            </button>
            <button
              className="btn btn--sm"
              disabled={!hatObjektbaelle}
              title={
                hatObjektbaelle
                  ? 'Objektkugeln zufällig über den Tisch verteilen'
                  : 'Diese Übung hat keine Objektkugeln'
              }
              onClick={() => useBuilder.getState().change((s) => shuffleObjectBalls(s))}
            >
              Mischen
            </button>
            <div className="builder__sep builder__sep--v" />
            <button className="btn btn--sm" onClick={() => useBuilder.getState().change((s) => mirrorShot(s, 'horizontal'))}>
              Spiegeln ↕
            </button>
            <button className="btn btn--sm" onClick={() => useBuilder.getState().change((s) => mirrorShot(s, 'vertical'))}>
              Spiegeln ↔
            </button>
            <button className="btn btn--sm" onClick={() => void resetShot()}>
              Zurücksetzen
            </button>
            {/* Gehoert zu den Aufbauhilfen: eine Reihe ist derselbe Aufbau
                mehrfach, nicht eine Eigenschaft der einen Uebung. */}
            <button className="btn btn--sm" onClick={() => setSeriesOpen(true)}>
              Reihe erzeugen
            </button>
            {/* Zwischen zwei Abstandhaltern, damit die Leiste in der Mitte
                steht und nicht an den Knoepfen klebt. */}
            <span className="spacer" />
            <BallStrip />
            <span className="spacer" />
            {!isNew && (
              <>
                <button className="btn btn--sm" onClick={() => void duplicate()}>
                  Duplizieren
                </button>
                {/* Ein unberuehrter mitgelieferter Stoss wird hier nicht
                    geloescht: die Stossseite bot das schon nie an, und die
                    naechste Aktualisierung der Sammlung holte ihn ohnehin
                    wieder. Wer ihn aendert und speichert, hat seine eigene
                    Fassung (siehe save) - dann steht der Knopf da. */}
                {shot.builtIn !== true && (
                  <>
                    <div className="builder__sep builder__sep--v" />
                    <button className="btn btn--sm btn--danger" onClick={() => void remove()}>
                      Übung löschen
                    </button>
                  </>
                )}
              </>
            )}
            {/* Der Knopf benennt die Handlung, nicht den Inhalt: "Attribute"
                war Fachsprache und sagte nicht, dass er den Bereich klappt. */}
            <button
              className="btn btn--sm"
              aria-expanded={panelOpen}
              onClick={() => setPanelOpen((v) => !v)}
            >
              {panelOpen ? 'Angaben ausblenden ▾' : 'Angaben einblenden ▴'}
            </button>
          </>
        )}
      </div>

      <SelectionBar />

      <FeasibilityHints shot={shot} />

      {panelOpen && <AttributesPanel />}

      {seriesOpen && (
        <SeriesDialog
          shot={shot}
          onCreate={(neue) => void createSeries(neue)}
          onClose={() => setSeriesOpen(false)}
        />
      )}

      {shareOpen && (
        <Suspense fallback={null}>
          <ShareDialog shot={shot} onClose={() => setShareOpen(false)} />
        </Suspense>
      )}
    </div>
  )
}

interface ToolProps {
  label: string
  icon: string
  /** Laengerer Text fuer die Kurzhilfe, wenn die Beschriftung knapp ist. */
  title?: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
}

function Tool({ label, icon, title, active, disabled, onClick }: ToolProps) {
  return (
    <button
      className={`builder__tool${active ? ' is-on' : ''}`}
      onClick={onClick}
      disabled={disabled}
      title={title ?? label}
    >
      <span aria-hidden style={{ fontSize: 18 }}>
        {icon}
      </span>
      <span className="builder__tool-label">{label}</span>
    </button>
  )
}
