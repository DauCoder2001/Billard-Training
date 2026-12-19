import { Suspense, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { lazyChunk } from '@/app/lazyChunk'
import { useActivePlayer, useApp } from '@/app/store'
import { ShotDiagram } from '@/components/table/ShotDiagram'
import { storageErrorText } from '@/data/errors'
import { useSessions, useShot } from '@/data/hooks'
import {
  deleteShot,
  keepOwnVersion,
  resetToTemplate,
  toggleFavorite,
} from '@/data/repositories/shots'
import { seedShotById } from '@/data/seed/drills'
import { familySiblings } from '@/data/seed/drills/familien'
import { POCKET_BY_ID } from '@/domain/geometry'
import { hasNewerTemplate } from '@/domain/seedStamp'
import { cueApproachPoint, objectAimPoint, objectBalls } from '@/domain/shot'
import { speedLabel, speedName } from '@/domain/tempo'
import {
  hasObjectBall,
  longestRun,
  pocketCounts,
  pocketIsAim,
  pocketRate,
  proficiencyFor,
  scratchRate,
  shotMode,
} from '@/domain/scoring'
import {
  MAX_ATTEMPTS,
  MIN_ATTEMPTS,
  formatAttempts,
  SHOT_TYPE_LABELS,
  type ScoringMode,
  type SessionFormat,
  type Shot,
} from '@/domain/types'
import { ProficiencyBadge, SkillChips, Stat } from '@/ui/bits'
import { useDialogs } from '@/ui/Dialogs'
import { focusPageHeading } from '@/ui/focus'
import { Sparkline } from '@/features/stats/charts'
import { TemplateDialog } from './TemplateDialog'
import { prozent } from '@/domain/text'

/** Die Formen einer Einheit; bei zaehlenden Uebungen zaehlen Durchgaenge. */
function formate(gezaehlt: boolean): { id: SessionFormat; label: string; attempts: number | null }[] {
  return [
    { id: 'quick', label: 'Kurz', attempts: formatAttempts('quick', gezaehlt) },
    { id: 'standard', label: 'Standard', attempts: formatAttempts('standard', gezaehlt) },
    { id: 'deep', label: 'Intensiv', attempts: formatAttempts('deep', gezaehlt) },
    { id: 'custom', label: 'Frei', attempts: null },
  ]
}

// Der Teilen-Dialog bringt den QR-Code-Erzeuger mit und wird nur auf Druck
// geoeffnet: er kommt als eigenes Buendel nach.
const ShareDialog = lazyChunk(() =>
  import('@/features/share/ShareDialog').then((m) => ({ default: m.ShareDialog })),
)

/**
 * Was bei welcher Wertung zaehlt - ein Satz je Art.
 *
 * Als Record ueber ScoringMode, nicht als Kette aus Fragezeichen: so
 * meldet das Typpruefen eine neue Wertungsart, statt sie unter den
 * letzten Zweig fallen zu lassen.
 */
/**
 * Was die Legende unter dem Tisch nennt: nur, was das Bild auch zeigt.
 *
 * Die Ziellinie (AimLayer) zeichnet den Weg der Objektkugel und den Anlauf
 * der Weissen gestrichelt, sobald es Weisse, Objektkugel und Ziel gibt -
 * auch ohne gezeichneten Weg. Deshalb zaehlt sie hier mit.
 */
function legende(shot: Shot) {
  const ziellinie = Boolean(cueApproachPoint(shot) && objectBalls(shot)[0] && objectAimPoint(shot))
  const weg = (rolle: string) => shot.paths.some((p) => p.role === rolle)
  return {
    weisse: shot.balls.some((b) => b.kind === 'cue'),
    objektWeg: weg('object') || ziellinie,
    weissenWeg: weg('cue') || ziellinie,
    laufweg: weg('route'),
    felder: Boolean(shot.fields?.length),
    zielzone: Boolean(shot.scoring.targetZone),
  }
}

const WERTUNG_TEXT: Record<ScoringMode, string> = {
  pocket: 'Gewertet wird nur, ob die Kugel fällt.',
  contact: 'Gewertet wird nur, ob die Objektkugel getroffen wird.',
  position: 'Gewertet wird nur, wo die Weiße liegen bleibt.',
  'pocket+position': 'Gewertet werden Treffer und die Lage der Weißen.',
  'pocket+breakout': 'Gewertet werden Treffer und der geöffnete Cluster – je zur Hälfte.',
  run: 'Gewertet wird, wie viele Kugeln am Stück fallen – ein Versuch ist ein ganzer Lauf.',
  count: 'Gewertet werden die Punkte je Durchgang – ein Versuch ist ein ganzer Durchgang.',
}

export function ShotDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dialogs = useDialogs()
  const shot = useShot(id)
  const player = useActivePlayer()
  const settings = useApp((s) => s.settings)
  const sessions = useSessions(player?.id ?? null)
  const [shareOpen, setShareOpen] = useState(false)
  const [vorlageOffen, setVorlageOffen] = useState(false)

  const history = useMemo(
    () =>
      (sessions ?? [])
        .filter((s) => s.shotId === id && s.finishedAt !== null)
        .sort((a, b) => (a.finishedAt ?? 0) - (b.finishedAt ?? 0)),
    [sessions, id],
  )

  if (shot === undefined) {
    return (
      <div className="page">
        <p className="muted">Wird geladen …</p>
      </div>
    )
  }
  if (shot === null) {
    return (
      <div className="page">
        <h1>Übung nicht gefunden</h1>
        <Link className="btn" to="/library">
          Zu den Übungen
        </Link>
      </div>
    )
  }

  const last = history[history.length - 1]
  const best = history.reduce((a, s) => Math.max(a, s.score), 0)
  const allAttempts = history.flatMap((s) => s.results)
  // Siehe Trefferquote weiter unten: ohne Objektball ist nichts einzulochen.
  // Zwei Gruende, warum bei der Trefferquote ein Strich statt einer Zahl
  // steht - und sie lesen sich verschieden: eine Uebung aus nur dem Weissen
  // hat nichts einzulochen, bei einer Safe soll der Ball gerade nicht
  // fallen. In beiden Faellen waeren 0 Prozent kein schlechtes Ergebnis.
  const zaehltEinlochen = pocketCounts(shot)
  const zeichen = legende(shot)
  const lauf = shotMode(shot) === 'run'
  const grund = !hasObjectBall(shot)
    ? 'nichts einzulochen'
    : lauf
      ? 'gezählt wird die Serie'
      : shotMode(shot) === 'count'
        ? 'gezählt werden Punkte je Durchgang'
        : 'Einlochen zählt nicht'
  const pocket = shot.target.pocketId ? POCKET_BY_ID[shot.target.pocketId] : null
  // Eine uebernommene Uebung, deren Vorlage seither ueberarbeitet wurde.
  // Siehe domain/seedStamp.ts: ohne diesen Hinweis ginge die Korrektur
  // stillschweigend an ihr vorbei.
  const vorlage = seedShotById(shot.id)
  const ueberarbeitet = hasNewerTemplate(shot, vorlage)

  const FORMATS = formate(shotMode(shot) === 'count')

  const startTraining = async (format: SessionFormat) => {
    let attempts = FORMATS.find((f) => f.id === format)?.attempts ?? null
    const gezaehlt = shotMode(shot) === 'count'
    // Solange fragen, bis eine lesbare Zahl dasteht oder abgebrochen wird.
    // Eine Eingabe zu deuten, die keine Zahl ist, waere geraten: "abc" ergab
    // frueher stillschweigend eine Einheit mit einem einzigen Versuch.
    let eingabe = gezaehlt ? '3' : '15'
    let hinweis = `Eine Zahl zwischen ${MIN_ATTEMPTS} und ${MAX_ATTEMPTS}.`
    while (attempts === null) {
      const answer = await dialogs.prompt({
        title: gezaehlt ? 'Wie viele Durchgänge?' : 'Wie viele Versuche?',
        message: hinweis,
        label: 'Anzahl',
        initial: eingabe,
      })
      if (answer === null) return
      eingabe = answer
      const n = Math.round(Number(answer.trim()))
      if (answer.trim() && Number.isFinite(n) && n >= MIN_ATTEMPTS && n <= MAX_ATTEMPTS) {
        attempts = n
      } else {
        hinweis = `Das ist keine Zahl zwischen ${MIN_ATTEMPTS} und ${MAX_ATTEMPTS}.`
      }
    }
    navigate(`/train/${shot.id}?format=${format}&attempts=${attempts}`)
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
    navigate('/library', { replace: true })
  }

  const markieren = async () => {
    try {
      await toggleFavorite(shot.id)
    } catch (err) {
      dialogs.toast(`Nicht gespeichert: ${storageErrorText(err)}`, 'error')
    }
  }

  // Beide Wege raeumen den Hinweis weg, aus dem heraus sie angestossen
  // wurden - der Knopf unter dem Finger verschwindet also. Ohne das
  // Weiterreichen des Fokus bliebe er auf dem Seitenkoerper haengen, und wer
  // mit der Tastatur arbeitet, faengt wieder ganz vorn an.
  //
  // Keine eigene Rueckfrage mehr: der Vergleich im Dialog zeigt beide
  // Fassungen nebeneinander und sagt darueber, was verloren geht.
  const zuruecksetzen = async () => {
    setVorlageOffen(false)
    try {
      await resetToTemplate(shot.id)
    } catch (err) {
      dialogs.toast(`Nicht zurückgesetzt: ${storageErrorText(err)}`, 'error')
      return
    }
    focusPageHeading()
    dialogs.toast('Auf Vorlage zurückgesetzt', 'ok')
  }

  const eigeneBehalten = async () => {
    setVorlageOffen(false)
    try {
      await keepOwnVersion(shot.id)
    } catch (err) {
      dialogs.toast(`Nicht gespeichert: ${storageErrorText(err)}`, 'error')
      return
    }
    focusPageHeading()
  }

  // Andere Stufen derselben Familie, etwa bei den Vier Amigos (0.134.0).
  const geschwister = familySiblings(shot.id)

  return (
    <div className="page stack">
      <div className="page__head">
        <div>
          <Link className="btn btn--sm btn--ghost" to="/library">
            ← Übungen
          </Link>
          <h1 style={{ marginTop: 6 }}>{shot.name}</h1>
          {shot.description && <p className="page__sub">{shot.description}</p>}
        </div>
        <div className="stack" style={{ gap: 10, alignItems: 'flex-end' }}>
          <div className="row row--tight">
            <button
              className={`chip${shot.favorite ? ' is-on' : ''}`}
              onClick={() => void markieren()}
            >
              ★ Favorit
            </button>
            <button className="btn btn--sm" onClick={() => setShareOpen(true)}>
              Teilen
            </button>
            <button className="btn btn--sm" onClick={() => navigate(`/builder/${shot.id}`)}>
              Bearbeiten
            </button>
          </div>
          {geschwister.length > 0 && (
            <div className="row row--tight" role="group" aria-label="Wechsel auf">
              <span className="small muted">Wechsel auf:</span>
              {geschwister.map((m) => (
                <Link key={m.id} className="chip" to={`/shot/${m.id}`} style={{ textDecoration: 'none' }}>
                  {m.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {ueberarbeitet && (
        <div className="card card--flat stack">
          <strong>Von dieser Übung gibt es eine überarbeitete Vorlage.</strong>
          <span className="small muted">
            Du hast diese mitgelieferte Übung einmal gespeichert – seitdem wurde die Vorlage
            überarbeitet. Deine Fassung bleibt, solange du nichts anderes sagst.
          </span>
          <div className="row row--tight">
            <button className="btn btn--sm" onClick={() => setVorlageOffen(true)}>
              Vorlage ansehen
            </button>
            <button className="btn btn--sm" onClick={() => void eigeneBehalten()}>
              Meine Fassung behalten
            </button>
          </div>
        </div>
      )}

      <div className="detail">
        <div className="stack">
          <ShotDiagram
            shot={shot}
            orientation={settings.orientation}
            clothColor={settings.clothColor}
            railColor={settings.railColor}
            showAim
          />
          <div className="row row--tight small muted" aria-label="Legende">
            {zeichen.weisse && <span>◍ Weiße</span>}
            {zeichen.objektWeg && <span style={{ color: 'var(--accent)' }}>— Weg der Objektkugel</span>}
            {zeichen.weissenWeg && <span>--- Weg der Weißen</span>}
            {zeichen.laufweg && <span>→ Laufweg</span>}
            {zeichen.felder && <span>▭ Zielfelder</span>}
            {zeichen.zielzone && <span style={{ color: 'var(--accent)' }}>◎ Zielzone</span>}
          </div>
        </div>

        <div className="stack">
          <div className="card stack">
            <h2>Trainieren</h2>
            <div className="row row--tight">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  className={`btn${f.id === 'standard' ? ' is-on' : ''}`}
                  onClick={() => void startTraining(f.id)}
                >
                  {f.label}
                  {f.attempts ? ` · ${f.attempts}` : ''}
                </button>
              ))}
            </div>
            <span className="small muted">
              {WERTUNG_TEXT[shotMode(shot)]}
            </span>
          </div>

          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
            <Stat
              label="Letztes Ergebnis"
              value={last ? prozent(last.score) : '–'}
              hint={last ? new Date(last.finishedAt ?? 0).toLocaleDateString('de-DE') : 'noch nie geübt'}
            />
            <Stat label="Bestwert" value={history.length ? prozent(best) : '–'} />
            <Stat label="Einheiten" value={history.length} />
            {/* Bei einem Lauf zaehlt die Serienlaenge, nicht der einzelne
                Ball - dort steht der Rekord statt der Trefferquote. */}
            {lauf ? (
              <Stat
                label="Längster Lauf"
                value={allAttempts.length ? longestRun(allAttempts) : '–'}
                hint={allAttempts.length ? 'Kugeln am Stück' : 'noch nie geübt'}
              />
            ) : (
              <Stat
                label="Trefferquote"
                value={
                  zaehltEinlochen && allAttempts.length
                    ? prozent(pocketRate(allAttempts))
                    : '–'
                }
                hint={
                  allAttempts.length
                    ? `${zaehltEinlochen ? '' : grund + ' · '}Kratzer ${prozent(
                        scratchRate(allAttempts),
                      )}`
                    : zaehltEinlochen
                      ? undefined
                      : grund
                }
              />
            )}
          </div>

          {history.length > 1 && (
            <div className="card stack">
              <h3>Verlauf</h3>
              <Sparkline values={history.map((s) => s.score)} />
              <span className="small muted">{history.length} Einheiten, älteste links.</span>
            </div>
          )}

          <div className="card stack">
            <h3>Eigenschaften</h3>
            <div className="row small">
              <span className="muted">Art</span>
              <strong>{SHOT_TYPE_LABELS[shot.attributes.shotType]}</strong>
              <span className="muted">Schwierigkeit</span>
              <strong>{shot.attributes.difficulty}/10</strong>
              <span className="muted">Tempo</span>
              <strong title="So weit würde die Weiße von der Kopflinie aus allein rollen">
                {speedLabel(shot.attributes.speed)} · {speedName(shot.attributes.speed)}
              </strong>
              <span className="muted">Schnittwinkel</span>
              <strong>{shot.attributes.cutAngle.toFixed(1)}°</strong>
            </div>
            {/* Wo das Einlochen nicht zaehlt, gibt es keine Zieltasche - bei
                einer Safe soll der Ball gerade nicht fallen. Gerechnet wird
                aus ihr weiterhin: Geisterball, Ziellinie und Schnittwinkel
                haengen an ihr (shot.ts, computeCutAngle). Sie ist dort die
                Anspielrichtung, kein Ziel, und hat als "Zieltasche" nichts
                neben einem Hinweis zu suchen, der das Gegenteil sagt. */}
            {pocket && pocketIsAim(shot) && (
              <div className="small muted">Zieltasche: {pocket.label}</div>
            )}
            <SkillChips skills={shot.attributes.skills} />
            {last && (
              <div className="row">
                <span className="muted small">Einstufung</span>
                <ProficiencyBadge value={proficiencyFor(last.score, shot.scoring.thresholds)} />
              </div>
            )}
          </div>

          {shot.coachNotes && (
            <div className="card stack">
              <h3>Hinweis</h3>
              <p style={{ margin: 0 }}>{shot.coachNotes}</p>
            </div>
          )}

          {!shot.builtIn && (
            <div className="row">
              <button className="btn btn--sm btn--danger" onClick={() => void remove()}>
                Übung löschen
              </button>
            </div>
          )}
        </div>
      </div>

      {shareOpen && (
        <Suspense fallback={null}>
          <ShareDialog shot={shot} onClose={() => setShareOpen(false)} />
        </Suspense>
      )}

      {vorlageOffen && vorlage && (
        <TemplateDialog
          shot={shot}
          template={vorlage}
          onReset={() => void zuruecksetzen()}
          onKeep={() => void eigeneBehalten()}
          onClose={() => setVorlageOffen(false)}
        />
      )}
    </div>
  )
}
