/**
 * Die Ballleiste: alle Baelle an einer Stelle, einzeln waehlbar.
 *
 * Bis 0.21.8 vergab der Baukasten die Nummer selbst - immer die kleinste
 * freie. Wer die 9 auf den Tisch legen wollte, musste acht Baelle davor
 * legen oder "Rack 9" nehmen und den Rest wieder wegraeumen.
 *
 * Ein Tippen hier bedeutet zweierlei, je nachdem, wo der Ball ist: Liegt er
 * noch nicht auf dem Tisch, ist er der naechste, der gelegt wird. Liegt er
 * schon, wird er ausgewaehlt - derselbe Ring wie beim Antippen im Diagramm.
 * Entschieden wird das in einem Stueck im Store (ballWaehlen), damit beide
 * Faelle an einer Stelle stehen und sich pruefen lassen.
 *
 * Gezeichnet werden die Baelle mit ballStyle() - derselben Quelle wie auf
 * dem Tisch. Eine zweite Farbtabelle wuerde beim naechsten Umfaerben
 * auseinanderlaufen.
 */

import { useId } from 'react'
import { ballStyle, CUE_FILL } from '@/components/table/balls'
import { useBuilder } from './store'

/** Die fuenfzehn Nummern eines Poolsatzes. */
const NUMMERN = Array.from({ length: 15 }, (_, i) => i + 1)

const GROESSE = 24

/** Ein Ball der Leiste, in denselben Farben wie im Diagramm. */
function BallBild({ nummer }: { nummer: number | null }) {
  // React-Ids enthalten Doppelpunkte; die stoeren in url(#...).
  const uid = useId().replace(/:/g, '')
  const style = ballStyle(nummer ?? undefined)
  const r = 4.6

  return (
    <svg viewBox="-5 -5 10 10" width={GROESSE} height={GROESSE} aria-hidden focusable="false">
      {nummer === null ? (
        <circle r={r} fill={CUE_FILL} stroke="#c9c3b2" strokeWidth={0.4} />
      ) : style.striped ? (
        <>
          <defs>
            <clipPath id={`leiste-${uid}`}>
              <circle r={r} />
            </clipPath>
          </defs>
          <circle r={r} fill="#f4f1e8" />
          <rect
            x={-r}
            y={-r * 0.55}
            width={r * 2}
            height={r * 1.1}
            fill={style.fill}
            clipPath={`url(#leiste-${uid})`}
          />
          <circle r={r} fill="none" stroke="#c9c3b2" strokeWidth={0.4} />
        </>
      ) : (
        <circle r={r} fill={style.fill} stroke="#c9c3b2" strokeWidth={0.4} />
      )}

      {nummer !== null && (
        <>
          <circle r={r * 0.52} fill="#f7f4ea" opacity={style.striped ? 1 : 0.95} />
          <text
            x={0}
            y={0}
            fill="#20241f"
            fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
            fontSize={nummer > 9 ? 3 : 3.6}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {nummer}
          </text>
        </>
      )}
    </svg>
  )
}

export function BallStrip() {
  const balls = useBuilder((s) => s.shot.balls)
  const selectedBallId = useBuilder((s) => s.selectedBallId)
  const pendingNumber = useBuilder((s) => s.pendingNumber)
  const mode = useBuilder((s) => s.mode)
  const ballWaehlen = useBuilder((s) => s.ballWaehlen)

  const weisser = balls.find((b) => b.kind === 'cue')
  // Der Weisse ist gewaehlt, wenn er liegt und markiert ist - oder wenn das
  // Werkzeug fuer ihn ansteht.
  const weisserAn = weisser ? weisser.id === selectedBallId : mode === 'addCue'

  const knopf = (
    schluessel: string,
    name: string,
    titel: string,
    an: boolean,
    liegt: boolean,
    bild: number | null,
    onClick: () => void,
  ) => (
    <button
      key={schluessel}
      type="button"
      className={`builder__ball${an ? ' is-on' : ''}${liegt ? ' is-liegt' : ''}`}
      aria-label={name}
      aria-pressed={an}
      title={titel}
      onClick={onClick}
    >
      <BallBild nummer={bild} />
    </button>
  )

  return (
    <div className="builder__balls" role="group" aria-label="Kugeln">
      {/* Der Name sagt, was das Tippen tut, nicht bloss welche Kugel es ist:
          beides steht in derselben Leiste nebeneinander, und "Weiße" heisst
          links in der Werkzeugleiste schon ein Knopf. */}
      {knopf(
        'cue',
        weisser ? 'Weiße auswählen' : 'Weiße legen',
        weisser
          ? 'Die Weiße liegt auf dem Tisch – antippen wählt sie aus'
          : 'Die Weiße als Nächstes aufs Tuch setzen',
        weisserAn,
        Boolean(weisser),
        null,
        () => ballWaehlen('cue'),
      )}
      <span className="builder__balls-sep" aria-hidden />
      {NUMMERN.map((n) => {
        const liegt = balls.find((b) => b.number === n)
        const an = liegt ? liegt.id === selectedBallId : pendingNumber === n
        return knopf(
          `n${n}`,
          liegt ? `Kugel ${n} auswählen` : `Kugel ${n} legen`,
          liegt
            ? `Kugel ${n} liegt auf dem Tisch – antippen wählt sie aus`
            : `Kugel ${n} als Nächstes aufs Tuch setzen`,
          an,
          Boolean(liegt),
          n,
          () => ballWaehlen(n),
        )
      })}
    </div>
  )
}
