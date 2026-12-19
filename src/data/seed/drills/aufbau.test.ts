/**
 * Die mitgelieferten Uebungen mit festem Aufbau (aufbau.ts).
 *
 * Hier wird nichts aus einem Stoss gerechnet, also auch nichts gegen die
 * Rechnung geprueft. Statt dessen: liegt alles auf dem Tisch, passen
 * Nummern und Bandenabstand zu dem, was der Baukasten daraus machen wuerde,
 * und endet jeder Laufweg in einem Feld?
 */

import { describe, expect, it } from 'vitest'
import { SEED_VERSION } from '@/data/bootstrap'
import { feasibilityHints } from '@/domain/feasibility'
import {
  POCKET_BY_ID,
  SPIN_MARK_SIZE,
  TABLE,
  cutAngle,
  ghostBall,
  pocketAimPoint,
} from '@/domain/geometry'
import type { Point } from '@/domain/types'
import { atRailGap, clampField, numberCueBalls } from '@/features/builder/store'
import { AUFBAUTEN } from './aufbau'
import { LAYOUT_IDS, seedShots } from './index'

const R = TABLE.ballRadius
const layouts = seedShots().filter((s) => LAYOUT_IDS.has(s.id))

describe('Mitgelieferte Uebungen mit festem Aufbau', () => {
  it('stehen in der Sammlung, je einmal', () => {
    expect(layouts).toHaveLength(AUFBAUTEN.length)
    expect(layouts.map((s) => s.id)).toEqual([
      'builtin-tempo-vier-felder',
      'builtin-tempo-kopffeld',
      'builtin-tempo-viertel',
      'builtin-tempo-eins-bis-vier',
      'builtin-stoss-geradlinigkeit',
      'builtin-nachlauf-ecke',
      'builtin-ruecklauf-bande',
      'builtin-kleiner-positionsbereich-1',
      'builtin-kleiner-positionsbereich-2',
      'builtin-grosser-positionsbereich-1',
      'builtin-grosser-positionsbereich-2',
      'builtin-press-bande-1',
      'builtin-press-bande-2',
      'builtin-endlos-positionsuebung',
      'builtin-langer-gerader-ball',
      'builtin-langer-winkliger-ball',
      'builtin-kugel-vor-langer-bande',
      'builtin-kugel-vor-mitteltasche',
      'builtin-kugel-vor-kurzer-bande',
      'builtin-neun-ball-situation',
      'builtin-winkel-baelle',
      'builtin-nachlauf-wirkung',
      'builtin-ruecklauf-wirkung',
      'builtin-kleiner-positionsbereich',
      'builtin-positionsbereich-endlos',
      'builtin-grosser-positionsbereich',
      'builtin-grosser-positionsbereich-endlos',
      'builtin-press-bande',
      'builtin-standardball-1',
      'builtin-standardball-2',
      'builtin-standardball-3',
      'builtin-standardball-4',
      'builtin-standardball-5',
      'builtin-acht-ball-situation',
      'builtin-winkel-staffel',
      'builtin-taschen-ansage',
      'builtin-stoppball',
      'builtin-austauschball',
      'builtin-zugball',
      'builtin-nachlaeufer',
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `builtin-standard-position-${n}`),
      'builtin-vier-mal-vier',
      'builtin-treffsicherheit-2',
      'builtin-sechs-kugeln-position-1',
      'builtin-endlos-kleiner-bereich',
      'builtin-stoss-geradlinigkeit-speed-3',
      'builtin-nachlauf-tasche',
      'builtin-ruecklauf-zone',
      'builtin-kleiner-positionsbereich-3',
      'builtin-kleiner-positionsbereich-4',
      'builtin-grosser-positionsbereich-3',
      'builtin-grosser-positionsbereich-4',
      'builtin-press-bande-3',
      'builtin-press-bande-4',
      'builtin-endlos-uebung',
      ...[1, 2, 3, 4, 5].map((n) => `builtin-standardpositionsball-${n}`),
      'builtin-neun-ball-situation-2',
      'builtin-geradlinigkeit-fokussierung-1',
      'builtin-winkel-fokussierung-1',
      'builtin-alternative-neun-ball-situation',
      'builtin-endlos-press-bande',
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `builtin-standardposition-fortgeschritten-${n}`),
      'builtin-spielball-richtung-1',
      'builtin-spielball-richtung-2',
      'builtin-stoss-geradlinigkeit-speed-4',
      'builtin-ruecklaeufer',
      'builtin-kleiner-positionsbereich-5',
      'builtin-kleiner-positionsbereich-6',
      'builtin-grosser-positionsbereich-5',
      'builtin-grosser-positionsbereich-6',
      'builtin-winkel-reihe-1',
      'builtin-winkel-kreuz',
      'builtin-lange-baelle-1',
      'builtin-lange-baelle-2',
      'builtin-neun-ball-situation-3',
      'builtin-neun-ball-situation-4',
      'builtin-bandenbaelle',
      'builtin-press-bande-5',
      'builtin-press-bande-6',
      'builtin-zugball-dosierung',
      'builtin-ueber-die-bande',
      ...[1, 2, 3].map((n) => `builtin-spot-on-the-wall-${n}`),
      'builtin-positionsuebung-luecken',
      'builtin-nach-rueck-laeufer-a',
      'builtin-nach-rueck-laeufer-b',
      'builtin-positionsuebung-winkel-a',
      'builtin-positionsuebung-winkel-b',
      'builtin-halbkreis-mitteltasche-a',
      'builtin-halbkreis-mitteltasche-b',
      'builtin-mal-system-kurze-bande-ecke',
      'builtin-mal-system-kurze-bande-mitteltasche',
      'builtin-zwei-minuten-challenge',
      'builtin-safe-hinter-die-9',
      'builtin-safe-ueber-drei-banden',
      'builtin-safe-endlos-bande-gegen-bande',
      'builtin-safe-stoppen-und-verstecken',
      'builtin-safe-drei-banden-zwei-wege',
      'builtin-safe-anrollen-und-anschmiegen',
      'builtin-safe-gleicher-abstand-sperrkugeln',
      'builtin-safe-gleicher-abstand-banden',
      'builtin-safe-gleicher-abstand-neun-dazwischen',
      'builtin-safe-gleicher-abstand-selbst-versteckt',
      'builtin-safe-kurze-bruecke-halbvoll',
      'builtin-safe-kurze-bruecke-voll',
      'builtin-safe-kurze-bruecke-eingeklemmt',
      'builtin-safe-auseinander-lange-bande',
      'builtin-safe-in-die-sperrkugeln',
      'builtin-safe-duenn-verstecken',
      'builtin-safe-lang-natuerlicher-winkel',
      'builtin-safe-lang-innerer-effet',
      'builtin-safe-kick-und-stehen-bleiben',
      'builtin-safe-ruecklaeufer-verstecken',
      'builtin-safe-stopp-zwei-banden',
      'builtin-safe-erst-bande-dann-duenn',
      'builtin-safe-bande-kugel-bande',
      'builtin-referenzlinie-1-kurze-bande',
      'builtin-referenzlinie-1-lange-bande',
      'builtin-referenzlinie-2-kopfpunkt-fusspunkt',
      'builtin-referenzlinie-3-45-grad',
    ])
  })

  it('zaehlen Treffer von Hand und haben keine Tasche', () => {
    for (const s of layouts) {
      expect(s.builtIn).toBe(true)
      expect(s.scoring.mode, s.id).toBe('count')
      expect(s.scoring.countMax, s.id).toBeGreaterThan(0)
      expect(s.target.pocketId, s.id).toBeNull()
      expect(s.scoring.targetZone, s.id).toBeNull()
    }
  })

  it('melden im Baukasten keinen Hinweis', () => {
    for (const s of layouts) expect(feasibilityHints(s).map((h) => h.text), s.id).toEqual([])
  })

  it('nummerieren die Weissen so, wie der Baukasten es taete', () => {
    for (const s of layouts) expect(numberCueBalls(s.balls), s.id).toEqual(s.balls)
  })

  it('legen jeden Ball genau auf seinen Abstand zur Bande', () => {
    for (const s of layouts) {
      for (const b of s.balls) {
        if (!b.railGap) continue
        const soll = atRailGap(b, b.railGap)
        expect(b.x, `${s.id} ${b.id}`).toBeCloseTo(soll.x, 9)
        expect(b.y, `${s.id} ${b.id}`).toBeCloseTo(soll.y, 9)
      }
    }
  })

  it('halten Felder und Wege auf dem Tisch', () => {
    for (const s of layouts) {
      for (const f of s.fields ?? []) {
        expect(clampField(f), `${s.id} ${f.id}`).toEqual(f)
        // Ein Feld mit duennem Rahmen deutet nur eine Endlage an und bleibt
        // ohne Aufschrift (Safe-Uebungen); jedes andere traegt eine.
        if (!f.thinFrame) expect(f.label.trim().length, `${s.id} ${f.id}`).toBeGreaterThan(0)
      }
      for (const p of s.paths) {
        // Ein Weg haengt an einem Ball - oder er beginnt frei an einem
        // Punkt auf dem Tisch (Ruecklauf-Wirkung).
        if (p.ballId) expect(s.balls.some((b) => b.id === p.ballId), `${s.id} ${p.id}`).toBe(true)
        else {
          expect(p.from, `${s.id} ${p.id}`).toBeTruthy()
          expect(p.from!.x >= R && p.from!.x <= TABLE.length - R, `${s.id} ${p.id}`).toBe(true)
          expect(p.from!.y >= R && p.from!.y <= TABLE.width - R, `${s.id} ${p.id}`).toBe(true)
        }
        for (const { to } of p.segments) {
          // Eine Kugel, die auf die Backe einer Tasche zielt, endet in der
          // Muendung - hoechstens eine Kugelbreite von deren Mitte.
          const inMuendung = Object.values(POCKET_BY_ID).some(
            (t) => Math.hypot(to.x - pocketAimPoint(t).x, to.y - pocketAimPoint(t).y) <= TABLE.ballDiameter,
          )
          // Ebenso eine Weisse, die selbst in die Tasche laeuft (Spot on the Wall).
          if ((p.role === 'object' || p.role === 'cue') && inMuendung) continue
          expect(to.x >= R && to.x <= TABLE.length - R, `${s.id} ${p.id}`).toBe(true)
          expect(to.y >= R && to.y <= TABLE.width - R, `${s.id} ${p.id}`).toBe(true)
        }
      }
    }
  })

  it('lassen jeden Laufweg in einem Feld enden', () => {
    for (const s of layouts) {
      for (const p of s.paths.filter((q) => q.role === 'route')) {
        const ende = p.segments[p.segments.length - 1].to
        const feld = (s.fields ?? []).find(
          (f) => ende.x >= f.x && ende.x <= f.x + f.w && ende.y >= f.y && ende.y <= f.y + f.h,
        )
        expect(feld, `${s.id} ${p.id}`).toBeDefined()
      }
    }
  })

  it('kommen mit einer SEED_VERSION, die es schon gibt', () => {
    for (const spec of AUFBAUTEN) expect(spec.since ?? 1).toBeLessThanOrEqual(SEED_VERSION)
  })
})

describe('Geschwindigkeits-Kontrolle', () => {
  const s = layouts.find((x) => x.id === 'builtin-tempo-vier-felder')!

  it('legt vier Objektkugeln zwei Kugeln vor die untere Bande, jede in ihr Feld', () => {
    // Gespielt wird ohne Weisse: der Queue trifft die Kugeln selbst.
    expect(s.balls.some((b) => b.kind === 'cue')).toBe(false)
    expect(s.balls.map((b) => [b.kind, b.number, b.x, b.y])).toEqual([
      ['object', 1, 62.5, R + 4 * R],
      ['object', 2, 37.5, R + 4 * R],
      ['object', 3, 87.5, R + 4 * R],
      ['object', 4, 12.5, R + 4 * R],
    ])
    // Wohin jeder Weisse soll: das Feld, in dem sein Laufweg endet.
    const ziel = (nr: number) => {
      const weg = s.paths.find((p) => p.ballId === `k${nr}`)!
      const e = weg.segments[weg.segments.length - 1].to
      return s.fields!.find((f) => e.x >= f.x && e.x <= f.x + f.w && e.y >= f.y && e.y <= f.y + f.h)
        ?.label
    }
    expect([1, 2, 3, 4].map(ziel)).toEqual(['Speed 0,5', 'Speed 1', 'Speed 1,5', 'Speed 2'])
    expect(s.scoring.countMax).toBe(4)
  })
})

describe('Geschwindigkeits-Kontrolle vom Kopffeld', () => {
  const s = layouts.find((x) => x.id === 'builtin-tempo-kopffeld')!
  const D = TABLE.ballDiameter
  /** Die drei Gassen von oben nach unten. */
  const linien = [37.5, 25, 12.5]

  it('stellt drei Weisse einen Diamanten vor die Kopfbande', () => {
    const weisse = s.balls.filter((b) => b.kind === 'cue')
    expect(weisse.map((b) => [b.mark, b.x, b.y])).toEqual(linien.map((y, i) => [i + 1, 12.5, y]))
  })

  it('macht jede Gasse zwei Kugelbreiten weit, einen Diamanten vor der Fussbande', () => {
    for (const [i, y] of linien.entries()) {
      const nr = i + 1
      const oben = s.balls.find((b) => b.id === `g${nr}o`)!
      const unten = s.balls.find((b) => b.id === `g${nr}u`)!
      expect([oben.kind, unten.kind]).toEqual(['obstacle', 'obstacle'])
      expect(oben.x).toBe(87.5)
      expect(unten.x).toBe(87.5)
      // Lichte Weite: Abstand der Mitten minus ein ganzer Ball.
      expect(oben.y - unten.y - D).toBeCloseTo(2 * D, 9)
      // Die Gasse liegt mittig auf der Laengs-Diamanten-Linie.
      expect((oben.y + unten.y) / 2).toBeCloseTo(y, 9)
      // Der Geisterball zeigt, wo der Weisse durchmuss.
      const tor = s.balls.find((b) => b.id === `t${nr}`)!
      expect([tor.kind, tor.x, tor.y]).toEqual(['ghost', 87.5, y])
    }
  })

  it('laesst jeden Weissen gerade durch seine Gasse an die Fussbande und zurueck', () => {
    for (const [i, y] of linien.entries()) {
      const nr = i + 1
      const weg = s.paths.find((p) => p.ballId === `w${nr}`)!
      const start = s.balls.find((b) => b.id === `w${nr}`)!
      // Hinweg: auf der Linie der Gasse bis an die Fussbande.
      expect(start.y).toBeCloseTo(y, 9)
      expect(weg.segments[0].to.x).toBeCloseTo(TABLE.length - R, 9)
      expect(weg.segments[0].to.y).toBeCloseTo(y, 9)
      // Rueckweg: wieder an der Gasse vorbei nach vorn.
      const ende = weg.segments[weg.segments.length - 1].to
      expect(ende.x, `Weg ${nr}`).toBeLessThan(87.5)
    }
    // Nur der mittlere Stoss geht ueber die Kopfbande und wieder zurueck.
    expect(s.paths.map((p) => p.segments.length)).toEqual([2, 3, 2])
    expect(s.paths[1].segments[1].to.x).toBeCloseTo(R, 9)
  })

  it('zieht ein Zielfeld von der Kopfbande bis einen Diamanten vor die Gassen', () => {
    expect(s.fields).toEqual([{ id: 'ziel', x: 0, y: 0, w: 75, h: TABLE.width, label: 'Zielfeld' }])
    expect(s.scoring.countMax).toBe(3)
  })
})

describe('Winkel-Bälle', () => {
  const s = layouts.find((x) => x.id === 'builtin-winkel-baelle')!
  const D = TABLE.ballDiameter

  it('stellt fuenf Objektkugeln eineinhalb Diamanten vor die Kopfbande', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    // Kugel 1 auf der Mittellinie, darueber je eine Kugel Luecke.
    expect(kugeln.map((b) => [b.number, b.x, b.y])).toEqual([
      [1, 18.75, 25],
      [2, 18.75, 25 + 2 * D],
      [3, 18.75, 25 + 4 * D],
      [4, 18.75, 25 + 6 * D],
      [5, 18.75, 25 + 8 * D],
    ])
    expect(s.scoring.countMax).toBe(5)
  })

  it('setzt den einen Weissen in sein Feld', () => {
    const weisse = s.balls.filter((b) => b.kind === 'cue')
    expect(weisse).toHaveLength(1)
    const w = weisse[0]!
    const f = s.fields![0]!
    // Ein Diamant im Quadrat, an der Kopflinie und an der unteren Bande.
    expect([f.x, f.y, f.w, f.h]).toEqual([TABLE.headString, 0, 12.5, 12.5])
    expect(w.x >= f.x && w.x <= f.x + f.w).toBe(true)
    expect(w.y >= f.y && w.y <= f.y + f.h).toBe(true)
    // Die Schrift steht unter dem Weissen, nicht in den Ziellinien.
    expect(f.label).toBe('Ball in Hand')
    expect(f.labelAtRail).toBe(true)
  })

  it('schickt jede Kugel in dieselbe Ecktasche oben links', () => {
    const ziel = pocketAimPoint(POCKET_BY_ID.tl)
    const wege = s.paths.filter((p) => p.role === 'object')
    expect(wege.map((p) => p.ballId)).toEqual(['o1', 'o2', 'o3', 'o4', 'o5'])
    for (const p of wege) {
      expect(p.segments, p.id).toHaveLength(1)
      expect(p.segments[0]!.to, p.id).toEqual(ziel)
    }
  })

  it('zielt neben die Kugel, immer weiter von der Tasche weg', () => {
    const linien = s.paths.filter((p) => p.role === 'cue')
    expect(linien.map((p) => p.ballId)).toEqual(['w', 'w', 'w', 'w', 'w'])
    const abstand = linien.map((p, i) => {
      const kugel = s.balls.find((b) => b.id === `o${i + 1}`)!
      const ende = p.segments[p.segments.length - 1]!.to
      return Math.hypot(ende.x - kugel.x, ende.y - kugel.y)
    })
    // Jede Linie endet genau eine Kugelbreite vor ihrer Kugel: der
    // Geisterball. Er wandert von Kugel zu Kugel weiter zur Seite.
    for (const a of abstand) expect(a).toBeCloseTo(D, 9)
    const seitlich = linien.map((p) => p.segments[0]!.to.x)
    for (let i = 1; i < seitlich.length; i++) expect(seitlich[i]!).toBeGreaterThan(seitlich[i - 1]!)
  })

  it('laesst jeder Kugel ihren Weg an der naechsten vorbei', () => {
    const ziel = pocketAimPoint(POCKET_BY_ID.tl)
    for (let nr = 1; nr <= 4; nr++) {
      const a = s.balls.find((b) => b.id === `o${nr}`)!
      const naechste = s.balls.find((b) => b.id === `o${nr + 1}`)!
      const len = Math.hypot(ziel.x - a.x, ziel.y - a.y)
      const ux = (ziel.x - a.x) / len
      const uy = (ziel.y - a.y) / len
      const quer = Math.abs((naechste.x - a.x) * uy - (naechste.y - a.y) * ux)
      // Mehr als eine Kugelbreite quer zur Bahn: die Kugel kommt vorbei.
      expect(quer, `Kugel ${nr}`).toBeGreaterThan(D)
    }
  })
})

describe('Winkel-Staffel', () => {
  const s = layouts.find((x) => x.id === 'builtin-winkel-staffel')!
  const D = TABLE.ballDiameter
  const ziel = pocketAimPoint(POCKET_BY_ID.tm)
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('stellt fuenf Kugeln quer unter die Mitteltasche, mit zwei Kugelbreiten Luecke', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5])
    for (const b of kugeln) expect(b.x).toBe(50)
    // Kugel 1: zwei Kugelbreiten Luecke zur oberen Bande.
    expect(TABLE.width - kugeln[0]!.y - R).toBeCloseTo(2 * D, 9)
    expect(kugeln[0]!.railGap).toBe(2)
    for (let i = 1; i < 5; i++) expect(kugeln[i - 1]!.y - kugeln[i]!.y - D).toBeCloseTo(2 * D, 9)
    expect(s.scoring.countMax).toBe(5)
  })

  it('setzt je einen Weissen in die beiden Felder links und rechts', () => {
    const weisse = s.balls.filter((b) => b.kind === 'cue')
    expect(weisse.map((w) => w.id)).toEqual(['w1', 'w2'])
    expect(s.fields!.map((f) => [f.x, f.y, f.w, f.h])).toEqual([
      [25, 0, 12.5, 12.5],
      [62.5, 0, 12.5, 12.5],
    ])
    weisse.forEach((w, i) => {
      const f = s.fields![i]!
      expect(w.x >= f.x && w.x <= f.x + f.w && w.y >= f.y && w.y <= f.y + f.h, w.id).toBe(true)
      expect(f.label).toBe('Ball in Hand')
    })
  })

  it('zielt abwechselnd von rechts und links auf den Geisterball unter jeder Kugel', () => {
    const linien = s.paths.filter((p) => p.role === 'cue')
    expect(linien.map((p) => p.ballId)).toEqual(['w2', 'w1', 'w2', 'w1', 'w2'])
    linien.forEach((p, i) => {
      expect(p.segments[0]!.to).toEqual(ghostBall(kugel(i + 1), ziel))
    })
  })

  it('wird von Kugel 1 bis 5 immer duenner geschnitten', () => {
    const w = s.balls.find((b) => b.id === 'w1')!
    const schnitt = [1, 2, 3, 4, 5].map((nr) => {
      const g = ghostBall(kugel(nr), ziel)
      return (Math.atan2(Math.abs(g.x - w.x), g.y - w.y) * 180) / Math.PI
    })
    expect(schnitt.map((g) => Math.round(g))).toEqual([31, 37, 44, 54, 68])
  })

  it('nennt im Hinweis die Spanne des Schnitts bei Kugel 5 aus den Ecken des Feldes', () => {
    const g = ghostBall(kugel(5), ziel)
    const f = s.fields![0]!
    const schnitt = (x: number, y: number) => Math.round((Math.atan2(g.x - x, g.y - y) * 180) / Math.PI)
    // Innen an der Bande am vollsten, aussen oben am duennsten.
    expect(schnitt(f.x + f.w, R)).toBe(42)
    expect(schnitt(f.x, f.y + f.h)).toBe(84)
    expect(s.coachNotes).toContain('bei Kugel 5 zwischen etwa 42° und 84°')
  })

  it('laesst den gezeichneten Weissen an jeder noch liegenden Kugel vorbei', () => {
    for (const p of s.paths.filter((q) => q.role === 'cue')) {
      const w = s.balls.find((b) => b.id === p.ballId)!
      const g = p.segments[0]!.to
      const nr = Number(p.id.replace('linie', ''))
      for (let j = nr + 1; j <= 5; j++) {
        const k = kugel(j)
        const vx = g.x - w.x
        const vy = g.y - w.y
        const t = Math.max(0, Math.min(1, ((k.x - w.x) * vx + (k.y - w.y) * vy) / (vx * vx + vy * vy)))
        const abstand = Math.hypot(w.x + vx * t - k.x, w.y + vy * t - k.y)
        expect(abstand, `${p.id} an Kugel ${j}`).toBeGreaterThanOrEqual(D)
      }
    }
  })
})

describe('Reihenfolge und Taschen-Ansage', () => {
  const s = layouts.find((x) => x.id === 'builtin-taschen-ansage')!
  const DIA = TABLE.length / 8

  it('legt vier Kugeln je einen Diamanten von beiden Banden, eine in jede Ecke', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => [b.number, b.x, b.y])).toEqual([
      [1, DIA, TABLE.width - DIA],
      [2, TABLE.length - DIA, DIA],
      [3, DIA, DIA],
      [4, TABLE.length - DIA, TABLE.width - DIA],
    ])
    expect(s.scoring.countMax).toBe(4)
  })

  it('zeichnet keine Wege, weil der Spieler die Taschen waehlt', () => {
    expect(s.paths).toEqual([])
    expect(s.coachNotes).toContain('vor jedem Stoß angesagt')
  })
})

describe('Stoppball', () => {
  const s = layouts.find((x) => x.id === 'builtin-stoppball')!
  const DIA = TABLE.length / 8
  const ball = (id: string) => s.balls.find((b) => b.id === id)!

  it('stellt sechs Weisse auf die dritte Diamantlinie von rechts', () => {
    const weisse = s.balls.filter((b) => b.kind === 'cue')
    expect(weisse).toHaveLength(6)
    for (const w of weisse) expect(w.x).toBe(62.5)
    expect(weisse.map((w) => w.y)).toEqual([46.875, 40.625, 34.375, 3.125, 9.375, 15.625])
    expect(s.scoring.countMax).toBe(12)
  })

  it('legt jede Kugel gerade zwischen Weissen und Ecke, oben etwa 25 Zoll, unten etwa 12,5 Zoll entfernt', () => {
    const abstand: number[] = []
    for (let nr = 1; nr <= 6; nr++) {
      const w = ball(`w${nr}`)
      const k = ball(`o${nr}`)
      const z = pocketAimPoint(POCKET_BY_ID[nr <= 3 ? 'tl' : 'bl'])
      // Gerade: Kreuzprodukt null, die drei Punkte liegen auf einer Linie.
      const kreuz = (k.x - w.x) * (z.y - w.y) - (k.y - w.y) * (z.x - w.x)
      expect(Math.abs(kreuz), `Kugel ${nr}`).toBeLessThan(1e-9)
      expect(k.x).toBe(nr <= 3 ? 3 * DIA : 4 * DIA)
      abstand.push(Math.hypot(k.x - w.x, k.y - w.y))
    }
    for (const a of abstand.slice(0, 3)) expect(a).toBeGreaterThan(25)
    for (const a of abstand.slice(0, 3)) expect(a).toBeLessThan(26)
    for (const a of abstand.slice(3)) expect(a).toBeGreaterThan(12.5)
    for (const a of abstand.slice(3)) expect(a).toBeLessThan(13.5)
  })

  it('liegt nah an den gemessenen Lagen der Zeichnung', () => {
    // Gemessen: oben 47,43 / 43,95 / 40,51, unten 2,82 / 7,57 / 12,28 Zoll.
    const gemessen = [47.43, 43.95, 40.51, 2.82, 7.57, 12.28]
    gemessen.forEach((y, i) => expect(Math.abs(ball(`o${i + 1}`).y - y), `Kugel ${i + 1}`).toBeLessThan(1))
  })

  it('zieht keine Linie durch eine fremde Kugel', () => {
    for (const p of s.paths.filter((q) => q.role === 'cue')) {
      const w = ball(p.ballId!)
      const g = p.segments[0]!.to
      for (const b of s.balls) {
        if (b.id === p.ballId || b.id === `o${p.ballId!.slice(1)}`) continue
        const vx = g.x - w.x
        const vy = g.y - w.y
        const t = Math.max(0, Math.min(1, ((b.x - w.x) * vx + (b.y - w.y) * vy) / (vx * vx + vy * vy)))
        expect(Math.hypot(w.x + vx * t - b.x, w.y + vy * t - b.y), `${p.id} an ${b.id}`).toBeGreaterThanOrEqual(
          TABLE.ballDiameter,
        )
      }
    }
  })
})

describe('Die Vier Amigos', () => {
  const stopp = layouts.find((x) => x.id === 'builtin-stoppball')!
  const hole = (id: string) => layouts.find((x) => x.id === id)!
  const DIA = TABLE.length / 8
  const lage = (s: typeof stopp) => s.balls.map((b) => [b.id, b.x, b.y])

  it('stellt Austauschball und Zugball genau wie den Stoppball auf, mit 12 Punkten', () => {
    for (const id of ['builtin-austauschball', 'builtin-zugball', 'builtin-nachlaeufer']) {
      expect(hole(id).scoring.countMax, id).toBe(12)
      expect(hole(id).level, id).toBe('B')
    }
    expect(lage(hole('builtin-austauschball'))).toEqual(lage(stopp))
    expect(lage(hole('builtin-zugball'))).toEqual(lage(stopp))
  })

  it('schickt den Weissen beim Zugball an die Kopfbande und zurueck in die Zone', () => {
    const s = hole('builtin-zugball')
    const zone = s.fields!.find((f) => f.id === 'zone')!
    // Gemessen: die Zone beginnt bei 81,6.
    expect(Math.abs(zone.x - 81.6)).toBeLessThan(0.5)
    const wege = s.paths.filter((p) => p.role === 'cue')
    expect(wege).toHaveLength(6)
    for (const p of wege) {
      const [bande, ende] = p.segments.map((x) => x.to)
      expect(bande!.x).toBe(TABLE.length - TABLE.ballDiameter / 2)
      expect(ende!.x).toBeGreaterThan(zone.x)
      expect(ende!.y).toBeGreaterThan(0)
      expect(ende!.y).toBeLessThan(TABLE.width)
    }
  })

  it('legt beim Nachlaeufer die untere Gruppe eine Diamantlinie weiter rechts, gerade auf die Ecke', () => {
    const s = hole('builtin-nachlaeufer')
    const ball = (id: string) => s.balls.find((b) => b.id === id)!
    // Oben wie beim Stoppball.
    for (const id of ['w1', 'w2', 'w3', 'o1', 'o2', 'o3']) {
      expect([ball(id).x, ball(id).y]).toEqual([stopp.balls.find((b) => b.id === id)!.x, stopp.balls.find((b) => b.id === id)!.y])
    }
    // Gemessen: Kugeln 3,02 / 7,72 / 12,06 auf Diamant 5, Weisse 3,66 / 8,89 / 14,11 auf Diamant 6.
    const kugeln = [3.02, 7.72, 12.06]
    const weisse = [3.66, 8.89, 14.11]
    for (let i = 0; i < 3; i++) {
      const k = ball(`o${i + 4}`)
      const w = ball(`w${i + 4}`)
      expect(k.x).toBe(5 * DIA)
      expect(w.x).toBe(6 * DIA)
      expect(Math.abs(k.y - kugeln[i]!), `Kugel ${i + 4}`).toBeLessThan(0.1)
      expect(Math.abs(w.y - weisse[i]!), `Weisser ${i + 4}`).toBeLessThan(0.5)
      const z = pocketAimPoint(POCKET_BY_ID.bl)
      expect(Math.abs((k.x - w.x) * (z.y - w.y) - (k.y - w.y) * (z.x - w.x))).toBeLessThan(1e-9)
    }
    expect(s.fields!.map((f) => f.label)).toEqual(['Positionszone 1', 'Positionszone 2'])
  })
})

describe('Standard-Position', () => {
  const drills = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => layouts.find((x) => x.id === `builtin-standard-position-${n}`)!)
  // Gemessen in der Zeichnung: Weisser und Kugel je Drill.
  const gemessen: [number, number, number, number][] = [
    [74.2, 25.2, 95.3, 37.1],
    [86.6, 13.8, 95.4, 25.5],
    [86.1, 13.5, 94.6, 36.7],
    [27.7, 3.0, 13.5, 3.1],
    [80.8, 13.5, 86.3, 25.0],
    [63.2, 36.3, 74.3, 46.0],
    [25.6, 4.1, 37.9, 4.3],
    [75.7, 24.1, 38.2, 12.9],
  ]

  it('liegt hoechstens einen Zoll neben der Messung, mit 14 Punkten je Durchgang', () => {
    drills.forEach((s, i) => {
      const [wx, wy, kx, ky] = gemessen[i]!
      const w = s.balls.find((b) => b.kind === 'cue')!
      const k = s.balls.find((b) => b.kind === 'object')!
      expect(Math.hypot(w.x - wx, w.y - wy), `Weisser ${i + 1}`).toBeLessThan(1)
      expect(Math.hypot(k.x - kx, k.y - ky), `Kugel ${i + 1}`).toBeLessThan(1)
      expect(s.scoring.countMax).toBe(14)
    })
  })

  it('fuehrt den Weissen in seine Zone, nur Drill 8 hat keine', () => {
    drills.forEach((s, i) => {
      const zone = s.fields?.[0]
      const weg = s.paths.find((p) => p.id === 'position')
      if (i === 7) {
        expect(zone).toBeUndefined()
        expect(weg).toBeUndefined()
        return
      }
      const ende = weg!.segments.at(-1)!.to
      expect(ende.x, `Drill ${i + 1}`).toBeGreaterThan(zone!.x)
      expect(ende.x).toBeLessThan(zone!.x + zone!.w)
      expect(ende.y).toBeGreaterThan(zone!.y)
      expect(ende.y).toBeLessThan(zone!.y + zone!.h)
    })
  })
})

describe('Nachlauf-Wirkung', () => {
  const s = layouts.find((x) => x.id === 'builtin-nachlauf-wirkung')!
  const D = TABLE.ballDiameter
  const loch = pocketAimPoint(POCKET_BY_ID.tm)

  it('legt fuenf Kugeln quer vor das Mittelloch, die dritte auf den Mittelpunkt', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => [b.number, b.x, b.y])).toEqual([
      [1, 50 - 4 * D, 25],
      [2, 50 - 2 * D, 25],
      [3, 50, 25],
      [4, 50 + 2 * D, 25],
      [5, 50 + 4 * D, 25],
    ])
    // Zwei Diamanten vom Mittelloch entfernt, so wie das Datenblatt sagt.
    expect(Math.hypot(50 - loch.x, 25 - loch.y)).toBeCloseTo(2 * 12.5, 9)
    expect(s.scoring.countMax).toBe(15)
  })

  it('zeigt die Luecke zwischen den Kugeln als Geisterball', () => {
    const luecken = s.balls.filter((b) => b.kind === 'ghost')
    expect(luecken.map((b) => [b.x, b.y])).toEqual([
      [50 - 3 * D, 25],
      [50 - 1 * D, 25],
      [50 + 1 * D, 25],
      [50 + 3 * D, 25],
    ])
  })

  it('stellt jeden Weissen einen Diamanten hinter seine Kugel, in einer Linie mit dem Loch', () => {
    for (let nr = 1; nr <= 5; nr++) {
      const w = s.balls.find((b) => b.id === `w${nr}`)!
      const o = s.balls.find((b) => b.id === `o${nr}`)!
      expect(w.mark, `w${nr}`).toBe(nr)
      expect(Math.hypot(w.x - o.x, w.y - o.y), `w${nr}`).toBeCloseTo(12.5, 9)
      // Loch, Kugel und Weisser auf einer Geraden, der Weisse hinter der Kugel.
      const len = Math.hypot(loch.x - o.x, loch.y - o.y)
      const ux = (loch.x - o.x) / len
      const uy = (loch.y - o.y) / len
      expect((w.x - o.x) * uy - (w.y - o.y) * ux, `w${nr}`).toBeCloseTo(0, 9)
      expect((w.x - o.x) * ux + (w.y - o.y) * uy, `w${nr}`).toBeLessThan(0)
    }
  })

  it('schickt jede Kugel ins selbe Mittelloch, der Pfeil endet an der Muendung', () => {
    const wege = s.paths.filter((p) => p.role === 'object')
    expect(wege.map((p) => p.ballId)).toEqual(['o1', 'o2', 'o3', 'o4', 'o5'])
    for (const p of wege) {
      expect(p.segments, p.id).toHaveLength(1)
      // Einen Kugelradius vor der Bandenlinie: dort liegt die Kugelmitte,
      // wenn die Kugel die Muendung erreicht.
      expect(p.segments[0]!.to, p.id).toEqual({ x: 50, y: TABLE.width - TABLE.ballRadius })
    }
  })

  it('zieht keine Kugel durch eine andere', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    for (const a of kugeln) {
      const len = Math.hypot(loch.x - a.x, loch.y - a.y)
      const ux = (loch.x - a.x) / len
      const uy = (loch.y - a.y) / len
      for (const andere of kugeln) {
        if (andere === a) continue
        const laengs = (andere.x - a.x) * ux + (andere.y - a.y) * uy
        if (laengs <= 0) continue
        const quer = Math.abs((andere.x - a.x) * uy - (andere.y - a.y) * ux)
        expect(quer, `${a.id} an ${andere.id}`).toBeGreaterThan(D)
      }
    }
  })
})

describe('Rücklauf-Wirkung', () => {
  const s = layouts.find((x) => x.id === 'builtin-ruecklauf-wirkung')!
  const n = layouts.find((x) => x.id === 'builtin-nachlauf-wirkung')!
  const unten = POCKET_BY_ID.bm

  it('steht genauso auf dem Tisch wie die Nachlauf-Wirkung', () => {
    // Das Buch sagt es ausdruecklich: derselbe Aufbau, nur anderer Effet.
    expect(s.balls).toEqual(n.balls)
    expect(s.paths.filter((p) => p.role === 'object')).toEqual(
      n.paths.filter((p) => p.role === 'object'),
    )
    expect(s.scoring.countMax).toBe(11)
  })

  it('laesst jeden Weissen auf einer Linie zur unteren Bande zurueck', () => {
    for (let nr = 1; nr <= 5; nr++) {
      const weg = s.paths.find((p) => p.id === `linie${nr}`)!
      expect(weg.role, `linie${nr}`).toBe('cue')
      // Der Weg haengt an keinem Ball: er beginnt am Kontaktpunkt, den die
      // Nachlauf-Uebung als Ende ihrer Ziellinie zeichnet.
      expect(weg.ballId, `linie${nr}`).toBeNull()
      expect(weg.from, `linie${nr}`).toEqual(
        n.paths.find((p) => p.id === `linie${nr}`)!.segments[0]!.to,
      )
      expect(weg.segments, `linie${nr}`).toHaveLength(1)
      const ende = weg.segments[0]!.to
      // Er endet an der unteren Bande, hinter dem Weissen.
      expect(ende.y, `linie${nr}`).toBeCloseTo(TABLE.ballRadius, 9)
      expect(ende.y, `linie${nr}`).toBeLessThan(s.balls.find((b) => b.id === `w${nr}`)!.y)
      // Und er laeuft genau durch den Weissen: Kontaktpunkt, Weisser und
      // Ende liegen auf einer Geraden.
      const w = s.balls.find((b) => b.id === `w${nr}`)!
      const quer =
        (ende.x - weg.from!.x) * (w.y - weg.from!.y) - (ende.y - weg.from!.y) * (w.x - weg.from!.x)
      expect(Math.abs(quer), `linie${nr}`).toBeLessThan(1e-9)
    }
  })

  it('bringt nur die mittlere Kugel den Weissen ins Mittelloch unten', () => {
    const drin = [1, 2, 3, 4, 5].map((nr) => {
      const ende = s.paths.find((p) => p.id === `linie${nr}`)!.segments[0]!.to
      return ende.x >= unten.jaws[0].x && ende.x <= unten.jaws[1].x
    })
    // Daher der dritte Punkt nur beim mittleren Ball: die anderen Geraden
    // treffen die Bande, nicht die Tasche.
    expect(drin).toEqual([false, false, true, false, false])
  })
})

describe('Kleiner Positionsbereich', () => {
  const s = layouts.find((x) => x.id === 'builtin-kleiner-positionsbereich')!

  it('legt die drei Kugeln so, wie es die Regel beschreibt', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object').sort((a, b) => a.x - b.x)
    expect(kugeln).toHaveLength(3)
    // Alle auf der Laengsmitte.
    for (const k of kugeln) expect(k.y).toBeCloseTo(TABLE.width / 2, 9)
    // Die erste auf dem Fusspunkt.
    expect(kugeln[0]!.x).toBeCloseTo(TABLE.footSpot.x, 9)
    // Die dritte eine Kugelbreite vor der Fussbande.
    expect(TABLE.length - kugeln[2]!.x).toBeCloseTo(TABLE.ballDiameter + TABLE.ballRadius, 9)
    // Die zweite genau dazwischen.
    expect(kugeln[1]!.x - kugeln[0]!.x).toBeCloseTo(kugeln[2]!.x - kugeln[1]!.x, 9)
  })

  it('zeichnet keine Wege, weil Reihenfolge und Taschen frei sind', () => {
    expect(s.paths).toEqual([])
    expect(s.fields).toEqual([])
    expect(s.target.pocketId).toBeNull()
    expect(s.attributes.shotType).toBe('position')
    expect(s.scoring.countMax).toBe(3)
  })

  it('laesst sich trotzdem werten und stoert nicht', () => {
    // Ohne Weg koennte die Pruefung meckern - sie tut es nicht, und die
    // Uebung bleibt wertbar, weil Objektkugeln da sind.
    expect(feasibilityHints(s)).toEqual([])
  })
})

describe('Kleiner Positionsbereich – endlos', () => {
  const s = layouts.find((x) => x.id === 'builtin-positionsbereich-endlos')!
  const halberDiamant = TABLE.length / 16

  it('stellt die drei Kugeln einen halben Diamanten vor die Kopfbande', () => {
    const kugeln = [1, 2, 3].map((nr) => s.balls.find((b) => b.id === `o${nr}`)!)
    for (const k of kugeln) expect(k.x).toBeCloseTo(halberDiamant, 9)
    // Kugel 1 unten, Kugel 2 oben - beide einen halben Diamanten von ihrer
    // langen Bande -, Kugel 3 auf der Laengsmitte.
    expect(kugeln[0]!.y).toBeCloseTo(halberDiamant, 9)
    expect(kugeln[1]!.y).toBeCloseTo(TABLE.width - halberDiamant, 9)
    expect(kugeln[2]!.y).toBeCloseTo(TABLE.width / 2, 9)
  })

  it('schickt Kugel 1 und 2 in ihre Ecke und laesst Kugel 3 die Wahl', () => {
    const ziel = (id: string) => s.paths.find((p) => p.id === id)!.segments[0]!.to
    expect(ziel('tasche1bl')).toEqual(pocketAimPoint(POCKET_BY_ID.bl))
    expect(ziel('tasche2tl')).toEqual(pocketAimPoint(POCKET_BY_ID.tl))
    expect(ziel('tasche3tl')).toEqual(pocketAimPoint(POCKET_BY_ID.tl))
    expect(ziel('tasche3bl')).toEqual(pocketAimPoint(POCKET_BY_ID.bl))
    expect(s.paths).toHaveLength(4)
    expect(s.scoring.countMax).toBe(9)
  })

  it('laesst beide Wege der dritten Kugel an ihrem Nachbarn vorbei', () => {
    const k = (id: string) => s.balls.find((b) => b.id === id)!
    for (const [weg, nachbar] of [
      ['tasche3tl', 'o2'],
      ['tasche3bl', 'o1'],
    ] as const) {
      const a = k('o3')
      const b = s.paths.find((p) => p.id === weg)!.segments[0]!.to
      const n = k(nachbar)
      const laenge = Math.hypot(b.x - a.x, b.y - a.y)
      const abstand = Math.abs((b.x - a.x) * (n.y - a.y) - (b.y - a.y) * (n.x - a.x)) / laenge
      // 3,66 Zoll gemessen: die Kugel passt mit ihren 2,25 Zoll vorbei.
      expect(abstand, weg).toBeGreaterThan(TABLE.ballDiameter)
    }
  })
})

describe('Großer Positionsbereich', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich')!
  const halb = TABLE.length / 16
  const zuordnung = { 1: 'bl', 2: 'tm', 3: 'br', 4: 'tr', 5: 'bm', 6: 'tl' } as const

  it('legt vor jede Tasche eine Kugel, einen halben Diamanten von den Banden', () => {
    for (const [nr, id] of Object.entries(zuordnung)) {
      const k = s.balls.find((b) => b.id === `o${nr}`)!
      const tasche = POCKET_BY_ID[id]
      // Senkrecht zur langen Bande immer ein halber Diamant.
      expect(Math.min(k.y, TABLE.width - k.y), `Kugel ${nr}`).toBeCloseTo(halb, 9)
      // An der Ecke auch zur kurzen Bande, an der Mitte genau mittig.
      if (id[1] === 'm') expect(k.x, `Kugel ${nr}`).toBeCloseTo(TABLE.length / 2, 9)
      else expect(Math.min(k.x, TABLE.length - k.x), `Kugel ${nr}`).toBeCloseTo(halb, 9)
      // Und keine andere Tasche liegt naeher.
      const abstand = (p: { x: number; y: number }) => Math.hypot(p.x - k.x, p.y - k.y)
      const naechste = [...Object.values(POCKET_BY_ID)].sort(
        (a, b) => abstand(pocketAimPoint(a)) - abstand(pocketAimPoint(b)),
      )[0]!
      expect(naechste.id, `Kugel ${nr}`).toBe(tasche.id)
    }
  })

  it('schickt jede Kugel in ihre eigene Tasche', () => {
    expect(s.paths).toHaveLength(6)
    for (const [nr, id] of Object.entries(zuordnung)) {
      const weg = s.paths.find((p) => p.ballId === `o${nr}`)!
      const ende = weg.segments[0]!.to
      const ziel = pocketAimPoint(POCKET_BY_ID[id])
      // Ecke: genau der Zielpunkt. Mitte: einen Radius davor in den Tisch.
      expect(Math.hypot(ende.x - ziel.x, ende.y - ziel.y), `Kugel ${nr}`).toBeCloseTo(
        id[1] === 'm' ? TABLE.ballRadius : 0,
        9,
      )
    }
    expect(s.scoring.countMax).toBe(6)
  })
})

describe('Großer Positionsbereich – endlos', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich-endlos')!
  const gross = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich')!
  const zuordnung = { 1: 'br', 2: 'bl', 3: 'bm' } as const

  it('legt die drei Kugeln dahin, wo sie im ersten Teil vor denselben Taschen liegen', () => {
    // Teil a: 3 vor br, 1 vor bl, 5 vor bm.
    const inTeilA = { br: 'o3', bl: 'o1', bm: 'o5' } as const
    for (const [nr, id] of Object.entries(zuordnung)) {
      const k = s.balls.find((b) => b.id === `o${nr}`)!
      const a = gross.balls.find((b) => b.id === inTeilA[id])!
      expect([k.x, k.y], `Kugel ${nr}`).toEqual([a.x, a.y])
      expect(k.y, `Kugel ${nr}`).toBeCloseTo(TABLE.length / 16, 9)
    }
    expect(s.balls.filter((b) => b.kind === 'object')).toHaveLength(3)
  })

  it('schickt jede Kugel in ihre Tasche, höchstens 9 Punkte', () => {
    expect(s.paths).toHaveLength(3)
    for (const [nr, id] of Object.entries(zuordnung)) {
      const ende = s.paths.find((p) => p.ballId === `o${nr}`)!.segments[0]!.to
      const ziel = pocketAimPoint(POCKET_BY_ID[id])
      expect(Math.hypot(ende.x - ziel.x, ende.y - ziel.y), `Kugel ${nr}`).toBeCloseTo(
        id === 'bm' ? TABLE.ballRadius : 0,
        9,
      )
    }
    expect(s.scoring.countMax).toBe(9)
  })
})

describe('Geschwindigkeits-Kontrolle in Viertel-Schritten', () => {
  const s = layouts.find((x) => x.id === 'builtin-tempo-viertel')!
  const DIA = TABLE.length / 8

  it('legt jede Kugel mittig auf ihre Bahn, einen Diamanten vor der Fussbande', () => {
    expect(s.balls.map((b) => [b.number, b.x, b.y])).toEqual([
      [1, 7 * DIA, 0.5 * DIA],
      [2, 7 * DIA, 1.5 * DIA],
      [3, 7 * DIA, 2.5 * DIA],
      [4, 7 * DIA, 3.5 * DIA],
    ])
    expect(s.scoring.countMax).toBe(4)
  })

  it('legt das Feld jeder Kugel auf ihre Bahn, dorthin, wohin ihr Tempo reicht', () => {
    const speeds = [1, 1.25, 1.5, 1.75]
    s.balls.forEach((k, i) => {
      const f = s.fields![i]!
      // Eine Bahn breit: das Feld liegt genau zwischen zwei Diamant-Linien.
      expect([f.y, f.h]).toEqual([i * DIA, DIA])
      expect(k.y > f.y && k.y < f.y + f.h).toBe(true)
      // Der Weg an die Kopfbande und zurueck: k.x hin, x zurueck. Das Tempo
      // in Tischlaengen faellt in die Laenge des Feldes.
      const lauf = speeds[i]! * TABLE.length
      expect(lauf).toBeGreaterThanOrEqual(k.x + f.x)
      expect(lauf).toBeLessThanOrEqual(k.x + f.x + f.w)
      // Der Weg endet im Feld.
      const ende = s.paths[i]!.segments.at(-1)!.to
      expect(ende.x > f.x && ende.x < f.x + f.w && ende.y > f.y && ende.y < f.y + f.h).toBe(true)
    })
  })
})

describe('Stoß-Geschwindigkeit 1–4', () => {
  const s = layouts.find((x) => x.id === 'builtin-tempo-eins-bis-vier')!
  const DIA = TABLE.length / 8
  const R = TABLE.ballRadius

  it('legt die Kugeln auf Diamant 6, Kugel 1 oben, und die Zielfelder an die Enden', () => {
    expect(s.balls.map((b) => [b.number, b.x, b.y])).toEqual([
      [1, 6 * DIA + R, 3.5 * DIA],
      [2, 6 * DIA + R, 2.5 * DIA],
      [3, 6 * DIA + R, 1.5 * DIA],
      [4, 6 * DIA + R, 0.5 * DIA],
    ])
    expect(s.fields!.map((f) => [f.x, f.y, f.w, f.h])).toEqual([
      [0, 0, 2 * DIA, TABLE.width],
      [6 * DIA, 0, 2 * DIA, TABLE.width],
    ])
  })

  it('schickt Kugel n ueber n - 1 Banden in die Mitte ihres Feldes', () => {
    s.paths.forEach((p, i) => {
      const n = i + 1
      const xs = p.segments.map((g) => g.to.x)
      const banden = xs.slice(0, -1)
      expect(banden).toEqual(banden.map((_, j) => (j % 2 === 0 ? R : TABLE.length - R)))
      expect(banden).toHaveLength(n - 1)
      // Ungerade enden links, gerade rechts, jeweils mitten im Feld.
      const feld = s.fields![n % 2 === 1 ? 0 : 1]!
      expect(xs.at(-1)).toBe(feld.x + feld.w / 2)
    })
    expect(s.scoring.countMax).toBe(4)
  })

  it('schreibt jeden Speed in sein Feld, knapp ueber das Ende seines Weges', () => {
    const aufschriften = s.fields!.flatMap((f) => (f.labels ?? []).map((l) => ({ ...l, f })))
    expect(aufschriften.map((a) => a.text).sort()).toEqual(['Speed 1', 'Speed 2', 'Speed 3', 'Speed 4'])
    for (const a of aufschriften) {
      const n = Number(a.text.slice(-1))
      const ende = s.paths[n - 1]!.segments.at(-1)!.to
      expect(a.at.x).toBe(ende.x)
      expect(a.at.y - ende.y).toBeGreaterThan(1)
      expect(a.at.y - ende.y).toBeLessThan(5)
      expect(a.at.x > a.f.x && a.at.x < a.f.x + a.f.w).toBe(true)
    }
  })
})

describe('Stoß-Geradlinigkeit', () => {
  const s = layouts.find((x) => x.id === 'builtin-stoss-geradlinigkeit')!
  const DIA = TABLE.length / 8
  const D = TABLE.ballDiameter

  it('legt die Weissen auf Diamant 6 und je eine Gasse auf Diamant 2 davor', () => {
    const weisse = s.balls.filter((b) => b.kind === 'cue')
    expect(weisse.map((b) => [b.mark, b.x, b.y])).toEqual([
      [1, 6 * DIA, 3 * DIA],
      [2, 6 * DIA, 2 * DIA],
      [3, 6 * DIA, 1 * DIA],
    ])
    for (const w of weisse) {
      const gasse = s.balls.filter((b) => b.kind === 'obstacle' && Math.abs(b.y - w.y) < 2 * D)
      expect(gasse.map((b) => b.x)).toEqual([2 * DIA, 2 * DIA])
      // Zwei Kugelbreiten lichte Weite, mittig auf der Linie des Weissen.
      const [o, u] = gasse.map((b) => b.y).sort((a, b) => b - a) as [number, number]
      expect(o - u - D).toBeCloseTo(2 * D, 9)
      expect((o + u) / 2).toBeCloseTo(w.y, 9)
    }
  })

  it('schickt jeden Weissen durch seine Gasse an die Kopfbande und zurueck ins Zielfeld', () => {
    const feld = s.fields![0]!
    expect([feld.x, feld.y, feld.w, feld.h]).toEqual([6 * DIA, 0, 2 * DIA, TABLE.width])
    for (const p of s.paths) {
      const w = s.balls.find((b) => b.id === p.ballId)!
      const [bande, ende] = p.segments.map((g) => g.to) as [{ x: number; y: number }, { x: number; y: number }]
      expect(bande.x).toBe(TABLE.ballRadius)
      // Hin und zurueck bleibt der Weg in der Gasse.
      expect(Math.abs(bande.y - w.y)).toBeLessThan(D)
      expect(Math.abs(ende.y - w.y)).toBeLessThan(D)
      expect(ende.x).toBe(feld.x + feld.w / 2)
    }
    expect(s.scoring.countMax).toBe(3)
  })
})

describe('Stoß-Geradlinigkeit Speed 3', () => {
  const s = layouts.find((x) => x.id === 'builtin-stoss-geradlinigkeit-speed-3')!
  const speed2 = layouts.find((x) => x.id === 'builtin-stoss-geradlinigkeit')!
  const DIA = TABLE.length / 8
  const D = TABLE.ballDiameter

  it('baut Weisse und Gassen auf wie bei Speed 2 (gemessen: 74,9 und 24,8)', () => {
    expect(s.balls).toEqual(speed2.balls)
  })

  it('schickt jeden Weissen dreimal durch seine Gasse in die Zone am Kopfende', () => {
    const feld = s.fields![0]!
    expect([feld.x, feld.y, feld.w, feld.h]).toEqual([0, 0, 2 * DIA, TABLE.width])
    for (const p of s.paths) {
      const w = s.balls.find((b) => b.id === p.ballId)!
      const ziele = p.segments.map((g) => g.to)
      expect(ziele.map((z) => z.x)).toEqual([TABLE.ballRadius, TABLE.length - TABLE.ballRadius, DIA])
      // Auf allen drei Wegen bleibt der Weisse in der Gasse.
      for (const z of ziele) expect(Math.abs(z.y - w.y)).toBeLessThan(D)
      // Das Ende liegt im Zielfeld, die Gasse auf Diamant 2 an dessen Rand.
      expect(ziele[2]!.x).toBeLessThan(feld.x + feld.w)
    }
    expect(s.scoring.countMax).toBe(3)
  })
})

describe('Stoß-Geradlinigkeit Speed 4', () => {
  const s = layouts.find((x) => x.id === 'builtin-stoss-geradlinigkeit-speed-4')!
  const speed2 = layouts.find((x) => x.id === 'builtin-stoss-geradlinigkeit')!
  const DIA = TABLE.length / 8
  const D = TABLE.ballDiameter
  const R = TABLE.ballRadius

  it('baut Weisse und Gassen auf wie bei Speed 2 (gemessen: Diamant 6 und 2, halbe Gasse 3,37)', () => {
    expect(s.balls).toEqual(speed2.balls)
  })

  it('schickt jeden Weissen viermal durch seine Gasse ins Zielfeld rechts', () => {
    const feld = s.fields![0]!
    expect([feld.x, feld.y, feld.w, feld.h]).toEqual([6 * DIA, 0, 2 * DIA, TABLE.width])
    for (const p of s.paths) {
      const w = s.balls.find((b) => b.id === p.ballId)!
      const ziele = p.segments.map((g) => g.to)
      expect(ziele.map((z) => z.x)).toEqual([R, TABLE.length - R, R, 7 * DIA])
      for (const z of ziele) expect(Math.abs(z.y - w.y)).toBeLessThan(D)
    }
    expect(s.scoring.countMax).toBe(3)
  })
})

describe('Rückläufer', () => {
  const s = layouts.find((x) => x.id === 'builtin-ruecklaeufer')!
  const DIA = TABLE.length / 8
  const D = TABLE.ballDiameter
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!
  const weiss = (nr: number) => s.balls.find((b) => b.id === `w${nr}`)!

  it('legt die Kugeln auf die Linie der Mitteltaschen, wie im Buchbild auf 1,25 Zoll', () => {
    const gemessen = [47.2, 43.5, 39.8, 1.9, 5.5, 9.0]
    gemessen.forEach((y, i) => {
      const k = kugel(i + 1)
      expect(k.x).toBe(4 * DIA)
      expect(Math.abs(k.y - y), `o${i + 1}`).toBeLessThan(1.25)
    })
  })

  it('laesst eine halbe Kugelbreite Luft zur Bande und zwischen den Kugeln', () => {
    expect(TABLE.width - kugel(1).y - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(kugel(4).y - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(kugel(1).y - kugel(2).y).toBeCloseTo(1.5 * D, 9)
    expect(kugel(6).y - kugel(5).y).toBeCloseTo(1.5 * D, 9)
  })

  it('stellt jeden Weissen auf Diamant 7 genau hinter Kugel und Tasche', () => {
    for (let nr = 1; nr <= 6; nr++) {
      const w = weiss(nr)
      const k = kugel(nr)
      const t = s.paths.find((p) => p.id === `tasche${nr}`)!.segments[0]!.to
      expect(w.x).toBe(7 * DIA)
      // Kreuzprodukt null: Weisser, Kugel und Tasche auf einer Geraden.
      expect((k.x - w.x) * (t.y - w.y) - (k.y - w.y) * (t.x - w.x)).toBeCloseTo(0, 9)
    }
  })

  it('fuehrt den Weissen zurueck in die Zone, aber nicht an die rechte Bande', () => {
    const zone = s.fields![0]!
    expect(zone.x).toBe(6.5 * DIA)
    for (let nr = 1; nr <= 6; nr++) {
      const ende = s.paths.find((p) => p.id === `ruecklauf${nr}`)!.segments[0]!.to
      expect(ende.x).toBeGreaterThan(zone.x)
      expect(ende.x).toBeLessThan(TABLE.length - TABLE.ballRadius)
    }
    expect(s.scoring.countMax).toBe(12)
  })
})

describe('Kleiner Positionsbereich 5', () => {
  const s = layouts.find((x) => x.id === 'builtin-kleiner-positionsbereich-5')!
  const D = TABLE.ballDiameter
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt die fuenfzehn Kugeln wie im Buchbild, jede weniger als 0,4 Zoll daneben', () => {
    const gemessen: [number, number][] = [
      [2.5, 25], [5.7, 25], [8.8, 25], [12.0, 25], [15.2, 25], [18.4, 25], [21.7, 25], [25.0, 25],
      [27.3, 28.6], [27.3, 31.8], [27.3, 34.9], [27.3, 38.2], [27.3, 41.4], [27.3, 44.7], [27.3, 48.0],
    ]
    gemessen.forEach(([x, y], i) => {
      const k = kugel(i + 1)
      expect(Math.hypot(k.x - x, k.y - y), `o${i + 1}`).toBeLessThan(0.4)
    })
  })

  it('setzt die Spalte eine Kugelbreite neben Kugel 8 auf den Punkt', () => {
    expect(kugel(8).x).toBe(TABLE.length / 4)
    // Innere Kante der Spalte fluchtet mit der aeusseren von Kugel 8.
    for (let nr = 9; nr <= 15; nr++) expect(kugel(nr).x - kugel(8).x).toBeCloseTo(D, 9)
    // Eine halbe Kugelbreite Luft an beiden Banden.
    expect(kugel(1).x - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(TABLE.width - kugel(15).y - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(s.scoring.countMax).toBe(15)
  })
})

describe('Kleiner Positionsbereich 6', () => {
  const s = layouts.find((x) => x.id === 'builtin-kleiner-positionsbereich-6')!
  const D = TABLE.ballDiameter
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt die fuenfzehn Kugeln quer auf Diamant 3, wie im Buchbild auf 0,45 Zoll', () => {
    const gemessen = [47.8, 44.6, 41.4, 38.1, 34.9, 31.6, 28.3, 25.0, 21.9, 18.6, 15.5, 12.3, 8.9, 5.8, 2.45]
    gemessen.forEach((y, i) => {
      const k = kugel(i + 1)
      expect(Math.hypot(k.x - 37.3, k.y - y), `o${i + 1}`).toBeLessThan(0.4)
    })
  })

  it('legt Kugel 8 in die Mitte und laesst an beiden Banden eine halbe Kugelbreite Luft', () => {
    expect(kugel(8).y).toBe(TABLE.width / 2)
    expect(TABLE.width - kugel(1).y - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(kugel(15).y - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(s.scoring.countMax).toBe(15)
  })
})

describe('Großer Positionsbereich 5', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich-5')!
  const D = TABLE.ballDiameter
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt die fuenfzehn Kugeln wie im Buchbild, jede hoechstens 0,55 Zoll daneben', () => {
    const gemessen: Record<number, [number, number]> = {
      1: [25.1, 29.3], 3: [25.1, 25.1], 5: [25.1, 21.5], 7: [25.1, 17.8], 9: [25.1, 13.9],
      11: [25.1, 10.3], 13: [25.1, 6.5], 15: [25.1, 2.7],
      2: [75.4, 25.1], 4: [75.4, 29.0], 6: [75.4, 32.7], 8: [75.4, 36.4], 10: [75.4, 40.1],
      12: [75.4, 43.8], 14: [75.4, 47.4],
    }
    for (const [nr, [x, y]] of Object.entries(gemessen)) {
      const k = kugel(Number(nr))
      expect(Math.hypot(k.x - x, k.y - y), `o${nr}`).toBeLessThan(0.55)
    }
  })

  it('legt 3 und 2 auf die Punkte und 14 und 15 eine halbe Kugelbreite vor die Bande', () => {
    expect([kugel(3).x, kugel(3).y]).toEqual([TABLE.headSpot.x, TABLE.headSpot.y])
    expect([kugel(2).x, kugel(2).y]).toEqual([TABLE.footSpot.x, TABLE.footSpot.y])
    expect(kugel(15).y - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(TABLE.width - kugel(14).y - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(s.scoring.countMax).toBe(15)
  })

  it('laesst Kugel 1 an der 3 vorbei in die Ecke unten links laufen', () => {
    const k1 = kugel(1)
    const k3 = kugel(3)
    const t = s.paths.find((p) => p.id === 'tasche1')!.segments[0]!.to
    const dx = t.x - k1.x
    const dy = t.y - k1.y
    const abstand = Math.abs(dx * (k3.y - k1.y) - dy * (k3.x - k1.x)) / Math.hypot(dx, dy)
    expect(abstand).toBeGreaterThan(D)
  })
})

describe('Großer Positionsbereich 6', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich-6')!
  const D = TABLE.ballDiameter
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt die fuenfzehn Kugeln auf die Laengsmitte, wie im Buchbild auf 0,45 Zoll', () => {
    const gemessen: Record<number, number> = {
      1: 28.95, 3: 25.0, 5: 21.1, 7: 17.0, 9: 13.7, 11: 9.75, 13: 5.95, 15: 2.3,
      2: 75.0, 4: 78.7, 6: 82.4, 8: 86.2, 10: 90.1, 12: 93.7, 14: 97.6,
    }
    for (const [nr, x] of Object.entries(gemessen)) {
      const k = kugel(Number(nr))
      expect(k.y).toBe(TABLE.width / 2)
      expect(Math.abs(k.x - x), `o${nr}`).toBeLessThan(0.45)
    }
  })

  it('legt 3 und 2 auf die Punkte und 14 und 15 eine halbe Kugelbreite vor die Bande', () => {
    expect(kugel(3).x).toBe(TABLE.headSpot.x)
    expect(kugel(2).x).toBe(TABLE.footSpot.x)
    expect(kugel(15).x - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(TABLE.length - kugel(14).x - TABLE.ballRadius).toBeCloseTo(D / 2, 9)
    expect(s.scoring.countMax).toBe(15)
  })

  it('laesst Kugel 1 an der 3 und Kugel 2 an der 4 vorbei in ihre Ecke laufen', () => {
    for (const [nr, nachbar] of [
      [1, 3],
      [2, 4],
    ] as const) {
      const k = kugel(nr)
      const n = kugel(nachbar)
      const t = s.paths.find((p) => p.id === `tasche${nr}`)!.segments[0]!.to
      const dx = t.x - k.x
      const dy = t.y - k.y
      const abstand = Math.abs(dx * (n.y - k.y) - dy * (n.x - k.x)) / Math.hypot(dx, dy)
      expect(abstand, `${nr}`).toBeGreaterThan(D)
    }
  })
})

describe('Winkel-Reihe 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-winkel-reihe-1')!
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt die sieben Kugeln auf die halben Diamanten, wie im Buchbild auf 0,45 Zoll', () => {
    const gemessen: Record<number, number> = { 3: 49.8, 4: 43.5, 5: 37.1, 6: 31.0, 7: 24.9, 8: 18.6, 9: 12.2 }
    for (const [nr, x] of Object.entries(gemessen)) {
      const k = kugel(Number(nr))
      expect(k.y).toBe(TABLE.width / 2)
      expect(Math.abs(k.x - x), `o${nr}`).toBeLessThan(0.45)
    }
    const w = s.balls.find((b) => b.id === 'w')!
    expect([w.x, w.y]).toEqual([TABLE.footSpot.x, TABLE.footSpot.y])
    expect(s.scoring.countMax).toBe(7)
  })

  it('schickt die ungeraden nach oben links, die geraden nach unten links, mit wachsendem Schnitt', () => {
    const w = s.balls.find((b) => b.id === 'w')!
    let vorher = 0
    for (const nr of [3, 4, 5, 6, 7, 8, 9]) {
      const k = kugel(nr)
      const t = s.paths.find((p) => p.id === `tasche${nr}`)!.segments[0]!.to
      expect(t.y > TABLE.width / 2, `${nr}`).toBe(nr % 2 === 1)
      const u = { x: k.x - w.x, y: k.y - w.y }
      const v = { x: t.x - k.x, y: t.y - k.y }
      const winkel = Math.acos((u.x * v.x + u.y * v.y) / Math.hypot(u.x, u.y) / Math.hypot(v.x, v.y))
      expect(winkel, `${nr}`).toBeGreaterThan(vorher)
      vorher = winkel
    }
  })
})

describe('Winkel-Kreuz', () => {
  const s = layouts.find((x) => x.id === 'builtin-winkel-kreuz')!
  const ball = (id: string) => s.balls.find((b) => b.id === id)!

  it('legt Kugeln und Weisse wie im Buchbild, jede weniger als 0,6 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      o1: [37.5, 37.65], o2: [62.4, 37.6], o3: [37.5, 12.3], o4: [62.4, 12.5],
      w1: [62.5, 1.4], w2: [37.3, 1.4], w3: [62.5, 49.4], w4: [37.3, 49.4],
    }
    for (const [id, [x, y]] of Object.entries(gemessen)) {
      const b = ball(id)
      expect(Math.hypot(b.x - x, b.y - y), id).toBeLessThan(0.6)
    }
    expect(s.scoring.countMax).toBe(4)
    expect(s.attributes.elevation).toBeGreaterThan(0)
  })

  it('gibt allen vier Stoessen denselben Schnitt', () => {
    const schnitt = (i: number) => {
      const w = ball(`w${i}`)
      const k = ball(`o${i}`)
      const t = s.paths.find((p) => p.id === `tasche${i}`)!.segments[0]!.to
      const u = { x: k.x - w.x, y: k.y - w.y }
      const v = { x: t.x - k.x, y: t.y - k.y }
      return Math.acos((u.x * v.x + u.y * v.y) / Math.hypot(u.x, u.y) / Math.hypot(v.x, v.y))
    }
    for (const i of [2, 3, 4]) expect(schnitt(i), `${i}`).toBeCloseTo(schnitt(1), 9)
  })
})

describe('Lange Bälle 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-lange-baelle-1')!
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt die fuenfzehn Kugeln quer auf Diamant 6, wie im Buchbild auf 0,35 Zoll', () => {
    for (let nr = 1; nr <= 15; nr++) {
      const k = kugel(nr)
      const y = 47.95 - 3.28 * (nr - 1)
      expect(Math.hypot(k.x - 75.2, k.y - y), `o${nr}`).toBeLessThan(0.35)
    }
    expect(kugel(8).y).toBe(TABLE.width / 2)
    expect(s.scoring.countMax).toBe(15)
    expect(s.attributes.elevation).toBeGreaterThan(0)
  })

  it('setzt den Weissen fuer jede Kugel fest an die rechte Bande, gerade hinter Kugel und Tasche', () => {
    for (let nr = 1; nr <= 15; nr++) {
      const weg = s.paths.find((p) => p.id === `weg${nr}`)!
      const start = weg.from ?? s.balls.find((b) => b.id === weg.ballId)!
      const k = kugel(nr)
      const t = s.paths.find((p) => p.id === `tasche${nr}`)!.segments[0]!.to
      expect(start.x).toBeCloseTo(TABLE.length - TABLE.ballRadius, 9)
      expect(start.y).toBeGreaterThanOrEqual(TABLE.ballRadius)
      expect(start.y).toBeLessThanOrEqual(TABLE.width - TABLE.ballRadius)
      // Weisser, Kugel und Tasche auf einer Geraden: der Stoss ist voll.
      const u = { x: k.x - start.x, y: k.y - start.y }
      const v = { x: t.x - k.x, y: t.y - k.y }
      expect(Math.abs(u.x * v.y - u.y * v.x) / Math.hypot(u.x, u.y) / Math.hypot(v.x, v.y), `${nr}`).toBeLessThan(0.01)
    }
  })
})

describe('Lange Bälle 2', () => {
  const s = layouts.find((x) => x.id === 'builtin-lange-baelle-2')!
  const D = TABLE.ballDiameter
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt die fuenf Kugeln auf Diamant 2, wie im Buchbild auf 0,1 Zoll', () => {
    const gemessen: Record<number, number> = { 5: 46.6, 6: 3.4, 7: 35.8, 8: 14.2, 9: 25 }
    for (const [nr, y] of Object.entries(gemessen)) {
      const k = kugel(Number(nr))
      expect(k.x).toBe(TABLE.headSpot.x)
      expect(Math.abs(k.y - y), `o${nr}`).toBeLessThan(0.1)
    }
    expect(s.scoring.countMax).toBe(5)
  })

  it('laesst 5 und 6 eine Kugelbreite vor der Bande und legt den Weissen fest an die rechte', () => {
    expect(TABLE.width - kugel(5).y - TABLE.ballRadius).toBeCloseTo(D, 9)
    expect(kugel(6).y - TABLE.ballRadius).toBeCloseTo(D, 9)
    const w = s.balls.find((b) => b.id === 'w')!
    expect([w.x, w.y]).toEqual([TABLE.length - TABLE.ballRadius, TABLE.width / 2])
    expect(s.attributes.elevation).toBeGreaterThan(0)
  })

  it('fuehrt den Weissen zu jeder Kugel, zur 9 in beide Ecken', () => {
    const wege = s.paths.filter((p) => p.role === 'cue').map((p) => p.id)
    expect(wege).toEqual(['weg5-tl', 'weg6-bl', 'weg7-tl', 'weg8-bl', 'weg9-tl', 'weg9-bl'])
    expect(s.paths.filter((p) => p.role === 'cue').every((p) => p.ballId === 'w')).toBe(true)
  })
})

describe('9-Ball-Situation 3', () => {
  const s = layouts.find((x) => x.id === 'builtin-neun-ball-situation-3')!

  it('legt alle neun Kugeln und den Weissen wie im Buchbild, jede weniger als 0,6 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      w: [49.9, 12.5],
      o2: [12.5, 25.0],
      o3: [98.7, 25.0],
      o4: [49.8, 25.0],
      o5: [1.3, 25.0],
      o6: [25.0, 0.6],
      o7: [18.8, 49.1],
      o8: [37.6, 49.1],
      o9: [24.9, 25.0],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual([...Object.keys(gemessen), 'o1'].sort())
    for (const b of s.balls) {
      if (b.id === 'o1') continue
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.6)
    }
    expect(s.scoring.countMax).toBe(9)
    expect(s.paths).toEqual([])
  })

  it('legt die 1 genau mittig zwischen die Backen der Ecktasche unten rechts', () => {
    const o1 = s.balls.find((b) => b.id === 'o1')!
    const [a, b] = POCKET_BY_ID.br.jaws
    expect(Math.hypot(o1.x - a.x, o1.y - a.y)).toBeCloseTo(Math.hypot(o1.x - b.x, o1.y - b.y), 9)
    expect(o1.x).toBeCloseTo((a.x + b.x) / 2, 9)
    expect(o1.y).toBeCloseTo((a.y + b.y) / 2, 9)
  })
})

describe('9-Ball-Situation 4', () => {
  const s = layouts.find((x) => x.id === 'builtin-neun-ball-situation-4')!
  const kugel = (id: string) => s.balls.find((b) => b.id === id)!

  it('legt alle neun Kugeln und den Weissen wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      w: [50.0, 25.0],
      o1: [87.3, 1.0],
      o2: [75.0, 25.0],
      o3: [74.8, 37.8],
      o4: [25.0, 25.0],
      o5: [98.6, 25.0],
      o6: [37.5, 3.4],
      o7: [25.0, 3.5],
      o8: [25.0, 37.8],
      o9: [1.4, 25.0],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.5)
    }
    expect(s.scoring.countMax).toBe(9)
    expect(s.paths).toEqual([])
  })

  it('laesst die 6 und die 7 genau eine Kugelbreite vor der Bande', () => {
    for (const id of ['o6', 'o7']) {
      expect(kugel(id).y - TABLE.ballRadius, id).toBeCloseTo(TABLE.ballDiameter, 9)
    }
  })
})

describe('Bandenbälle', () => {
  const s = layouts.find((x) => x.id === 'builtin-bandenbaelle')!
  const kugel = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!

  it('legt je vier Kugeln zwischen die Diamanten, wie im Buchbild auf 0,3 Zoll', () => {
    const xs = [43.9, 31.3, 18.7, 6.3]
    for (let i = 0; i < 4; i++) {
      expect(Math.hypot(kugel(i + 1).x - xs[i]!, kugel(i + 1).y - 46.4), `o${i + 1}`).toBeLessThan(0.3)
      expect(Math.hypot(kugel(i + 5).x - xs[i]!, kugel(i + 5).y - 3.4), `o${i + 5}`).toBeLessThan(0.3)
    }
    expect(s.scoring.countMax).toBe(8)
  })

  it('laesst jede Kugel genau eine Kugelbreite vor der Bande', () => {
    for (let nr = 1; nr <= 8; nr++) {
      const k = kugel(nr)
      expect(Math.min(k.y, TABLE.width - k.y) - TABLE.ballRadius, `o${nr}`).toBeCloseTo(TABLE.ballDiameter, 9)
    }
  })

  it('spiegelt das Beispiel an der oberen Bande in die Mitteltasche unten', () => {
    const weg = s.paths.find((p) => p.id === 'bande1')!
    const [p, ziel] = weg.segments.map((seg) => seg.to) as [Point, Point]
    const k = kugel(1)
    expect(p.y).toBeCloseTo(TABLE.width - TABLE.ballRadius, 9)
    // Einfallswinkel gleich Ausfallswinkel: das Verhaeltnis von Quer- zu Laengsweg bleibt gleich.
    expect((p.x - k.x) / (p.y - k.y)).toBeCloseTo((ziel.x - p.x) / (p.y - ziel.y), 9)
  })
})

describe('Bälle Press Bande 5', () => {
  const s = layouts.find((x) => x.id === 'builtin-press-bande-5')!

  it('legt alle fuenfzehn Kugeln fest an die Bande, wie im Buchbild auf 0,45 Zoll', () => {
    const objekte = s.balls.filter((b) => b.kind === 'object')
    const r = TABLE.ballRadius
    const anBande = (b: { x: number; y: number }) =>
      Math.min(b.x - r, TABLE.length - r - b.x, b.y - r, TABLE.width - r - b.y)
    for (const b of objekte) expect(anBande(b), b.id).toBeCloseTo(0, 9)
    // Gemessen entlang der Bande: unten und oben x, rechts und links y.
    const gemessen = {
      unten: [87.1, 74.8, 62.5, 37.7, 25.0, 12.5],
      rechts: [12.7, 25.0, 37.7],
      oben: [87.3, 62.7, 37.7, 12.7],
      links: [37.7, 12.7],
    }
    const lage = [
      ...gemessen.unten.map((x) => ({ x, y: r })),
      ...gemessen.rechts.map((y) => ({ x: TABLE.length - r, y })),
      ...gemessen.oben.map((x) => ({ x, y: TABLE.width - r })),
      ...gemessen.links.map((y) => ({ x: r, y })),
    ]
    expect(objekte).toHaveLength(15)
    objekte.forEach((b, i) => {
      expect(Math.hypot(b.x - lage[i]!.x, b.y - lage[i]!.y), b.id).toBeLessThan(0.45)
    })
    const w = s.balls.find((b) => b.kind === 'cue')!
    expect([w.x, w.y]).toEqual([TABLE.length / 2, TABLE.width / 2])
    expect(s.scoring.countMax).toBe(15)
  })
})

describe('Bälle Press Bande 6', () => {
  const s = layouts.find((x) => x.id === 'builtin-press-bande-6')!

  it('legt alle fuenfzehn Kugeln und den Weissen wie im Buchbild, jede weniger als 0,75 Zoll daneben', () => {
    const r = TABLE.ballRadius
    const oben = TABLE.width - r
    const rechts = TABLE.length - r
    // Laengs- und Querlage aus dem Bild; an der Bande gilt "fest".
    const gemessen: Record<string, [number, number]> = {
      w: [27.7, 45.1],
      o1: [12.7, oben],
      o2: [87.3, oben],
      o3: [87.7, r],
      o4: [13.1, r],
      o5: [62.5, oben],
      o6: [37.7, oben],
      o7: [62.7, r],
      o8: [37.7, r],
      o9: [r, 12.4],
      o10: [r, 37.4],
      o11: [rechts, 38.2],
      o12: [rechts, 13.0],
      o13: [62.7, 25.2],
      o14: [37.7, 25.2],
      o15: [50.2, 25.2],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.75)
    }
    expect(s.scoring.countMax).toBe(15)
  })

  it('legt die zwoelf Bandenkugeln fest an die Bande', () => {
    const r = TABLE.ballRadius
    for (let nr = 1; nr <= 12; nr++) {
      const b = s.balls.find((x) => x.id === `o${nr}`)!
      const abstand = Math.min(b.x - r, TABLE.length - r - b.x, b.y - r, TABLE.width - r - b.y)
      expect(abstand, b.id).toBeCloseTo(0, 9)
    }
  })
})

describe('Zugball-Dosierung', () => {
  const s = layouts.find((x) => x.id === 'builtin-zugball-dosierung')!

  it('legt Kugel 1 und den Weissen wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = { w: [27.3, 4.4], o1: [13.75, 3.9] }
    expect(s.balls.map((b) => b.id).sort()).toEqual(['o1', 'w'])
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.5)
    }
    expect(s.scoring.countMax).toBe(6)
  })

  it('hat sechs Zonen, zwei Kugelbreiten breit, die nach rechts hoeher werden', () => {
    const DIA = TABLE.length / 8
    const d = TABLE.ballDiameter
    const felder = s.fields ?? []
    expect(felder.map((f) => f.label)).toEqual(['1', '2', '3', '4', '5', '6'])
    expect(felder.map((f) => f.x + f.w / 2)).toEqual([3, 4, 5, 6, 7].map((n) => n * DIA).concat(96))
    // Oberkante aus dem Bild: 14,5 / 16,4 / 18,0 / 20,7 / 23,0 / 23,0.
    const oben = [14.5, 16.4, 18, 20.7, 23, 23]
    felder.forEach((f, i) => {
      expect(f.w).toBeCloseTo(2 * d, 9)
      expect(f.y).toBeCloseTo(d, 9)
      expect(Math.abs(f.y + f.h - oben[i]!), f.id).toBeLessThan(0.5)
      if (i > 0) expect(f.y + f.h).toBeGreaterThanOrEqual(felder[i - 1]!.y + felder[i - 1]!.h)
    })
    expect(felder.at(-1)!.x + felder.at(-1)!.w).toBeLessThan(TABLE.length)
  })

  it('zeigt den Rueckweg des Weissen bis in Zone 6', () => {
    const felder = s.fields ?? []
    const weg = s.paths.find((p) => p.id === 'weiss')!
    const ende = weg.segments.at(-1)!.to
    const z6 = felder.find((f) => f.id === 'zone6')!
    expect(ende.x).toBeGreaterThan(z6.x)
    expect(ende.x).toBeLessThan(z6.x + z6.w)
    expect(ende.y).toBeGreaterThan(z6.y)
    expect(ende.y).toBeLessThan(z6.y + z6.h)
  })
})

describe('Über die Bande', () => {
  const s = layouts.find((x) => x.id === 'builtin-ueber-die-bande')!

  it('legt die zehn Kugeln und den Weissen wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const mitte = TABLE.width / 2
    const gemessen: Record<string, [number, number]> = {
      w: [38.1, 16.4],
      o1: [38.05, mitte],
      o2: [32, mitte],
      o3: [26, mitte],
      o4: [20, mitte],
      o5: [14, mitte],
      o6: [62.3, mitte],
      o7: [68.2, mitte],
      o8: [74.1, mitte],
      o9: [80.2, mitte],
      o10: [86.3, mitte],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.5)
    }
    expect(s.scoring.countMax).toBe(20)
  })

  it('zeigt Kugel 1 ueber die obere Bande in die Mitteltasche unten, Einfalls- gleich Ausfallswinkel', () => {
    const weg = s.paths.find((p) => p.id === 'bande1')!
    const [bande, tasche] = weg.segments
    const k = s.balls.find((b) => b.id === 'o1')!
    expect(bande!.rail).toBe(true)
    expect(bande!.to.y).toBeCloseTo(TABLE.width - TABLE.ballRadius, 9)
    const hin = (bande!.to.x - k.x) / (bande!.to.y - k.y)
    const zurueck = (tasche!.to.x - bande!.to.x) / (bande!.to.y - tasche!.to.y)
    expect(hin).toBeCloseTo(zurueck, 9)
    // Das Buch zeichnet den Bandenpunkt bei 44,0, gut zwei Zoll weiter rechts
    // als der gerade Spiegelweg; die Zeichnung folgt dem Spiegelweg.
    expect(Math.abs(bande!.to.x - 44)).toBeLessThan(2.5)
    expect(Math.abs(tasche!.to.x - TABLE.length / 2)).toBeLessThan(0.01)
    expect(tasche!.to.y).toBeLessThan(TABLE.ballDiameter)
  })
})

describe('Spot on the Wall', () => {
  const kicks = [1, 2, 3].map((n) => layouts.find((x) => x.id === `builtin-spot-on-the-wall-${n}`)!)

  it('legt je fuenf Weisse, jede mit einem Weg ueber 1, 2 und 3 Banden in eine Ecke', () => {
    kicks.forEach((s, i) => {
      expect(s.balls.map((b) => b.kind)).toEqual(Array(5).fill('cue'))
      expect(s.paths).toHaveLength(5)
      for (const p of s.paths) expect(p.segments.filter((g) => g.rail)).toHaveLength(i + 1)
      expect(s.scoring.countMax).toBe(5)
    })
  })

  it('schickt jeden Weg auf die vorgeschlagenen Bandenpunkte', () => {
    const oben = TABLE.width - TABLE.ballRadius
    // Bei einer Bande oben 20,5 bis 46,8 - auf den Zielpunkt der Ecke gerechnet,
    // knapp einen halben Zoll rechts der Ecke selbst.
    expect(kicks[0]!.paths.map((p) => +p.segments[0]!.to.x.toFixed(1))).toEqual([20.5, 27, 33.6, 40.2, 46.8])
    for (const s of kicks) for (const p of s.paths) expect(p.segments[0]!.to.y).toBeCloseTo(oben, 9)
    const rechts = TABLE.length - TABLE.ballRadius
    for (const s of kicks.slice(1)) for (const p of s.paths) expect(p.segments[1]!.to.x).toBeCloseTo(rechts, 9)
    for (const p of kicks[2]!.paths) expect(p.segments[2]!.to.y).toBeCloseTo(TABLE.ballRadius, 9)
  })

  it('laesst alle Ziellinien durch einen Punkt hinter der ersten Bande gehen', () => {
    for (const s of kicks) {
      // Die Gerade vom Weissen ueber den ersten Bandenpunkt, weit verlaengert:
      // alle fuenf schneiden sich in demselben Punkt.
      const linien = s.paths.map((p) => {
        const w = s.balls.find((b) => b.id === p.ballId)!
        const b = p.segments[0]!.to
        return { w, d: { x: b.x - w.x, y: b.y - w.y } }
      })
      const [a, c] = linien
      const det = a!.d.x * c!.d.y - a!.d.y * c!.d.x
      const t = ((c!.w.x - a!.w.x) * c!.d.y - (c!.w.y - a!.w.y) * c!.d.x) / det
      const punkt = { x: a!.w.x + a!.d.x * t, y: a!.w.y + a!.d.y * t }
      expect(punkt.y, s.id).toBeGreaterThan(TABLE.width)
      for (const { w, d } of linien) {
        const abstand = Math.abs((punkt.x - w.x) * d.y - (punkt.y - w.y) * d.x) / Math.hypot(d.x, d.y)
        expect(abstand, s.id).toBeLessThan(1e-6)
      }
    }
  })
})

describe('Positionsübung', () => {
  const s = layouts.find((x) => x.id === 'builtin-positionsuebung-luecken')!

  it('legt alle Kugeln wie im Bild, jede weniger als 0,35 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      w: [50.3, 22.6],
      o9: [48.9, 34.1],
      o1: [37.5, 46.8],
      o2: [24.9, 46.7],
      o3: [24.9, 36.0],
      o4: [25.1, 25.5],
      o5: [24.9, 14.8],
      o6: [24.9, 3.7],
      o7: [37.6, 3.7],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.35)
    }
    expect(s.scoring.countMax).toBe(8)
  })

  it('zeigt die 9 in die Mitteltasche oben und je einen Weg in jede der acht Luecken', () => {
    const neun = s.paths.find((p) => p.ballId === 'o9')!
    expect(neun.segments.at(-1)!.to.x).toBeCloseTo(TABLE.length / 2, 1)
    const luecken = s.paths.filter((p) => p.id.startsWith('luecke'))
    expect(luecken).toHaveLength(8)
    const kugeln = s.balls.filter((b) => b.kind === 'object' && b.number !== 9)
    for (const p of luecken) {
      const ende = p.segments.at(-1)!.to
      // Mitten in der Luecke: zu jeder Kugel mehr als eine Kugelbreite Platz.
      for (const k of kugeln) expect(Math.hypot(ende.x - k.x, ende.y - k.y), p.id).toBeGreaterThan(TABLE.ballDiameter)
    }
  })
})

describe('Positionsübung Nach- und Rückläufer', () => {
  const teile = (['a', 'b'] as const).map((t) => layouts.find((x) => x.id === `builtin-nach-rueck-laeufer-${t}`)!)

  it('legt Kugel 1, den Weissen und die Zielkugeln wie in beiden Bildern, die Zielkugeln fest an der Bande', () => {
    // Gemessen; 2 und 5 hat die Messung nicht gefunden, sie liegen auf Diamant 1 und 4.
    const zielX: Record<string, number> = { o2: 12.5, o3: 25.2, o4: 37.6, o5: 50, o6: 62.6, o7: 75.05, o8: 87.8 }
    teile.forEach((s, i) => {
      // Gemessen 2,4 bis 2,7 und 47,5 bis 47,9: So zeichnen diese Bilder "fest".
      const zielY = i === 0 ? TABLE.ballRadius : TABLE.width - TABLE.ballRadius
      const gemessen: Record<string, [number, number]> = { w: [6.7, 12.6], o1: [3.4, 31.9] }
      for (const [id, x] of Object.entries(zielX)) gemessen[id] = [x, zielY]
      expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
      for (const b of s.balls) {
        const [x, y] = gemessen[b.id]!
        expect(Math.hypot(b.x - x, b.y - y), `${s.id} ${b.id}`).toBeLessThan(0.4)
      }
      expect(s.scoring.countMax).toBe(7)
    })
  })

  it('zeigt die 1 in die Ecke oben links und den Weissen an die 2 und die 3', () => {
    for (const s of teile) {
      const eins = s.paths.find((p) => p.ballId === 'o1')!
      expect(eins.segments.at(-1)!.to.x).toBeLessThan(TABLE.ballDiameter)
      expect(eins.segments.at(-1)!.to.y).toBeGreaterThan(TABLE.width - TABLE.ballDiameter)
      for (const nr of [2, 3]) {
        const weg = s.paths.find((p) => p.id === `ziel${nr}`)!
        const k = s.balls.find((b) => b.id === `o${nr}`)!
        const ende = weg.segments.at(-1)!.to
        // Der Weg endet dort, wo der Weisse die Kugel beruehrt.
        expect(Math.hypot(ende.x - k.x, ende.y - k.y), `${s.id} ${nr}`).toBeCloseTo(TABLE.ballDiameter, 9)
      }
    }
  })
})

describe('Positionsübung Winkel', () => {
  const teile = (['a', 'b'] as const).map((t) => layouts.find((x) => x.id === `builtin-positionsuebung-winkel-${t}`)!)
  const r = TABLE.ballRadius

  it('legt die 11 eine Kugelbreite vor die untere Bande und den Weissen fest daran', () => {
    for (const s of teile) {
      const elf = s.balls.find((b) => b.id === 'o11')!
      expect(Math.hypot(elf.x - 24.9, elf.y - (r + TABLE.ballDiameter))).toBeLessThan(0.2)
      expect(elf.railGap).toBe(1)
      const w = s.balls.find((b) => b.kind === 'cue')!
      expect(Math.abs(w.x - 42.45)).toBeLessThan(0.1)
      expect(w.y).toBeCloseTo(r, 9)
      expect(s.scoring.countMax).toBe(5)
    }
  })

  it('legt die Zielkugeln wie im Bild, jede weniger als 0,35 Zoll daneben', () => {
    const oben = TABLE.width - r
    const gemessen: Record<string, [number, number]>[] = [
      { o1: [25.2, 25.2], o2: [18.9, 25.2], o3: [12.7, 25.2], o4: [31.4, 25.1], o5: [37.3, 25.0] },
      // An der Bande zeichnet das Bild "fest"; laengs gemessen 24,9 / 12,6 / 37,4.
      { o6: [24.9, oben], o7: [12.6, oben], o9: [37.4, oben] },
    ]
    teile.forEach((s, i) => {
      for (const [id, [x, y]] of Object.entries(gemessen[i]!)) {
        const b = s.balls.find((k) => k.id === id)!
        expect(Math.hypot(b.x - x, b.y - y), `${s.id} ${id}`).toBeLessThan(0.35)
      }
    })
    // Die 8 und die 10 liegen in den Muendungen der Ecke oben links und der Mitteltasche oben.
    const b = teile[1]!
    expect(b.balls.find((k) => k.id === 'o8')).toMatchObject(POCKET_BY_ID.tl.center)
    expect(b.balls.find((k) => k.id === 'o10')!.x).toBe(TABLE.length / 2)
  })

  it('zeigt die 11 in die Ecke unten links und je einen Weg an jede Zielkugel', () => {
    for (const s of teile) {
      const elf = s.paths.find((p) => p.ballId === 'o11')!
      expect(elf.segments.at(-1)!.to).toEqual(pocketAimPoint(POCKET_BY_ID.bl))
      const ziele = s.balls.filter((b) => b.kind === 'object' && b.number !== 11)
      expect(ziele).toHaveLength(5)
      for (const k of ziele) {
        const weg = s.paths.find((p) => p.id === `ziel${k.number}`)!
        const ende = weg.segments.at(-1)!.to
        expect(Math.hypot(ende.x - k.x, ende.y - k.y), `${s.id} ${k.id}`).toBeCloseTo(TABLE.ballDiameter, 9)
      }
    }
  })
})

describe('Halbkreis Mitteltasche', () => {
  const teile = (['a', 'b'] as const).map((t) => layouts.find((x) => x.id === `builtin-halbkreis-mitteltasche-${t}`)!)

  it('legt die Kugeln wie im Bild, jede weniger als 0,1 Zoll daneben', () => {
    // Gemessen in Zoll, auf zwei Stellen.
    const gemessen: Record<string, [number, number]>[] = [
      {
        w: [31.41, 37.89],
        o1: [38.89, 41.63],
        o2: [40.5, 37.31],
        o3: [43.22, 33.8],
        o4: [47.21, 32.1],
        o5: [51.97, 31.81],
        o6: [55.76, 34.34],
        o7: [58.0, 37.84],
        o8: [59.31, 41.34],
      },
      {
        // Der Weisse ist fuer b gespiegelt, das Bild zeigt ihn nur oben.
        w: [31.41, TABLE.width - 37.89],
        o9: [40.4, 7.93],
        o10: [42.88, 11.72],
        o11: [46.33, 14.4],
        o12: [50.61, 16.1],
        o13: [55.13, 14.54],
        o14: [58.43, 11.48],
        o15: [60.28, 7.83],
      },
    ]
    teile.forEach((s, i) => {
      const soll = gemessen[i]!
      expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(soll).sort())
      for (const b of s.balls) {
        const [x, y] = soll[b.id]!
        expect(Math.hypot(b.x - x, b.y - y), `${s.id} ${b.id}`).toBeLessThan(0.1)
      }
      expect(s.scoring.countMax).toBe(i === 0 ? 8 : 7)
    })
  })

  it('zeigt die erste Kugel in die Mitteltasche oben bzw. unten', () => {
    teile.forEach((s, i) => {
      const erste = s.paths.find((p) => p.role === 'object')!
      expect(erste.ballId).toBe(i === 0 ? 'o1' : 'o9')
      const ende = erste.segments.at(-1)!.to
      expect(ende.x).toBeCloseTo(TABLE.length / 2, 9)
      expect(i === 0 ? ende.y > TABLE.width / 2 : ende.y < TABLE.width / 2).toBe(true)
    })
  })
})

describe('Mal-System kurze Bande', () => {
  const [ecke, mitte] = (['ecke', 'mitteltasche'] as const).map(
    (z) => layouts.find((x) => x.id === `builtin-mal-system-kurze-bande-${z}`)!,
  )

  it('trifft die linke Bande auf Startwert mal Zielwert, 10 je Diamant von oben', () => {
    const treffer = (s: typeof ecke) => s!.paths.map((p) => (TABLE.width - p.segments[0]!.to.y) / 1.25)
    expect(treffer(ecke).map((v) => +v.toFixed(6))).toEqual([5, 10, 15, 20])
    expect(treffer(mitte).map((v) => +v.toFixed(6))).toEqual([3, 6, 9, 12])
    for (const s of [ecke!, mitte!]) {
      for (const p of s.paths) {
        expect(p.segments[0]!.rail).toBe(true)
        expect(p.segments[0]!.to.x).toBeCloseTo(TABLE.ballRadius, 9)
      }
      expect(s.scoring.countMax).toBe(4)
    }
    // Gemessen am Bild: aus der Ecke (Start 4) bei y 35,2 und 24,4.
    expect(Math.abs(mitte!.paths[3]!.segments[0]!.to.y - 35.18)).toBeLessThan(0.3)
    expect(Math.abs(ecke!.paths[3]!.segments[0]!.to.y - 24.35)).toBeLessThan(0.7)
  })

  it('legt jede Weisse einen Diamanten vor die rechte Bande, auf die Linie vom Start- zum Treffpunkt', () => {
    for (const s of [ecke!, mitte!]) {
      s.balls.forEach((w, j) => {
        expect(w.kind).toBe('cue')
        expect(w.x).toBeCloseTo(TABLE.length - 12.5, 9)
        const start = { x: TABLE.length, y: TABLE.width - (j + 1) * 12.5 }
        const bande = s.paths[j]!.segments[0]!.to
        const kreuz = (w.x - start.x) * (bande.y - start.y) - (w.y - start.y) * (bande.x - start.x)
        expect(kreuz, `${s.id} w${j + 1}`).toBeCloseTo(0, 9)
      })
    }
  })

  it('endet in der Ecke oben rechts bzw. in der Mitteltasche oben', () => {
    for (const p of ecke!.paths) expect(p.segments[1]!.to).toEqual(pocketAimPoint(POCKET_BY_ID.tr))
    for (const p of mitte!.paths) {
      expect(p.segments[1]!.to.x).toBeCloseTo(TABLE.length / 2, 9)
      expect(p.segments[1]!.to.y).toBeGreaterThan(TABLE.width - TABLE.ballDiameter)
    }
  })
})

describe('2-Minuten-Challenge', () => {
  const s = layouts.find((x) => x.id === 'builtin-zwei-minuten-challenge')!

  it('legt die sechs Kugeln und den Weissen wie im Bild, jede weniger als 0,1 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      w: [86.97, 14.03],
      o1: [93.33, 43.95],
      o2: [50.27, 5.59],
      o3: [6.21, 44.08],
      o4: [6.4, 5.65],
      o5: [50.4, 45.21],
      o6: [93.86, 5.98],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.1)
    }
    expect(s.scoring.countMax).toBe(6)
  })

  it('zeigt die 1 in die Ecke oben rechts und nennt die eigene Uhr', () => {
    const eins = s.paths.find((p) => p.ballId === 'o1')!
    expect(eins.segments.at(-1)!.to).toEqual(pocketAimPoint(POCKET_BY_ID.tr))
    expect(s.coachNotes).toContain('eigenen Uhr')
  })
})

describe('Felder der Safe-Uebungen', () => {
  it('haben einen duennen Rahmen und keine Beschriftung', () => {
    for (const slug of [
      'safe-hinter-die-9',
      'safe-ueber-drei-banden',
      'safe-endlos-bande-gegen-bande',
      'safe-stoppen-und-verstecken',
      'safe-drei-banden-zwei-wege',
      'safe-anrollen-und-anschmiegen',
      'safe-gleicher-abstand-sperrkugeln',
      'safe-gleicher-abstand-banden',
      'safe-gleicher-abstand-neun-dazwischen',
      'safe-gleicher-abstand-selbst-versteckt',
      'safe-kurze-bruecke-halbvoll',
      'safe-kurze-bruecke-voll',
      'safe-kurze-bruecke-eingeklemmt',
      'safe-auseinander-lange-bande',
      'safe-in-die-sperrkugeln',
      'safe-duenn-verstecken',
      'safe-lang-natuerlicher-winkel',
      'safe-lang-innerer-effet',
      'safe-kick-und-stehen-bleiben',
      'safe-ruecklaeufer-verstecken',
      'safe-stopp-zwei-banden',
      'safe-erst-bande-dann-duenn',
      'safe-bande-kugel-bande',
    ]) {
      const s = layouts.find((x) => x.id === `builtin-${slug}`)
      const felder = s?.fields ?? []
      expect(felder, slug).toHaveLength(2)
      for (const f of felder) {
        expect(f.label, slug).toBe('')
        expect(f.thinFrame, slug).toBe(true)
      }
    }
  })
})

describe('Safe hinter die 9', () => {
  const s = layouts.find((x) => x.id === 'builtin-safe-hinter-die-9')!
  const kugel = (id: string) => s.balls.find((b) => b.id === id)!
  const r = TABLE.ballRadius

  it('legt Weisse, 8 und 9 wie im Bild, jede weniger als 0,1 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = { w: [21.5, 32.91], o8: [17.5, 35.95], o9: [11.45, 38.14] }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.1)
    }
    expect(s.scoring.countMax).toBe(10)
  })

  it('trifft die 8 mit gut 20 Grad Schnitt, und der Weisse endet an der 9', () => {
    const weg = s.paths.find((p) => p.ballId === 'w')!
    const treff = weg.segments[0]!.to
    const acht = kugel('o8')
    expect(Math.hypot(treff.x - acht.x, treff.y - acht.y)).toBeCloseTo(TABLE.ballDiameter, 9)
    const w = kugel('w')
    const ende = weg.segments[1]!.to
    const ux = (ende.x - w.x) / Math.hypot(ende.x - w.x, ende.y - w.y)
    const uy = (ende.y - w.y) / Math.hypot(ende.x - w.x, ende.y - w.y)
    const versatz = Math.abs((acht.x - w.x) * uy - (acht.y - w.y) * ux)
    const schnitt = (Math.asin(versatz / TABLE.ballDiameter) * 180) / Math.PI
    expect(schnitt).toBeGreaterThan(20)
    expect(schnitt).toBeLessThan(26)
    const neun = kugel('o9')
    expect(Math.hypot(ende.x - neun.x, ende.y - neun.y)).toBeLessThan(TABLE.ballDiameter + 0.1)
  })

  it('schickt die 8 ueber die obere Bande hinter die 9, vom Weissen aus verdeckt', () => {
    const weg = s.paths.find((p) => p.ballId === 'o8')!
    const [bande, ende] = weg.segments.map((g) => g.to)
    expect(weg.segments[0]!.rail).toBe(true)
    expect(bande!.y).toBeCloseTo(TABLE.width - r, 9)
    // Ein- und Ausfallwinkel an der Bande sind gleich.
    const acht = kugel('o8')
    const rein = (bande!.x - acht.x) / (bande!.y - acht.y)
    const raus = (ende!.x - bande!.x) / (bande!.y - ende!.y)
    expect(raus).toBeCloseTo(rein, 9)
    // Die 9 liegt fast genau auf der Sichtlinie vom ruhenden Weissen zur 8.
    const weiss = s.paths.find((p) => p.ballId === 'w')!.segments.at(-1)!.to
    const neun = kugel('o9')
    const dx = ende!.x - weiss.x
    const dy = ende!.y - weiss.y
    const abstand = Math.abs((neun.x - weiss.x) * dy - (neun.y - weiss.y) * dx) / Math.hypot(dx, dy)
    expect(abstand).toBeLessThan(0.2)
  })
})

describe('Safe über drei Banden', () => {
  const s = layouts.find((x) => x.id === 'builtin-safe-ueber-drei-banden')!
  const kugel = (id: string) => s.balls.find((b) => b.id === id)!
  const r = TABLE.ballRadius

  it('legt Weisse, 8 und 9 wie im Bild, jede weniger als 0,1 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = { w: [31.74, 25.46], o8: [67.44, 3.65], o9: [60.0, 4.42] }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.1)
    }
    expect(s.scoring.countMax).toBe(10)
  })

  it('laesst den Weissen als Stoppball am Treffpunkt stehen, voll auf die 8', () => {
    const w = kugel('w')
    const acht = kugel('o8')
    const stopp = s.paths.find((p) => p.ballId === 'w')!.segments.at(-1)!.to
    expect(Math.hypot(stopp.x - acht.x, stopp.y - acht.y)).toBeCloseTo(TABLE.ballDiameter, 9)
    const kreuz = (stopp.x - w.x) * (acht.y - w.y) - (stopp.y - w.y) * (acht.x - w.x)
    expect(kreuz).toBeCloseTo(0, 9)
  })

  it('schickt die 8 ueber unten, rechts und oben an die Bandenpunkte des Bildes', () => {
    const weg = s.paths.find((p) => p.ballId === 'o8')!
    expect(weg.segments.filter((g) => g.rail)).toHaveLength(3)
    const [unten, rechts, oben, ende] = weg.segments.map((g) => g.to)
    expect(unten!.y).toBeCloseTo(r, 9)
    expect(Math.abs(unten!.x - 71.5)).toBeLessThan(0.5)
    expect(rechts!.x).toBeCloseTo(TABLE.length - r, 9)
    expect(Math.abs(rechts!.y - 18.9)).toBeLessThan(0.5)
    expect(oben!.y).toBeCloseTo(TABLE.width - r, 9)
    expect(Math.abs(oben!.x - 65)).toBeLessThan(1.5)
    expect(Math.hypot(ende!.x - 16.45, ende!.y - 3.7)).toBeLessThan(0.1)
  })

  it('legt die 8 so, dass die 9 die Sicht vom stehenden Weissen verdeckt', () => {
    const stopp = s.paths.find((p) => p.ballId === 'w')!.segments.at(-1)!.to
    const ende = s.paths.find((p) => p.ballId === 'o8')!.segments.at(-1)!.to
    const neun = kugel('o9')
    const dx = ende.x - stopp.x
    const dy = ende.y - stopp.y
    const abstand = Math.abs((neun.x - stopp.x) * dy - (neun.y - stopp.y) * dx) / Math.hypot(dx, dy)
    expect(abstand).toBeLessThan(0.5)
  })
})

describe('Safe-Endlos: Bande gegen Bande', () => {
  const s = layouts.find((x) => x.id === 'builtin-safe-endlos-bande-gegen-bande')!
  const r = TABLE.ballRadius
  const weg = (id: string) => s.paths.find((p) => p.ballId === id)!.segments

  it('legt die 8 und den Weissen wie im Bild, jede weniger als 0,1 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = { w: [51.56, 18.58], o8: [2.72, 19.63] }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.1)
    }
    expect(s.scoring.countMax).toBe(10)
  })

  it('schickt die 8 ueber die linke Bande unter 57,6 Grad an die obere, nahe dem Pfeil des Bildes', () => {
    const [links, oben] = weg('o8').map((g) => g.to)
    expect(weg('o8')[0]!.rail).toBe(true)
    expect(links!.x).toBeCloseTo(r, 9)
    expect(oben!.y).toBeCloseTo(TABLE.width - r, 9)
    const winkel = (Math.atan2(oben!.y - links!.y, oben!.x - links!.x) * 180) / Math.PI
    expect(winkel).toBeCloseTo(57.6, 6)
    expect(Math.abs(oben!.x - 20.21)).toBeLessThan(2.5)
  })

  it('laesst den Weissen ueber die linke Bande an die untere laufen, quer zur 8', () => {
    const acht = s.balls.find((b) => b.id === 'o8')!
    const treff = weg('w').at(-1)!.to
    const danach = s.paths.find((p) => p.id === 'weiss-danach')!
    expect(danach.from).toEqual(treff)
    const [links, unten] = danach.segments.map((g) => g.to)
    expect(Math.hypot(treff.x - acht.x, treff.y - acht.y)).toBeCloseTo(TABLE.ballDiameter, 9)
    // Nach dem Treffer laeuft der Weisse senkrecht zur Laufrichtung der 8.
    const achtRichtung = { x: acht.x - treff.x, y: acht.y - treff.y }
    const weissRichtung = { x: links!.x - treff.x, y: links!.y - treff.y }
    expect(achtRichtung.x * weissRichtung.x + achtRichtung.y * weissRichtung.y).toBeCloseTo(0, 9)
    expect(links!.x).toBeCloseTo(r, 9)
    expect(Math.abs(links!.y - 16.24)).toBeLessThan(0.5)
    expect(unten!.y).toBeCloseTo(r, 9)
  })

  it('zeichnet die Felder an den gegenueberliegenden Banden, eine Kugelbreite tief', () => {
    const felder = s.fields ?? []
    const acht = felder.find((f) => f.id === 'acht')!
    const weiss = felder.find((f) => f.id === 'weiss')!
    expect(acht.y + acht.h).toBeCloseTo(TABLE.width, 9)
    expect(weiss.y).toBe(0)
    for (const f of [acht, weiss]) expect(f.h).toBeCloseTo(r + TABLE.ballDiameter, 9)
  })
})

describe('Safe-Uebungen nach BU Exam VI, Nr. 1 bis 5', () => {
  const s = (slug: string) => layouts.find((x) => x.id === `builtin-${slug}`)!
  // Gemessen an den Bildern des PDF, in Zoll.
  const gemessen: Record<string, Record<string, [number, number]>> = {
    'safe-stoppen-und-verstecken': { w: [79.5, 29.73], o7: [74.89, 37.47], o9: [73.42, 34.34] },
    'safe-drei-banden-zwei-wege': { w: [36.16, 36.98], o7: [22.07, 47.4], o9: [27.37, 46.75], o8: [1.29, 7.79] },
    'safe-anrollen-und-anschmiegen': { w: [51.88, 40.94], o7: [44.12, 42.66], o9: [36.87, 41.7] },
    'safe-gleicher-abstand-sperrkugeln': {
      w: [23.33, 32.06],
      o10: [24.91, 39.84],
      o11: [14.12, 28.13],
      o12: [15.36, 24.58],
      o13: [12.5, 21.94],
      o8: [87.42, 25.04],
    },
    'safe-gleicher-abstand-banden': { w: [50, 25.09], o8: [95.67, 23.64], o9: [74.24, 22.27] },
  }
  // Welche Kugel der Gegner danach spielen muss, und welche sie verdeckt.
  const versteck: Record<string, { gegner: 'ende' | string; sperre: string }> = {
    'safe-stoppen-und-verstecken': { gegner: 'ende', sperre: 'o9' },
    'safe-drei-banden-zwei-wege': { gegner: 'ende', sperre: 'o9' },
    'safe-anrollen-und-anschmiegen': { gegner: 'ende', sperre: 'o9' },
    'safe-gleicher-abstand-sperrkugeln': { gegner: 'o8', sperre: 'o12' },
    'safe-gleicher-abstand-banden': { gegner: 'ende', sperre: 'o9' },
  }

  it('legen die Kugeln wie in den Bildern, jede weniger als 0,1 Zoll daneben', () => {
    for (const [slug, soll] of Object.entries(gemessen)) {
      const u = s(slug)
      expect(u.balls.map((b) => b.id).sort(), slug).toEqual(Object.keys(soll).sort())
      for (const b of u.balls) {
        const [x, y] = soll[b.id]!
        expect(Math.hypot(b.x - x, b.y - y), `${slug} ${b.id}`).toBeLessThan(0.1)
      }
      expect(u.scoring.countMax, slug).toBe(10)
    }
  })

  it('treffen die Objektkugel am Geisterball ihres ersten Weges', () => {
    for (const slug of Object.keys(gemessen)) {
      const u = s(slug)
      const objekt = u.paths.find((p) => p.role === 'object')!
      const k = u.balls.find((b) => b.id === objekt.ballId)!
      const treff = u.paths.find((p) => p.ballId === 'w')!.segments[0]!.to
      expect(Math.hypot(treff.x - k.x, treff.y - k.y), slug).toBeCloseTo(TABLE.ballDiameter, 9)
      // Geisterball, Kugel und erster Zielpunkt liegen auf einer Linie.
      const ziel = objekt.segments[0]!.to
      const kreuz = (k.x - treff.x) * (ziel.y - treff.y) - (k.y - treff.y) * (ziel.x - treff.x)
      expect(kreuz, slug).toBeCloseTo(0, 9)
    }
  })

  it('verdecken danach die Kugel des Gegners mit der Sperrkugel', () => {
    for (const [slug, { gegner, sperre }] of Object.entries(versteck)) {
      const u = s(slug)
      const weisseWege = u.paths.filter((p) => p.role === 'cue')
      const weiss = weisseWege.at(-1)!.segments.at(-1)!.to
      const ziel =
        gegner === 'ende'
          ? u.paths.find((p) => p.role === 'object')!.segments.at(-1)!.to
          : u.balls.find((b) => b.id === gegner)!
      const k = u.balls.find((b) => b.id === sperre)!
      const dx = ziel.x - weiss.x
      const dy = ziel.y - weiss.y
      const abstand = Math.abs((k.x - weiss.x) * dy - (k.y - weiss.y) * dx) / Math.hypot(dx, dy)
      // Weniger als eine Kugelbreite: Der Weg des Weissen fuehrt in die Sperrkugel.
      expect(abstand, slug).toBeLessThan(TABLE.ballDiameter)
    }
  })

  it('lassen die 10 bei 8-Ball zuerst anspielen, nicht die 8', () => {
    expect(s('safe-gleicher-abstand-sperrkugeln').balls.find((b) => b.id === 'o10')!.order).toBe(1)
  })
})

describe('Safe-Uebungen nach BU Exam VI, Nr. 6 bis 10', () => {
  const s = (slug: string) => layouts.find((x) => x.id === `builtin-${slug}`)!
  const gemessen: Record<string, Record<string, [number, number]>> = {
    'safe-gleicher-abstand-neun-dazwischen': { w: [70.85, 33.13], o8: [69.52, 40.94], o9: [69.89, 47.13] },
    'safe-gleicher-abstand-selbst-versteckt': { w: [70.85, 33.13], o10: [69.62, 40.8], o8: [21.39, 47.51] },
    'safe-kurze-bruecke-halbvoll': { w: [82.2, 42.04], o10: [75.47, 46.61], o8: [23.88, 48.47] },
    'safe-kurze-bruecke-voll': { w: [81.31, 39.36], o10: [75.47, 46.61], o8: [23.88, 1.6] },
    'safe-kurze-bruecke-eingeklemmt': { w: [93.68, 30.55], o10: [96.28, 24.85], o8: [97.82, 7.96] },
  }
  const versteck: Record<string, { gegner: string; sperre: string; schnitt: number }> = {
    'safe-gleicher-abstand-neun-dazwischen': { gegner: 'ende', sperre: 'o9', schnitt: 32.5 },
    'safe-gleicher-abstand-selbst-versteckt': { gegner: 'o8', sperre: 'ende', schnitt: 33.5 },
    'safe-kurze-bruecke-halbvoll': { gegner: 'o8', sperre: 'ende', schnitt: 30 },
    'safe-kurze-bruecke-voll': { gegner: 'o8', sperre: 'ende', schnitt: 0 },
    'safe-kurze-bruecke-eingeklemmt': { gegner: 'o8', sperre: 'ende', schnitt: 31.5 },
  }
  const ende = (u: ReturnType<typeof s>) => u.paths.find((p) => p.role === 'object')!.segments.at(-1)!.to

  it('legen die Kugeln wie in den Bildern, die eigene 10 bei 8-Ball zuerst', () => {
    for (const [slug, soll] of Object.entries(gemessen)) {
      const u = s(slug)
      expect(u.balls.map((b) => b.id).sort(), slug).toEqual(Object.keys(soll).sort())
      for (const b of u.balls) {
        const [x, y] = soll[b.id]!
        expect(Math.hypot(b.x - x, b.y - y), `${slug} ${b.id}`).toBeLessThan(0.1)
      }
      const zehn = u.balls.find((b) => b.id === 'o10')
      if (zehn) expect(zehn.order, slug).toBe(1)
    }
  })

  it('treffen die Objektkugel am Geisterball unter dem angegebenen Schnittwinkel', () => {
    for (const [slug, { schnitt }] of Object.entries(versteck)) {
      const u = s(slug)
      const objekt = u.paths.find((p) => p.role === 'object')!
      const k = u.balls.find((b) => b.id === objekt.ballId)!
      const w = u.balls.find((b) => b.id === 'w')!
      const treff = u.paths.find((p) => p.ballId === 'w')!.segments[0]!.to
      expect(Math.hypot(treff.x - k.x, treff.y - k.y), slug).toBeCloseTo(TABLE.ballDiameter, 9)
      const ziel = objekt.segments[0]!.to
      const a = Math.atan2(treff.y - w.y, treff.x - w.x)
      const b = Math.atan2(ziel.y - k.y, ziel.x - k.x)
      let grad = (Math.abs(a - b) * 180) / Math.PI
      if (grad > 180) grad = 360 - grad
      expect(Math.abs(grad - schnitt), slug).toBeLessThan(1)
    }
  })

  it('verdecken danach die Kugel des Gegners', () => {
    for (const [slug, { gegner, sperre }] of Object.entries(versteck)) {
      const u = s(slug)
      const weiss = u.paths.filter((p) => p.role === 'cue').at(-1)!.segments.at(-1)!.to
      const ziel = gegner === 'ende' ? ende(u) : u.balls.find((b) => b.id === gegner)!
      const k = sperre === 'ende' ? ende(u) : u.balls.find((b) => b.id === sperre)!
      const dx = ziel.x - weiss.x
      const dy = ziel.y - weiss.y
      const abstand = Math.abs((k.x - weiss.x) * dy - (k.y - weiss.y) * dx) / Math.hypot(dx, dy)
      expect(abstand, slug).toBeLessThan(TABLE.ballDiameter)
    }
  })
})

describe('Safe-Uebungen nach BU Exam VI, Nr. 11 bis 15', () => {
  const s = (slug: string) => layouts.find((x) => x.id === `builtin-${slug}`)!
  const gemessen: Record<string, Record<string, [number, number]>> = {
    'safe-auseinander-lange-bande': { w: [50.72, 30.18], o7: [4.12, 29.97], o8: [44.22, 7.27], o9: [43.98, 3.22] },
    'safe-in-die-sperrkugeln': {
      w: [23.37, 32.17],
      o10: [24.84, 47.03],
      o11: [31.95, 25.22],
      o12: [34.99, 23.19],
      o8: [38.51, 31.79],
    },
    'safe-duenn-verstecken': {
      w: [9.49, 18.69],
      o10: [3.17, 18.62],
      o11: [83.36, 35.99],
      o12: [85.21, 31.91],
      o8: [1.82, 43.35],
    },
    'safe-lang-natuerlicher-winkel': { w: [56.19, 29.21], o7: [74.88, 24.88], o9: [87.4, 20.68], o8: [86.27, 16.76] },
    'safe-lang-innerer-effet': {
      w: [56.77, 37.57],
      o6: [95.87, 24.81],
      o7: [98.54, 7.27],
      o9: [81.38, 6.34],
      o8: [81.34, 2.7],
    },
  }
  // Wen der Gegner spielen muss ('ende' = die gestossene Kugel), welche
  // Kugeln die Sicht versperren, und der Schnittwinkel aus dem Bild.
  const versteck: Record<string, { gegner: string; sperren: string[]; schnitt: number }> = {
    'safe-auseinander-lange-bande': { gegner: 'ende', sperren: ['o8', 'o9'], schnitt: 45.8 },
    'safe-in-die-sperrkugeln': { gegner: 'o8', sperren: ['o11', 'o12'], schnitt: 53.1 },
    'safe-duenn-verstecken': { gegner: 'o8', sperren: ['o11'], schnitt: 84 },
    'safe-lang-natuerlicher-winkel': { gegner: 'ende', sperren: ['o8'], schnitt: 15.1 },
    'safe-lang-innerer-effet': { gegner: 'ende', sperren: ['o9'], schnitt: 30.9 },
  }
  const objekt = (u: ReturnType<typeof s>) => u.paths.find((p) => p.role === 'object')!

  it('legen die Kugeln wie in den Bildern, die eigene 10 bei 8-Ball zuerst', () => {
    for (const [slug, soll] of Object.entries(gemessen)) {
      const u = s(slug)
      expect(u.balls.map((b) => b.id).sort(), slug).toEqual(Object.keys(soll).sort())
      for (const b of u.balls) {
        const [x, y] = soll[b.id]!
        expect(Math.hypot(b.x - x, b.y - y), `${slug} ${b.id}`).toBeLessThan(0.1)
      }
      const zehn = u.balls.find((b) => b.id === 'o10')
      if (zehn) expect(zehn.order, slug).toBe(1)
    }
  })

  it('treffen die Objektkugel am Geisterball unter dem Schnittwinkel aus dem Bild', () => {
    for (const [slug, { schnitt }] of Object.entries(versteck)) {
      const u = s(slug)
      const o = objekt(u)
      const k = u.balls.find((b) => b.id === o.ballId)!
      const w = u.balls.find((b) => b.id === 'w')!
      const treff = u.paths.find((p) => p.ballId === 'w')!.segments[0]!.to
      expect(Math.hypot(treff.x - k.x, treff.y - k.y), slug).toBeCloseTo(TABLE.ballDiameter, 9)
      const ziel = o.segments[0]!.to
      const a = Math.atan2(treff.y - w.y, treff.x - w.x)
      const b = Math.atan2(ziel.y - k.y, ziel.x - k.x)
      let grad = (Math.abs(a - b) * 180) / Math.PI
      if (grad > 180) grad = 360 - grad
      expect(Math.abs(grad - schnitt), slug).toBeLessThan(1)
    }
  })

  it('legen jeden Bandenpunkt genau auf die Bande', () => {
    const r = TABLE.ballRadius
    for (const slug of Object.keys(versteck)) {
      for (const p of s(slug).paths) {
        for (const seg of p.segments.filter((x) => x.rail)) {
          const anBande = [seg.to.x - r, TABLE.length - r - seg.to.x, seg.to.y - r, TABLE.width - r - seg.to.y]
          expect(Math.min(...anBande.map(Math.abs)), `${slug} ${p.id}`).toBeLessThan(1e-9)
        }
      }
    }
  })

  it('verdecken danach die Kugel des Gegners', () => {
    for (const [slug, { gegner, sperren }] of Object.entries(versteck)) {
      const u = s(slug)
      const weiss = u.paths.filter((p) => p.role === 'cue').at(-1)!.segments.at(-1)!.to
      const ziel = gegner === 'ende' ? objekt(u).segments.at(-1)!.to : u.balls.find((b) => b.id === gegner)!
      const dx = ziel.x - weiss.x
      const dy = ziel.y - weiss.y
      for (const id of sperren) {
        const k = u.balls.find((b) => b.id === id)!
        const abstand = Math.abs((k.x - weiss.x) * dy - (k.y - weiss.y) * dx) / Math.hypot(dx, dy)
        expect(abstand, `${slug} ${id}`).toBeLessThan(TABLE.ballDiameter)
      }
    }
  })
})

describe('Safe-Uebungen nach BU Exam VI, Nr. 16 bis 20', () => {
  const s = (slug: string) => layouts.find((x) => x.id === `builtin-${slug}`)!
  const gemessen: Record<string, Record<string, [number, number]>> = {
    'safe-kick-und-stehen-bleiben': { w: [37.32, 12.42], o7: [6.26, 25.04], o8: [11, 23.72], o9: [18.67, 26.28] },
    'safe-ruecklaeufer-verstecken': { w: [18.34, 12.53], o7: [3.1, 12.36], o8: [11.3, 19.03], o9: [37.42, 24.81] },
    'safe-stopp-zwei-banden': { w: [24.98, 12.36], o7: [12.4, 18.07], o8: [12.4, 25.02], o9: [12.53, 6.45] },
    'safe-erst-bande-dann-duenn': {
      w: [87.5, 12.43],
      // Im Bild an der Bande (1,15); hier so hoch, dass der Geisterball
      // gerade noch auf dem Tisch liegt.
      o6: [31.4, 2.47],
      o7: [49.79, 5.97],
      o8: [31.2, 37.64],
      o9: [24.91, 37.67],
    },
    'safe-bande-kugel-bande': {
      w: [18.65, 24.57],
      o6: [62.48, 45.93],
      o7: [87.36, 45.86],
      o8: [74.82, 45.86],
      o9: [24.63, 37.6],
    },
  }
  // Der Gegner muss die gestossene Kugel an ihrem Ende spielen.
  const sperre: Record<string, string> = {
    'safe-kick-und-stehen-bleiben': 'o8',
    'safe-ruecklaeufer-verstecken': 'o8',
    'safe-stopp-zwei-banden': 'o9',
    'safe-erst-bande-dann-duenn': 'o9',
    'safe-bande-kugel-bande': 'o8',
  }
  const objekt = (u: ReturnType<typeof s>) => u.paths.find((p) => p.role === 'object')!
  const weg = (u: ReturnType<typeof s>) => u.paths.find((p) => p.ballId === 'w')!

  it('legen die Kugeln wie in den Bildern', () => {
    for (const [slug, soll] of Object.entries(gemessen)) {
      const u = s(slug)
      expect(u.balls.map((b) => b.id).sort(), slug).toEqual(Object.keys(soll).sort())
      for (const b of u.balls) {
        const [x, y] = soll[b.id]!
        expect(Math.hypot(b.x - x, b.y - y), `${slug} ${b.id}`).toBeLessThan(0.1)
      }
    }
  })

  it('treffen die Objektkugel am Ende des ersten Weges des Weissen', () => {
    for (const slug of Object.keys(gemessen)) {
      const u = s(slug)
      const k = u.balls.find((b) => b.id === objekt(u).ballId)!
      const treff = weg(u).segments.at(-1)!.to
      expect(Math.hypot(treff.x - k.x, treff.y - k.y), slug).toBeCloseTo(TABLE.ballDiameter, 9)
    }
  })

  it('spiegeln den Bandenpunkt bei Bande vor der Kugel, nahe am Bild', () => {
    // Nr. 16 ueber die linke Bande, Nr. 20 ueber die obere; gezeichnet bei
    // y = 23,23 bzw. x = 58,48.
    const kick = weg(s('safe-kick-und-stehen-bleiben')).segments
    const tickie = weg(s('safe-bande-kugel-bande')).segments
    expect(kick[0]!.to.x).toBeCloseTo(TABLE.ballRadius, 9)
    expect(Math.abs(kick[0]!.to.y - 23.23)).toBeLessThan(0.1)
    expect(tickie[0]!.to.y).toBeCloseTo(TABLE.width - TABLE.ballRadius, 9)
    expect(Math.abs(tickie[0]!.to.x - 58.48)).toBeLessThan(0.5)
    // Einfallswinkel = Ausfallwinkel an der Bande.
    for (const [w, b, g, achse] of [
      [s('safe-kick-und-stehen-bleiben').balls[0]!, kick[0]!.to, kick[1]!.to, 'x'],
      [s('safe-bande-kugel-bande').balls[0]!, tickie[0]!.to, tickie[1]!.to, 'y'],
    ] as const) {
      const quer = achse === 'x' ? 'y' : 'x'
      const vorher = (b[quer] - w[quer]) / Math.abs(b[achse] - w[achse])
      const nachher = (g[quer] - b[quer]) / Math.abs(g[achse] - b[achse])
      expect(nachher).toBeCloseTo(vorher, 9)
    }
  })

  it('legen bei Nr. 19 den Geisterball genau an die untere Bande', () => {
    const g = weg(s('safe-erst-bande-dann-duenn')).segments.at(-1)!.to
    expect(g.y).toBeGreaterThanOrEqual(TABLE.ballRadius)
    expect(g.y - TABLE.ballRadius).toBeLessThan(0.02)
  })

  it('bleiben bei Nr. 16 als Stoppball am Treffpunkt stehen', () => {
    const u = s('safe-kick-und-stehen-bleiben')
    expect(u.paths.filter((p) => p.role === 'cue')).toHaveLength(1)
  })

  it('verdecken danach die gestossene Kugel', () => {
    for (const [slug, id] of Object.entries(sperre)) {
      const u = s(slug)
      const weiss = u.paths.filter((p) => p.role === 'cue').at(-1)!.segments.at(-1)!.to
      const ziel = objekt(u).segments.at(-1)!.to
      const k = u.balls.find((b) => b.id === id)!
      const dx = ziel.x - weiss.x
      const dy = ziel.y - weiss.y
      const abstand = Math.abs((k.x - weiss.x) * dy - (k.y - weiss.y) * dx) / Math.hypot(dx, dy)
      expect(abstand, slug).toBeLessThan(TABLE.ballRadius)
    }
  })
})

describe('Nachlauf in die Ecke', () => {
  const s = layouts.find((x) => x.id === 'builtin-nachlauf-ecke')!
  const DIA = TABLE.length / 8
  const D = TABLE.ballDiameter

  it('legt je drei Kugeln auf Diamant 3 vor die beiden Ecken an der Kopfbande', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => b.x)).toEqual(Array(6).fill(3 * DIA))
    expect(kugeln.map((b) => b.y)).toEqual([
      TABLE.width - 1.5 * D,
      TABLE.width - 3 * D,
      TABLE.width - 4.5 * D,
      1.5 * D,
      3 * D,
      4.5 * D,
    ])
  })

  it('stellt jeden Weissen auf Diamant 5, gerade hinter Kugel und Tasche', () => {
    for (const p of s.paths.filter((x) => x.role === 'object')) {
      const k = s.balls.find((b) => b.id === p.ballId)!
      const w = s.balls.find((b) => b.kind === 'cue' && b.mark === k.number)!
      const tasche = k.number! <= 3 ? POCKET_BY_ID.tl : POCKET_BY_ID.bl
      const ziel = pocketAimPoint(tasche)
      expect(p.segments.map((g) => g.to)).toEqual([ziel])
      expect(w.x).toBe(5 * DIA)
      // Weisser, Kugel und Zielpunkt auf einer Geraden.
      const kreuz = (k.x - w.x) * (ziel.y - w.y) - (k.y - w.y) * (ziel.x - w.x)
      expect(kreuz).toBeCloseTo(0, 9)
      const linie = s.paths.find((x) => x.role === 'cue' && x.ballId === w.id)!
      expect(linie.segments[0]!.to).toEqual(ghostBall(k, ziel))
    }
  })

  it('legt die Positionszonen in die beiden Ecken, durch die die Kugeln laufen', () => {
    expect(s.fields!.map((f) => [f.x, f.y, f.w, f.h])).toEqual([
      [0, TABLE.width - DIA, DIA, DIA],
      [0, 0, DIA, DIA],
    ])
    expect(s.scoring.countMax).toBe(12)
  })
})

describe('Nachlauf in die Tasche', () => {
  const s = layouts.find((x) => x.id === 'builtin-nachlauf-tasche')!
  const DIA = TABLE.length / 8

  it('legt die Kugeln oben auf Diamant 2 und unten auf Diamant 3, nahe am Buchbild', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    // Gemessen: oben 24,6 auf 47,4 / 44,0 / 40,6, unten 37,2 auf 3,4 / 7,1 / 10,6.
    // Kugel 1 und 4 liegen jeweils an der langen Bande.
    const gemessen = [
      [24.6, 47.4],
      [24.6, 44.0],
      [24.6, 40.6],
      [37.2, 3.4],
      [37.2, 7.1],
      [37.2, 10.6],
    ]
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6])
    kugeln.forEach((b, i) => {
      expect(Math.abs(b.x - gemessen[i]![0]!), b.id).toBeLessThan(1)
      expect(Math.abs(b.y - gemessen[i]![1]!), b.id).toBeLessThan(1)
    })
  })

  it('stellt jeden Weissen drei Diamanten hinter seine Kugel, gerade auf die Tasche', () => {
    for (const p of s.paths.filter((x) => x.role === 'object')) {
      const k = s.balls.find((b) => b.id === p.ballId)!
      const w = s.balls.find((b) => b.kind === 'cue' && b.mark === k.number)!
      const ziel = pocketAimPoint(k.number! <= 3 ? POCKET_BY_ID.tl : POCKET_BY_ID.bl)
      expect(p.segments.map((g) => g.to)).toEqual([ziel])
      expect(w.x).toBe(k.number! <= 3 ? 5 * DIA : 6 * DIA)
      const kreuz = (k.x - w.x) * (ziel.y - w.y) - (k.y - w.y) * (ziel.x - w.x)
      expect(kreuz).toBeCloseTo(0, 9)
      const linie = s.paths.find((x) => x.role === 'cue' && x.ballId === w.id)!
      expect(linie.segments[0]!.to).toEqual(ghostBall(k, ziel))
    }
  })

  it('hat keine Positionszone: Position zaehlt nur in der Tasche', () => {
    expect(s.fields ?? []).toEqual([])
    expect(s.scoring.countMax).toBe(12)
  })
})

describe('Rücklauf in die Zone', () => {
  const s = layouts.find((x) => x.id === 'builtin-ruecklauf-zone')!
  const DIA = TABLE.length / 8

  it('legt die Kugeln oben auf Diamant 2 und unten auf Diamant 1, nahe am Buchbild', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    // Gemessen: oben 24,7 auf 48,4 / 44,8 / 41,3, unten 12,3 auf 1,4 / 4,2 / 7,1.
    const gemessen = [
      [24.7, 48.4],
      [24.7, 44.8],
      [24.7, 41.3],
      [12.3, 1.4],
      [12.3, 4.2],
      [12.3, 7.1],
    ]
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6])
    kugeln.forEach((b, i) => {
      expect(Math.abs(b.x - gemessen[i]![0]!), b.id).toBeLessThan(1)
      expect(Math.abs(b.y - gemessen[i]![1]!), b.id).toBeLessThan(1)
    })
    // Keine Kugel liegt auf einer anderen oder in der Bande.
    for (const a of kugeln) {
      expect(a.y).toBeGreaterThan(TABLE.ballRadius)
      expect(a.y).toBeLessThan(TABLE.width - TABLE.ballRadius)
      for (const b of kugeln) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(TABLE.ballDiameter)
    }
  })

  it('stellt alle Weissen auf Diamant 5, gerade hinter Kugel und Tasche', () => {
    for (const p of s.paths.filter((x) => x.role === 'object')) {
      const k = s.balls.find((b) => b.id === p.ballId)!
      const w = s.balls.find((b) => b.kind === 'cue' && b.mark === k.number)!
      const ziel = pocketAimPoint(k.number! <= 3 ? POCKET_BY_ID.tl : POCKET_BY_ID.bl)
      expect(p.segments.map((g) => g.to)).toEqual([ziel])
      expect(w.x).toBe(5 * DIA)
      const kreuz = (k.x - w.x) * (ziel.y - w.y) - (k.y - w.y) * (ziel.x - w.x)
      expect(kreuz).toBeCloseTo(0, 9)
    }
  })

  it('fuehrt jeden Rueckweg ohne Bande in die Zone ab Diamant 6 1/2', () => {
    const zone = s.fields![0]!
    expect([zone.x, zone.y, zone.w, zone.h]).toEqual([6.5 * DIA, 0, TABLE.length - 6.5 * DIA, TABLE.width])
    const wege = s.paths.filter((x) => x.role === 'cue')
    expect(wege).toHaveLength(6)
    for (const p of wege) {
      const ende = p.segments.at(-1)!.to
      expect(ende.x).toBeGreaterThan(zone.x)
      expect(ende.y).toBeGreaterThan(TABLE.ballRadius)
      expect(ende.y).toBeLessThan(TABLE.width - TABLE.ballRadius)
    }
    expect(s.scoring.countMax).toBe(12)
  })
})

describe('Kleiner Positionsbereich 3', () => {
  const s = layouts.find((x) => x.id === 'builtin-kleiner-positionsbereich-3')!

  it('legt zehn Kugeln wie im Buchbild, jede weniger als einen Zoll daneben', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    // Gemessen: 6 bis 10 bei 24,75 auf 28,7 / 33,1 / 37,5 / 42,4 / 46,8.
    // Kugel 1 bis 5 liegen im Bild auf einer Linie und verschmelzen mit ihr;
    // messbar waren nur die Mitten von 1 bis 3 (7,0) und von 4 und 5 (18,0).
    // Die Werte hier sind die gleichmaessige Reihe dazu.
    const gemessen = [
      [2.6, 25],
      [7.2, 25],
      [11.8, 25],
      [16.4, 25],
      [21.0, 25],
      [24.75, 28.7],
      [24.75, 33.1],
      [24.75, 37.5],
      [24.75, 42.4],
      [24.75, 46.8],
    ]
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    kugeln.forEach((b, i) => {
      expect(Math.hypot(b.x - gemessen[i]![0]!, b.y - gemessen[i]![1]!), b.id).toBeLessThan(1)
    })
    // Zwischen den Kugeln bleibt Platz: keine beruehrt eine andere.
    for (const a of kugeln) {
      for (const b of kugeln) {
        if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(TABLE.ballDiameter)
      }
    }
  })

  it('trifft die gemessenen Mitten der Reihe 1 bis 5', () => {
    const x = (nr: number) => s.balls.find((b) => b.id === `o${nr}`)!.x
    expect(Math.abs((x(1) + x(2) + x(3)) / 3 - 7.0)).toBeLessThan(0.5)
    expect(Math.abs((x(4) + x(5)) / 2 - 18.0)).toBeLessThan(0.5)
  })

  it('schickt die Kugeln in die Ecke oben links und beginnt mit Ball in Hand', () => {
    const ziel = pocketAimPoint(POCKET_BY_ID.tl)
    for (const p of s.paths.filter((x) => x.role === 'object')) expect(p.segments.map((g) => g.to)).toEqual([ziel])
    expect(s.scoring.countMax).toBe(10)
    expect(s.coachNotes).toContain('Ball in Hand')
  })
})

describe('Kleiner Positionsbereich 4', () => {
  const s = layouts.find((x) => x.id === 'builtin-kleiner-positionsbereich-4')!

  it('legt zwei Spalten auf Diamant 3 wie im Buchbild, jede Kugel weniger als einen halben Zoll daneben', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    const gemessen = [47.6, 44.3, 41.1, 37.7, 34.4, 2.6, 5.9, 9.2, 12.6, 15.9]
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    kugeln.forEach((b, i) => {
      expect(b.x, b.id).toBe(37.5)
      expect(Math.abs(b.y - gemessen[i]!), b.id).toBeLessThan(0.5)
    })
    // Eine halbe Kugelbreite Luft zur Bande und zwischen den Kugeln.
    expect(TABLE.width - TABLE.ballRadius - kugeln[0]!.y).toBeCloseTo(TABLE.ballRadius, 9)
    expect(kugeln[5]!.y - TABLE.ballRadius).toBeCloseTo(TABLE.ballRadius, 9)
    expect(kugeln[0]!.y - kugeln[1]!.y - TABLE.ballDiameter).toBeCloseTo(TABLE.ballRadius, 9)
  })

  it('schickt 1 bis 5 in die Ecke oben rechts und 6 bis 10 in die unten rechts', () => {
    const o = s.paths.find((p) => p.role === 'object')!
    expect(o.ballId).toBe('o1')
    expect(o.segments.map((g) => g.to)).toEqual([pocketAimPoint(POCKET_BY_ID.tr)])
    expect(s.coachNotes).toContain('erst 6 bis 10')
    expect(s.scoring.countMax).toBe(10)
  })
})

describe('Großer Positionsbereich 3', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich-3')!

  it('legt zwei Spalten auf Kopf- und Fusspunkt wie im Buchbild, jede Kugel weniger als einen halben Zoll daneben', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    const gemessen = [25.0, 25.1, 30.8, 19.4, 36.5, 13.8, 42.3, 8.1, 47.7, 2.4]
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    kugeln.forEach((b, i) => {
      expect(b.x, b.id).toBe(i % 2 === 0 ? TABLE.footSpot.x : TABLE.headSpot.x)
      expect(Math.abs(b.y - gemessen[i]!), b.id).toBeLessThan(0.5)
    })
    // Eine halbe Kugelbreite Luft zwischen Kugel 9 bzw. 10 und der Bande.
    expect(TABLE.width - TABLE.ballRadius - kugeln[8]!.y).toBeCloseTo(TABLE.ballRadius, 9)
    expect(kugeln[9]!.y - TABLE.ballRadius).toBeCloseTo(TABLE.ballRadius, 9)
  })

  it('schickt die ungeraden in die Ecke oben rechts, die geraden unten links', () => {
    const ziel = (id: string) => s.paths.find((p) => p.ballId === id)!.segments.map((g) => g.to)
    expect(ziel('o1')).toEqual([pocketAimPoint(POCKET_BY_ID.tr)])
    expect(ziel('o2')).toEqual([pocketAimPoint(POCKET_BY_ID.bl)])
    expect(s.coachNotes).toContain('Ball in Hand')
    expect(s.scoring.countMax).toBe(10)
  })
})

describe('Großer Positionsbereich 4', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich-4')!

  it('legt alle zehn Kugeln auf die Laengsmitte wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    // Gemessen; 6 und 8 verdeckt im Bild das Dreieck.
    const gemessen: (number | null)[] = [75.0, 24.8, 80.6, 19.2, 86.1, null, 91.6, null, 97.7, 2.5]
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    kugeln.forEach((b, i) => {
      expect(b.y, b.id).toBe(TABLE.width / 2)
      if (gemessen[i] !== null) expect(Math.abs(b.x - gemessen[i]!), b.id).toBeLessThan(0.5)
    })
    // Eine halbe Kugelbreite Luft zwischen Kugel 9 bzw. 10 und der Bande.
    expect(TABLE.length - TABLE.ballRadius - kugeln[8]!.x).toBeCloseTo(TABLE.ballRadius, 9)
    expect(kugeln[9]!.x - TABLE.ballRadius).toBeCloseTo(TABLE.ballRadius, 9)
  })

  it('zeichnet Kugel 1 in beide Ecken rechts und Kugel 2 in beide Ecken links', () => {
    const ziele = (id: string) =>
      s.paths.filter((p) => p.ballId === id).map((p) => p.segments.map((g) => g.to)[0])
    expect(ziele('o1')).toEqual([pocketAimPoint(POCKET_BY_ID.tr), pocketAimPoint(POCKET_BY_ID.br)])
    expect(ziele('o2')).toEqual([pocketAimPoint(POCKET_BY_ID.bl), pocketAimPoint(POCKET_BY_ID.tl)])
    expect(s.coachNotes).toContain('Ball in Hand')
    expect(s.scoring.countMax).toBe(10)
  })
})

describe('Bälle Press Bande 3', () => {
  const s = layouts.find((x) => x.id === 'builtin-press-bande-3')!

  it('legt sechs Kugeln fest an die obere Bande, genau auf die Diamanten wie im Buchbild', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    const gemessen = [87.4, 74.9, 62.4, 12.5, 25.0, 37.5]
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6])
    kugeln.forEach((b, i) => {
      expect(b.y, b.id).toBe(TABLE.width - TABLE.ballRadius)
      expect(Math.abs(b.x - gemessen[i]!), b.id).toBeLessThan(0.5)
    })
    expect(s.balls.find((b) => b.kind === 'cue')).toMatchObject({ x: TABLE.length / 2, y: TABLE.width / 2 })
  })

  it('schickt 1 bis 3 in die Ecke oben rechts, 4 bis 6 in die oben links, an der Bande entlang', () => {
    for (const p of s.paths.filter((x) => x.role === 'object')) {
      const nr = Number(p.ballId!.slice(1))
      const ziel = pocketAimPoint(POCKET_BY_ID[nr <= 3 ? 'tr' : 'tl'])
      expect(p.segments.map((g) => g.to), p.id).toEqual([{ x: ziel.x, y: TABLE.width - TABLE.ballRadius }])
    }
  })

  it('zeichnet die beiden Wege A und B ueber drei bzw. zwei Banden', () => {
    const a = s.paths.find((p) => p.id === 'weg-a')!
    const b = s.paths.find((p) => p.id === 'weg-b')!
    expect(a.segments).toHaveLength(3)
    expect(a.segments[0]!.to.x).toBe(TABLE.length - TABLE.ballRadius)
    expect(a.segments[1]!.to.y).toBe(TABLE.ballRadius)
    expect(b.segments).toHaveLength(2)
    expect(b.segments[0]!.to.y).toBe(TABLE.ballRadius)
    expect(s.scoring.countMax).toBe(6)
    expect(s.coachNotes).not.toContain('Ball in Hand auf')
  })
})

describe('Bälle Press Bande 4', () => {
  const s = layouts.find((x) => x.id === 'builtin-press-bande-4')!

  it('legt Kugel, Weissen und Gassenkugeln wie im Buchbild', () => {
    expect(s.balls.find((b) => b.kind === 'object')).toMatchObject({ x: TABLE.length - TABLE.ballRadius, y: 25 })
    const w = s.balls.find((b) => b.kind === 'cue')!
    expect(Math.hypot(w.x - 87.4, w.y - 6.6)).toBeLessThan(0.5)
    const gassen = s.balls.filter((b) => b.kind === 'obstacle')
    const gemessen = [43.8, 31.1, 18.4, 5.8]
    expect(gassen).toHaveLength(4)
    gassen.forEach((b, i) => {
      expect(b.x, b.id).toBe(TABLE.length / 2)
      expect(Math.abs(b.y - gemessen[i]!), b.id).toBeLessThan(0.5)
    })
  })

  it('schickt den Weissen durch fuenf Gassen, durch 1 und 5 auch ueber die lange Bande', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'obstacle').map((b) => b.y)
    const grenzen = [TABLE.width, ...kugeln, 0]
    for (let n = 1; n <= 5; n++) {
      const p = s.paths.find((x) => x.id === `gasse${n}`)!
      const ziel = p.segments.at(-1)!.to
      // Das Ziel liegt in der Gasse, mit Platz fuer den Weissen zu beiden Seiten.
      expect(ziel.y, p.id).toBeLessThan(grenzen[n - 1]! - TABLE.ballRadius)
      expect(ziel.y, p.id).toBeGreaterThan(grenzen[n]! + TABLE.ballRadius)
      expect(ziel.x).toBeLessThan(TABLE.length / 2)
      expect(p.segments, p.id).toHaveLength(n === 1 || n === 5 ? 2 : 1)
    }
    expect(s.paths.find((p) => p.role === 'object')!.segments[0]!.to.x).toBe(TABLE.length - TABLE.ballRadius)
    expect(s.scoring.countMax).toBe(5)
  })
})

describe('Endlos-Übung', () => {
  const s = layouts.find((x) => x.id === 'builtin-endlos-uebung')!

  it('legt fuenf Kugeln auf die Laengsmitte wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const gemessen: Record<number, number> = { 5: 3.5, 6: 96.6, 7: 24.9, 8: 75.2, 9: 50.1 }
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => b.number).sort()).toEqual([5, 6, 7, 8, 9])
    for (const b of kugeln) {
      expect(b.y, b.id).toBe(TABLE.width / 2)
      expect(Math.abs(b.x - gemessen[b.number!]!), b.id).toBeLessThan(0.5)
    }
    // 5 und 6 liegen eine Kugelbreite vor der kurzen Bande.
    const x = (nr: number) => kugeln.find((b) => b.number === nr)!.x
    expect(x(5) - TABLE.ballRadius).toBeCloseTo(TABLE.ballDiameter, 9)
    expect(TABLE.length - TABLE.ballRadius - x(6)).toBeCloseTo(TABLE.ballDiameter, 9)
  })

  it('zaehlt bis 15 Kugeln, beginnt mit Ball in Hand und zeichnet keine Wege', () => {
    expect(s.scoring.countMax).toBe(15)
    expect(s.paths).toEqual([])
    expect(s.coachNotes).toContain('Ball in Hand')
  })
})

describe('Standardpositionsbälle', () => {
  const ball = (n: number) => layouts.find((x) => x.id === `builtin-standardpositionsball-${n}`)!
  const lage = (n: number, id: string) => ball(n).balls.find((b) => b.id === id)!
  const nah = (n: number, id: string, x: number, y: number) =>
    expect(Math.hypot(lage(n, id).x - x, lage(n, id).y - y), `${n} ${id}`).toBeLessThan(1)

  it('legen Kugeln und Weisse wie in den fuenf Buchbildern, jede weniger als einen Zoll daneben', () => {
    nah(1, 'w1', 87.5, 37.8)
    nah(1, 'o1', 75.0, 46.9)
    nah(2, 'w', 50.2, 25)
    nah(2, 'o1', 37.7, 25.2)
    nah(2, 'o2', 98.9, 25)
    nah(3, 'o1', 24.9, 25)
    nah(3, 'w1', 76.2, 43.3)
    nah(3, 'w2', 76.2, 6.2)
    nah(4, 'o1', 49.6, 46.4)
    nah(4, 'w1', 96.3, 44.2)
    nah(5, 'o1', 50.2, 37.5)
    nah(5, 'o2', 50.2, 12.3)
    nah(5, 'w1', 76.4, 36.2)
    nah(5, 'w2', 76.4, 13.6)
  })

  it('setzen Weissen, Kugel und Ecke bei Ball 4 auf eine Gerade', () => {
    for (const [w, o, t] of [['w1', 'o1', 'tl'], ['w2', 'o2', 'bl']] as const) {
      const a = lage(4, w)
      const b = lage(4, o)
      const z = pocketAimPoint(POCKET_BY_ID[t])
      expect((b.x - a.x) * (z.y - a.y) - (b.y - a.y) * (z.x - a.x)).toBeCloseTo(0, 9)
    }
  })

  it('enden mit dem Weg des Weissen in der Zone, wo es eine gibt', () => {
    for (const n of [1, 2, 5]) {
      const s = ball(n)
      for (const p of s.paths.filter((x) => x.id.startsWith('position'))) {
        const ende = p.segments.at(-1)!.to
        const drin = s.fields!.some((f) => ende.x >= f.x && ende.x <= f.x + f.w && ende.y >= f.y && ende.y <= f.y + f.h)
        expect(drin, `${n} ${p.id}`).toBe(true)
      }
    }
    expect(ball(3).fields).toEqual([])
  })

  it('zaehlen je drei Stoesse und verlangen Kugel und Position', () => {
    for (const n of [1, 2, 3, 4, 5]) {
      expect(ball(n).scoring.countMax).toBe(3)
      expect(ball(n).coachNotes).toContain('beides muss')
    }
  })
})

describe('9-Ball-Situation 2', () => {
  const s = layouts.find((x) => x.id === 'builtin-neun-ball-situation-2')!

  it('legt alle neun Kugeln und den Weissen wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      w: [62.4, 25.0],
      o1: [87.4, 12.5],
      o2: [12.4, 1.2],
      o3: [12.4, 48.9],
      o4: [49.9, 25.0],
      o5: [24.9, 25.0],
      o6: [74.9, 25.0],
      o7: [98.9, 37.5],
      o8: [98.9, 12.4],
      o9: [1.2, 25.0],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.5)
    }
    expect(s.scoring.countMax).toBe(9)
    expect(s.paths).toEqual([])
  })
})

describe('Geradlinigkeit und Fokussierung 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-geradlinigkeit-fokussierung-1')!

  it('legt 15 Kugeln auf die Laengsmitte wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const gemessen = [3.4, 8.8, 14.0, 19.5, 25.0, 37.4, 43.8, 49.9, 56.4, 62.6, 75.1, 80.4, 85.8, 91.3, 96.7]
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => b.number)).toEqual(gemessen.map((_, i) => i + 1))
    kugeln.forEach((b, i) => {
      expect(b.y, b.id).toBe(TABLE.width / 2)
      expect(Math.abs(b.x - gemessen[i]!), b.id).toBeLessThan(0.5)
    })
  })

  it('legt den Weissen fest an die lange Bande, gerade hinter Kugel und Tasche', () => {
    const tasche = { o1: 'tl', o6: 'tm', o11: 'tr' } as const
    const weisse = s.balls.filter((b) => b.kind === 'cue')
    expect(weisse).toHaveLength(3)
    for (const p of s.paths.filter((x) => x.role === 'cue')) {
      const w = s.balls.find((b) => b.id === p.ballId)!
      const k = s.balls.find((b) => b.id === s.paths.find((q) => q.id === p.id.replace('weg', 'tasche'))!.ballId)!
      const z = pocketAimPoint(POCKET_BY_ID[tasche[k.id as keyof typeof tasche]])
      expect(w.y).toBe(TABLE.ballRadius)
      expect((k.x - w.x) * (z.y - w.y) - (k.y - w.y) * (z.x - w.x), w.id).toBeCloseTo(0, 9)
    }
    expect(s.scoring.countMax).toBe(15)
    expect(s.attributes.elevation).toBe(10)
  })
})

describe('Winkelball und Fokussierung 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-winkel-fokussierung-1')!

  it('legt je fuenf Kugeln an beide Enden wie im Buchbild, jede hoechstens 1,3 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      l1: [12.8, 25], l2: [2.7, 25], l3: [18.6, 37.5], l4: [12.5, 46.7], l5: [25.4, 25],
      r1: [87.4, 25.5], r2: [97.7, 25.7], r3: [81.5, 38], r4: [87.2, 47.2], r5: [74.9, 25.5],
    }
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of kugeln) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(1.3)
    }
    // Die gestrichelten Kugeln im Buch: 2 und 4 eine Kugelbreite vor der Bande.
    expect(kugeln.filter((b) => b.railGap === 1).map((b) => b.id).sort()).toEqual(['l2', 'l4', 'r2', 'r4'])
  })

  it('legt die Weissen fest an die lange Bande auf Diamant 2 und 6, erhoeht gespielt', () => {
    const weisse = s.balls.filter((b) => b.kind === 'cue')
    expect(weisse.map((b) => [b.x, b.y])).toEqual([
      [2 * 12.5, TABLE.ballRadius],
      [6 * 12.5, TABLE.ballRadius],
    ])
    expect(s.attributes.elevation).toBe(10)
    expect(s.scoring.countMax).toBe(10)
  })
})

describe('Alternative 9-Ball-Übung', () => {
  const s = layouts.find((x) => x.id === 'builtin-alternative-neun-ball-situation')!

  it('legt alle neun Kugeln und den Weissen wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      w: [62.6, 25.0],
      o1: [76.4, 16.2],
      o2: [76.2, 34.1],
      o3: [25.1, 25.0],
      o4: [50.1, 25.0],
      o5: [25.2, 37.7],
      o6: [25.1, 12.6],
      o7: [62.5, 49.1],
      o8: [62.6, 1.4],
      o9: [1.2, 25.0],
    }
    expect(s.balls.map((b) => b.id).sort()).toEqual(Object.keys(gemessen).sort())
    for (const b of s.balls) {
      const [x, y] = gemessen[b.id]!
      expect(Math.hypot(b.x - x, b.y - y), b.id).toBeLessThan(0.5)
    }
    expect(s.scoring.countMax).toBe(9)
    expect(s.paths).toEqual([])
  })

  it('legt die 1 und die 2 in Linie vom Weissen zu den Ecken rechts', () => {
    const ort = (id: string) => s.balls.find((b) => b.id === id)!
    const w = ort('w')
    for (const [id, tasche] of [['o1', 'br'], ['o2', 'tr']] as const) {
      const k = ort(id)
      const z = pocketAimPoint(POCKET_BY_ID[tasche])
      expect((k.x - w.x) * (z.y - w.y) - (k.y - w.y) * (z.x - w.x), id).toBeCloseTo(0, 9)
    }
  })
})

describe('Endlos Press Bande', () => {
  const s = layouts.find((x) => x.id === 'builtin-endlos-press-bande')!

  it('legt vier Kugeln fest an die langen Banden auf Diamant 2 und 6, ueber Kreuz nummeriert', () => {
    const R = TABLE.ballRadius
    const ort = (id: string) => {
      const b = s.balls.find((x) => x.id === id)!
      return [b.x, b.y]
    }
    expect(ort('o6')).toEqual([25, TABLE.width - R])
    expect(ort('o7')).toEqual([75, R])
    expect(ort('o8')).toEqual([75, TABLE.width - R])
    expect(ort('o9')).toEqual([25, R])
  })

  it('legt den Weissen wie im Buchbild, weniger als einen Zoll daneben, und zaehlt bis 12', () => {
    const w = s.balls.find((b) => b.kind === 'cue')!
    expect(Math.hypot(w.x - 53.1, w.y - 44.3)).toBeLessThan(1)
    expect(s.scoring.countMax).toBe(12)
    expect(s.paths).toEqual([])
  })
})

describe('Standardpositionen für Fortgeschrittene', () => {
  const drills = [1, 2, 3, 4, 5, 6, 7, 8].map(
    (n) => layouts.find((x) => x.id === `builtin-standardposition-fortgeschritten-${n}`)!,
  )
  // Gemessen in den kleinen Tischen des Blatts: Weisser und Kugel je Drill.
  const gemessen: [number, number, number, number][] = [
    [25.3, 12.1, 17.4, 24.6],
    [27.4, 11.9, 17.1, 24.9],
    [1.9, 11.8, 3.5, 24.6],
    [76.4, 14.6, 50.0, 12.5],
    [50.0, 12.4, 25.1, 45.3],
    [76.25, 3.75, 25.0, 25.0],
    [62.8, 2.9, 37.5, 0.4],
    [96.8, 6.9, 49.9, 3.9],
  ]

  it('liegt hoechstens 1,4 Zoll neben der Messung, mit 20 Punkten je Durchgang', () => {
    drills.forEach((s, i) => {
      const [wx, wy, kx, ky] = gemessen[i]!
      const w = s.balls.find((b) => b.kind === 'cue')!
      const k = s.balls.find((b) => b.id === 'o1')!
      expect(Math.hypot(w.x - wx, w.y - wy), `Weisser ${i + 1}`).toBeLessThan(1.4)
      expect(Math.hypot(k.x - kx, k.y - ky), `Kugel ${i + 1}`).toBeLessThan(1.4)
      expect(s.scoring.countMax).toBe(20)
    })
  })

  it('fuehrt den Weissen in seine Zone; im Stoppball von Drill 8 liegt schon der Treffpunkt darin', () => {
    drills.forEach((s, i) => {
      const zone = s.fields![0]!
      const weg = s.paths.find((p) => p.id === 'position')
      const ende = i === 7 ? s.paths.find((p) => p.id === 'weg1')!.segments.at(-1)!.to : weg!.segments.at(-1)!.to
      expect(ende.x, `Drill ${i + 1}`).toBeGreaterThan(zone.x)
      expect(ende.x, `Drill ${i + 1}`).toBeLessThan(zone.x + zone.w)
      expect(ende.y, `Drill ${i + 1}`).toBeGreaterThan(zone.y)
      expect(ende.y, `Drill ${i + 1}`).toBeLessThan(zone.y + zone.h)
    })
  })

  it('ersetzt die Dreiecke von Drill 1 bis 3 durch das groesste Rechteck im rechten Winkel', () => {
    // Drill 1: Dreieck 75-100 / 30-50; Drill 2 und 3: 75-100 / 0-24.
    expect(drills[0]!.fields![0]).toMatchObject({ x: 87.5, y: 40, w: 12.5, h: 10 })
    for (const s of drills.slice(1, 3)) expect(s.fields![0]).toMatchObject({ x: 87.5, y: 0, w: 12.5, h: 12 })
    // Dort zeigt eine zweite Kugel an der rechten Bande, wofuer die Position gut ist.
    expect(drills.map((s) => s.balls.some((b) => b.id === 'o2'))).toEqual([true, true, true, false, false, false, false, false])
  })
})

describe('Spielball-Richtungsübung 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-spielball-richtung-1')!

  it('legt Kugel A und die sieben Ziele wie im Buchbild, jede weniger als einen halben Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      oA: [12.5, 37.5],
      z1: [49.8, 1.4],
      z2: [62.4, 1.25],
      z3: [74.9, 1.25],
      z4: [87.2, 1.25],
      z5: [98.4, 1.8],
      z6: [98.6, 12.6],
      z7: [98.6, 24.9],
    }
    for (const [id, [x, y]] of Object.entries(gemessen)) {
      const b = s.balls.find((k) => k.id === id)!
      expect(Math.hypot(b.x - x, b.y - y), id).toBeLessThan(0.5)
    }
    expect(s.balls.filter((b) => b.kind === 'obstacle').map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(s.scoring.countMax).toBe(7)
  })

  it('setzt den Weissen ins Feld unter A und fuehrt ihn vom Treffpunkt an jedes Ziel heran', () => {
    const feld = s.fields![0]!
    const w = s.balls.find((b) => b.kind === 'cue')!
    expect(feld).toMatchObject({ x: 12.5, y: 0, w: 12.5, h: 12.5 })
    expect(w.x).toBeGreaterThan(feld.x)
    expect(w.x).toBeLessThan(feld.x + feld.w)
    expect(w.y).toBeLessThan(feld.h)
    for (let i = 1; i <= 7; i++) {
      const weg = s.paths.find((p) => p.id === `ziel${i}`)!
      const ziel = s.balls.find((b) => b.id === `z${i}`)!
      const ende = weg.segments.at(-1)!.to
      // Der Weisse endet dort, wo er die Zielkugel beruehrt: eine Kugelbreite vor ihrer Mitte.
      expect(Math.hypot(ende.x - ziel.x, ende.y - ziel.y), `Ziel ${i}`).toBeCloseTo(TABLE.ballDiameter, 9)
    }
  })
})

describe('Spielball-Richtungsübung 2', () => {
  const s = layouts.find((x) => x.id === 'builtin-spielball-richtung-2')!

  it('legt Kugel A, die fuenf Ziele und den Weissen wie im Buchbild, jede weniger als 0,85 Zoll daneben', () => {
    const gemessen: Record<string, [number, number]> = {
      w: [76.4, 26.9],
      oA: [12.4, 37.75],
      z1: [98.8, 38.3],
      z2: [98.5, 48.85],
      z3: [87.5, 49.3],
      z4: [74.9, 49.3],
      z5: [62.5, 49.3],
    }
    for (const [id, [x, y]] of Object.entries(gemessen)) {
      const b = s.balls.find((k) => k.id === id)!
      expect(Math.hypot(b.x - x, b.y - y), id).toBeLessThan(0.85)
    }
    expect(s.scoring.countMax).toBe(5)
  })

  it('fuehrt den Weissen ueber die linke und die untere Bande an jedes Ziel, mit gleichen Winkeln', () => {
    const R = TABLE.ballRadius
    for (let i = 1; i <= 5; i++) {
      const weg = s.paths.find((p) => p.id === `ziel${i}`)!
      const [links, unten, ende] = weg.segments.map((g) => g.to)
      const ziel = s.balls.find((b) => b.id === `z${i}`)!
      expect(links!.x).toBe(R)
      expect(unten!.y).toBe(R)
      // Einfallswinkel gleich Ausfallswinkel an beiden Banden.
      const a = weg.from!
      expect((a.y - links!.y) / (a.x - links!.x), `links ${i}`).toBeCloseTo((links!.y - unten!.y) / (unten!.x - links!.x), 9)
      expect((links!.y - unten!.y) / (unten!.x - links!.x), `unten ${i}`).toBeCloseTo((ziel.y - unten!.y) / (ziel.x - unten!.x), 9)
      expect(Math.hypot(ende!.x - ziel.x, ende!.y - ziel.y)).toBeCloseTo(TABLE.ballDiameter, 9)
    }
  })
})

describe('Rücklauf über die Bande', () => {
  const s = layouts.find((x) => x.id === 'builtin-ruecklauf-bande')!
  const n = layouts.find((x) => x.id === 'builtin-nachlauf-ecke')!
  const DIA = TABLE.length / 8

  it('steht genauso auf dem Tisch wie der Nachlauf in die Ecke', () => {
    expect(s.balls).toEqual(n.balls)
    expect(s.paths.filter((p) => p.role === 'object')).toEqual(n.paths.filter((p) => p.role === 'object'))
  })

  it('schickt jeden Weissen vom Kontaktpunkt an die kurze Bande und zurueck in die Zone', () => {
    const zone = s.fields![0]!
    expect([zone.x, zone.y, zone.w, zone.h]).toEqual([6 * DIA, 0, 2 * DIA, TABLE.width])
    const wege = s.paths.filter((p) => p.role === 'cue')
    expect(wege).toHaveLength(6)
    for (const p of wege) {
      const [bande, ende] = p.segments.map((g) => g.to) as [{ x: number; y: number }, { x: number; y: number }]
      expect(bande.x).toBe(TABLE.length - TABLE.ballRadius)
      expect(ende.x).toBeGreaterThan(zone.x)
      expect(ende.x).toBeLessThan(bande.x)
      // Jeder Weisse bleibt in seiner Haelfte des Tisches.
      expect(bande.y > TABLE.width / 2).toBe(p.from!.y > TABLE.width / 2)
      expect(ende.y > TABLE.width / 2).toBe(p.from!.y > TABLE.width / 2)
    }
    expect(s.scoring.countMax).toBe(12)
  })
})

describe('Kleiner Positionsbereich 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-kleiner-positionsbereich-1')!
  const kugeln = s.balls.filter((b) => b.kind === 'object')

  it('legt fuenf Kugeln im Abstand von 20 Grad auf einen Bogen um die obere Mitteltasche', () => {
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5])
    const mund = { x: TABLE.length / 2, y: TABLE.width }
    for (const k of kugeln) expect(Math.hypot(k.x - mund.x, k.y - mund.y)).toBeCloseTo(10.25, 9)
    const winkel = kugeln.map((k) => Math.round((Math.atan2(k.x - mund.x, mund.y - k.y) * 180) / Math.PI))
    expect(winkel).toEqual([40, 20, 0, -20, -40])
    // Kein Paar beruehrt sich.
    for (let i = 1; i < kugeln.length; i++) {
      expect(Math.hypot(kugeln[i]!.x - kugeln[i - 1]!.x, kugeln[i]!.y - kugeln[i - 1]!.y)).toBeGreaterThan(
        TABLE.ballDiameter,
      )
    }
  })

  it('zeigt den ersten Stoss: Kugel 1 in die Mitteltasche, der Weisse ohne Bande', () => {
    const weiss = s.paths.find((p) => p.role === 'cue')!
    const k1 = kugeln[0]!
    const ziel = s.paths.find((p) => p.ballId === 'o1')!.segments[0]!.to
    expect(ziel.x).toBeCloseTo(TABLE.length / 2, 9)
    expect(weiss.segments[0]!.to).toEqual(ghostBall(k1, ziel))
    for (const g of weiss.segments) {
      expect(g.to.x).toBeGreaterThan(R)
      expect(g.to.x).toBeLessThan(TABLE.length - R)
      expect(g.to.y).toBeGreaterThan(R)
      expect(g.to.y).toBeLessThan(TABLE.width - R)
    }
    expect(s.scoring.countMax).toBe(5)
  })
})

describe('Kleiner Positionsbereich 2', () => {
  const s = layouts.find((x) => x.id === 'builtin-kleiner-positionsbereich-2')!
  const kugeln = s.balls.filter((b) => b.kind === 'object')

  it('legt fuenf Kugeln aneinander auf die Laengsmitte, die erste an der Kopfbande', () => {
    expect(kugeln.map((b) => b.number)).toEqual([1, 2, 3, 4, 5])
    expect(kugeln.map((b) => b.y)).toEqual(Array(5).fill(TABLE.width / 2))
    expect(kugeln[0]!.x).toBe(R)
    for (let i = 1; i < kugeln.length; i++) {
      expect(kugeln[i]!.x - kugeln[i - 1]!.x).toBeCloseTo(TABLE.ballDiameter, 9)
    }
  })

  it('zeigt den ersten Stoss: Kugel 1 die Bande entlang in die Ecke oben links', () => {
    const [erste, zweite] = s.paths.filter((x) => x.role === 'object').map((p) => p.segments[0]!.to)
    // Kugel 1 liegt an der Bande und zielt auf die bandenseitige Backe,
    // Kugel 2 auf die Mitte der Muendung.
    expect(erste).toEqual(pocketAimPoint(POCKET_BY_ID.tl, 0.8))
    expect(zweite).toEqual(pocketAimPoint(POCKET_BY_ID.tl))
    // Die Linie der Kugel 1 kippt zur Bande, weg von Kugel 2.
    expect(erste!.x).toBeLessThan(R)
    const weiss = s.paths.find((p) => p.role === 'cue')!
    expect(weiss.segments[0]!.to).toEqual(ghostBall(kugeln[0]!, erste!))
    expect(s.scoring.countMax).toBe(5)
  })
})

describe('Großer Positionsbereich 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich-1')!
  const kugeln = s.balls.filter((b) => b.kind === 'object')
  const D = TABLE.ballDiameter

  it('legt 1, 3, 5 auf den Fusspunkt und darueber, 2, 4, 6 auf den Kopfpunkt und darunter', () => {
    expect(kugeln.map((b) => [b.number, b.x, b.y])).toEqual([
      [1, 75, 25],
      [2, 25, 25],
      [3, 75, 25 + (25 - R - D / 2) / 2],
      [4, 25, 25 - (25 - R - D / 2) / 2],
      [5, 75, TABLE.width - R - D / 2],
      [6, 25, R + D / 2],
    ])
  })

  it('schickt die ungeraden Kugeln nach oben rechts, die geraden nach unten links', () => {
    for (const p of s.paths.filter((x) => x.role === 'object')) {
      const k = kugeln.find((b) => b.id === p.ballId)!
      const tasche = k.number! % 2 === 1 ? POCKET_BY_ID.tr : POCKET_BY_ID.bl
      expect(p.segments.map((g) => g.to)).toEqual([pocketAimPoint(tasche)])
    }
    const weiss = s.paths.find((p) => p.role === 'cue')!
    expect(weiss.segments[0]!.to).toEqual(ghostBall(kugeln[0]!, pocketAimPoint(POCKET_BY_ID.tr)))
    expect(s.scoring.countMax).toBe(6)
  })
})

describe('Großer Positionsbereich 2', () => {
  const s = layouts.find((x) => x.id === 'builtin-grosser-positionsbereich-2')!
  const kugeln = s.balls.filter((b) => b.kind === 'object')
  const D = TABLE.ballDiameter

  it('legt die sechs Kugeln auf die Laengsmitte, 5 und 6 einen halben Durchmesser vor der Bande', () => {
    expect(kugeln.map((b) => [b.number, b.x])).toEqual([
      [1, 75],
      [2, 25],
      [3, 75 + (25 - R - D / 2) / 2],
      [4, 25 - (25 - R - D / 2) / 2],
      [5, TABLE.length - R - D / 2],
      [6, R + D / 2],
    ])
    expect(kugeln.map((b) => b.y)).toEqual(Array(6).fill(TABLE.width / 2))
  })

  it('schickt die ungeraden Kugeln in eine Ecke rechts, die geraden in eine links', () => {
    const wege = s.paths.filter((x) => x.role === 'object')
    expect(wege.map((p) => p.ballId)).toEqual(['o1', 'o2', 'o4'])
    for (const p of wege) {
      const k = kugeln.find((b) => b.id === p.ballId)!
      const ende = p.segments.at(-1)!.to
      expect(ende.x > TABLE.length / 2).toBe(k.number! % 2 === 1)
      const ecke = Object.values(POCKET_BY_ID).find((t) => t.id[1] !== 'm' && pocketAimPoint(t).x === ende.x && pocketAimPoint(t).y === ende.y)
      expect(ecke, p.id).toBeTruthy()
    }
    const weiss = s.paths.find((p) => p.role === 'cue')!
    expect(weiss.segments[0]!.to).toEqual(ghostBall(kugeln[0]!, pocketAimPoint(POCKET_BY_ID.tr)))
    expect(s.scoring.countMax).toBe(6)
  })
})

describe('Bälle Press Bande 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-press-bande-1')!
  const kugeln = s.balls.filter((b) => b.kind === 'object')
  const DIA = TABLE.length / 8

  it('legt sechs Kugeln fest an die Bande, jede auf der Hoehe eines Diamanten', () => {
    expect(kugeln).toHaveLength(6)
    for (const k of kugeln) {
      // Fest an der naechsten Bande: der Baukasten setzte sie genauso.
      expect(atRailGap(k, 0), k.id).toEqual({ x: k.x, y: k.y })
      // Die Koordinate entlang der Bande ist ein Diamant.
      const entlang = k.x === R ? k.y : k.x
      expect(entlang % DIA, k.id).toBe(0)
    }
    expect(kugeln.map((k) => [k.x, k.y])).toEqual([
      [2 * DIA, TABLE.width - R],
      [DIA, TABLE.width - R],
      [R, TABLE.width - DIA],
      [R, DIA],
      [DIA, R],
      [2 * DIA, R],
    ])
    expect(s.paths).toEqual([])
    expect(s.scoring.countMax).toBe(6)
  })
})

describe('Bälle Press Bande 2', () => {
  const s = layouts.find((x) => x.id === 'builtin-press-bande-2')!
  const kugeln = s.balls.filter((b) => b.kind === 'object')
  const DIA = TABLE.length / 8

  it('legt zehn Kugeln fest an die Bande: lange Banden auf 1, 3, 5, 7, kurze in der Mitte', () => {
    expect(kugeln).toHaveLength(10)
    for (const k of kugeln) expect(atRailGap(k, 0), k.id).toEqual({ x: k.x, y: k.y })
    const lang = kugeln.filter((k) => k.y !== TABLE.width / 2)
    expect(lang.map((k) => k.x / DIA).sort()).toEqual([1, 1, 3, 3, 5, 5, 7, 7])
    const kurz = kugeln.filter((k) => k.y === TABLE.width / 2)
    expect(kurz.map((k) => k.x).sort((a, b) => a - b)).toEqual([R, TABLE.length - R])
  })

  it('stellt den Weissen fest in die Mitte, auf die Hoehe von Diamant 3, ohne Wege', () => {
    const w = s.balls.find((b) => b.kind === 'cue')!
    expect([w.x, w.y]).toEqual([TABLE.length / 2, 3 * DIA])
    expect(s.paths).toEqual([])
    expect(s.scoring.countMax).toBe(10)
  })
})

describe('Endlos-Positionsübung', () => {
  const s = layouts.find((x) => x.id === 'builtin-endlos-positionsuebung')!

  it('legt 7, 9 und 8 auf die beiden Punkte und den Mittelpunkt', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => [b.number, b.x, b.y])).toEqual([
      [7, 25, 25],
      [9, 50, 25],
      [8, 75, 25],
    ])
    expect(s.balls.filter((b) => b.kind === 'cue')).toHaveLength(1)
    expect(s.paths).toEqual([])
    // Dreimal abraeumen: hoechstens neun Punkte je Durchgang.
    expect(s.scoring.countMax).toBe(9)
  })
})

describe('Press-Bande', () => {
  const s = layouts.find((x) => x.id === 'builtin-press-bande')!
  const zuordnung = { 1: 'br', 2: 'bl', 3: 'tl', 4: 'tr' } as const
  const R = TABLE.ballRadius

  it('legt jede Kugel an die Bande, einen Diamanten vor ihrer Ecke', () => {
    for (const [nr, id] of Object.entries(zuordnung)) {
      const k = s.balls.find((b) => b.id === `o${nr}`)!
      // Die Ecke der Spielflaeche, nicht die Taschenmitte dahinter.
      const ecke = { x: id[1] === 'l' ? 0 : TABLE.length, y: id[0] === 'b' ? 0 : TABLE.width }
      const zurBande = Math.min(k.x, TABLE.length - k.x, k.y, TABLE.width - k.y)
      expect(zurBande, `Kugel ${nr} liegt fest`).toBeCloseTo(R, 9)
      // Entlang der Bande ein Diamant von der Ecke.
      const entlang = Math.max(Math.abs(k.x - ecke.x), Math.abs(k.y - ecke.y))
      expect(entlang, `Kugel ${nr}`).toBeCloseTo(TABLE.diamondSpacing, 9)
    }
    expect(s.balls.filter((b) => b.kind === 'object')).toHaveLength(4)
  })

  it('laesst jede Kugel an ihrer Bande entlang in ihre Ecke laufen', () => {
    expect(s.paths).toHaveLength(4)
    for (const [nr, id] of Object.entries(zuordnung)) {
      const k = s.balls.find((b) => b.id === `o${nr}`)!
      const ende = s.paths.find((p) => p.ballId === `o${nr}`)!.segments[0]!.to
      const ziel = pocketAimPoint(POCKET_BY_ID[id])
      // Eine Koordinate bleibt die der Kugel (auf der Bande), die andere
      // ist die des Zielpunkts der Tasche.
      const aufBande = ende.x === k.x ? ende.y : ende.x
      expect(ende.x === k.x || ende.y === k.y, `Kugel ${nr}`).toBe(true)
      expect(aufBande, `Kugel ${nr}`).toBeCloseTo(ende.x === k.x ? ziel.y : ziel.x, 9)
    }
    expect(s.scoring.countMax).toBe(4)
  })
})

describe('Standardbälle', () => {
  const R = TABLE.ballRadius
  const alle = [1, 2, 3, 4, 5].map((n) => layouts.find((x) => x.id === `builtin-standardball-${n}`)!)
  const ball = (s: (typeof alle)[number], id: string) => s.balls.find((b) => b.id === id)!

  it('spielt jeden Stoss vom Weissen ueber den Geisterball in die Tasche', () => {
    for (const s of alle) {
      expect(s.scoring.countMax, s.name).toBe(3)
      const kugelWege = s.paths.filter((p) => p.role === 'object')
      const weissWege = s.paths.filter((p) => p.role === 'cue')
      expect(kugelWege, s.name).toHaveLength(2)
      expect(weissWege, s.name).toHaveLength(2)
      kugelWege.forEach((weg, i) => {
        const k = ball(s, weg.ballId!)
        const ende = weg.segments[0]!.to
        // Die Tasche, in die der Weg fuehrt: die mit dem naechsten Zielpunkt.
        const tasche = Object.values(POCKET_BY_ID).sort(
          (a, b) =>
            Math.hypot(pocketAimPoint(a).x - ende.x, pocketAimPoint(a).y - ende.y) -
            Math.hypot(pocketAimPoint(b).x - ende.x, pocketAimPoint(b).y - ende.y),
        )[0]!
        const g = weissWege[i]!.segments[0]!.to
        const soll = ghostBall(k, pocketAimPoint(tasche))
        expect(Math.hypot(g.x - soll.x, g.y - soll.y), `${s.name} Stoss ${i + 1}`).toBeLessThan(1e-9)
        // Der Weisse findet am Geisterball Platz auf dem Tuch.
        expect(g.x >= R && g.x <= TABLE.length - R && g.y >= R && g.y <= TABLE.width - R).toBe(true)
      })
      expect(feasibilityHints(s), s.name).toEqual([])
    }
  })

  it('legt die beiden Seiten spiegelbildlich', () => {
    // 1 bis 3 und 5: zwei Weisse; 1 bis 3 gespiegelt an der Laengsachse,
    // 5 an der Querachse. 4: zwei Kugeln, gespiegelt an der Laengsachse.
    const laengs = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.abs(a.x - b.x) + Math.abs(a.y + b.y - TABLE.width)
    const quer = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.abs(a.x + b.x - TABLE.length) + Math.abs(a.y - b.y)
    for (const s of alle.slice(0, 3)) expect(laengs(ball(s, 'w1'), ball(s, 'w2')), s.name).toBeLessThan(1e-9)
    expect(quer(ball(alle[4]!, 'w1'), ball(alle[4]!, 'w2'))).toBeLessThan(1e-9)
    expect(quer(ball(alle[4]!, 'o1'), ball(alle[4]!, 'o2'))).toBeLessThan(1e-9)
    expect(laengs(ball(alle[3]!, 'o1'), ball(alle[3]!, 'o2'))).toBeLessThan(1e-9)
  })
})

describe('Standardbälle aus SFA-Teil 1', () => {
  const R = TABLE.ballRadius
  const DIA = TABLE.length / 8
  const alle = [
    'langer-gerader-ball',
    'langer-winkliger-ball',
    'kugel-vor-langer-bande',
    'kugel-vor-mitteltasche',
    'kugel-vor-kurzer-bande',
  ].map((slug) => layouts.find((x) => x.id === `builtin-${slug}`)!)
  const ball = (s: (typeof alle)[number], id: string) => s.balls.find((b) => b.id === id)!
  const ort = (s: (typeof alle)[number], id: string) => [ball(s, id).x, ball(s, id).y]

  it('spielt jeden Stoss ueber den Geisterball in die Tasche, ohne Hinweis', () => {
    for (const s of alle) {
      expect(s.scoring.countMax, s.name).toBe(3)
      const kugelWege = s.paths.filter((p) => p.role === 'object')
      const weissWege = s.paths.filter((p) => p.role === 'cue')
      expect(kugelWege, s.name).toHaveLength(2)
      kugelWege.forEach((weg, i) => {
        const k = ball(s, weg.ballId!)
        const ende = weg.segments[0]!.to
        const tasche = Object.values(POCKET_BY_ID).sort(
          (a, b) =>
            Math.hypot(pocketAimPoint(a).x - ende.x, pocketAimPoint(a).y - ende.y) -
            Math.hypot(pocketAimPoint(b).x - ende.x, pocketAimPoint(b).y - ende.y),
        )[0]!
        const g = weissWege[i]!.segments[0]!.to
        const soll = ghostBall(k, pocketAimPoint(tasche))
        expect(Math.hypot(g.x - soll.x, g.y - soll.y), `${s.name} Stoss ${i + 1}`).toBeLessThan(1e-9)
      })
      expect(feasibilityHints(s), s.name).toEqual([])
    }
  })

  it('legt die Baelle wie im Text beschrieben', () => {
    const [gerade, winklig, langeBande, mitte, kurzeBande] = alle as [
      (typeof alle)[number],
      (typeof alle)[number],
      (typeof alle)[number],
      (typeof alle)[number],
      (typeof alle)[number],
    ]
    // 1: Weisser auf der ersten Diamantenlinie, gerade hinter Kugel und Ecke.
    expect(ort(gerade, 'o1')).toEqual([50, 25])
    for (const [w, t] of [['w1', 'bl'], ['w2', 'tl']] as const) {
      const a = pocketAimPoint(POCKET_BY_ID[t])
      const wb = ball(gerade, w)
      expect(wb.x).toBe(7 * DIA)
      const kreuz = (wb.x - a.x) * (25 - a.y) - (wb.y - a.y) * (50 - a.x)
      expect(Math.abs(kreuz), w).toBeLessThan(1e-9)
    }
    // 2 und 5: Weisser zwei Kugelbreiten vor der langen Bande, hinter 75.
    expect(ort(winklig, 'w1')).toEqual([75 + R, TABLE.width - R - 4 * R])
    expect(ort(kurzeBande, 'w1')).toEqual([75 + R, R + 4 * R])
    expect(ort(winklig, 'o1')).toEqual([25, 25])
    // 3: eine Kugelbreite vor der langen Bande auf dem dritten Diamanten.
    expect(ort(langeBande, 'o1')).toEqual([3 * DIA, TABLE.width - 3 * R])
    expect(ort(langeBande, 'w1')).toEqual([7 * DIA, DIA])
    // 4: einen Diamanten vor der Mitteltasche, Weisser eine Kugelbreite vor der Bande.
    expect(ort(mitte, 'o1')).toEqual([50, TABLE.width - DIA])
    expect(ort(mitte, 'w1')).toEqual([7 * DIA, TABLE.width - 3 * R])
    // 5: eine Kugelbreite vor der kurzen Bande auf ihrem ersten Diamanten.
    expect(ort(kurzeBande, 'o2')).toEqual([3 * R, DIA])
  })

  it('legt beide Seiten spiegelbildlich zur Laengsachse', () => {
    for (const s of alle) {
      const w1 = ball(s, 'w1')
      const w2 = ball(s, 'w2')
      expect(Math.abs(w1.x - w2.x) + Math.abs(w1.y + w2.y - TABLE.width), s.name).toBeLessThan(1e-9)
    }
  })
})

describe('9-Ball-Situation', () => {
  const s = layouts.find((x) => x.id === 'builtin-neun-ball-situation')!
  const R = TABLE.ballRadius
  const DIA = TABLE.length / 8

  it('legt alle neun Kugeln und den Weissen wie gezeichnet', () => {
    const lage = Object.fromEntries(s.balls.map((b) => [b.id, [b.x, b.y]]))
    expect(lage).toEqual({
      w: [5 * DIA, 25],
      o1: [7 * DIA, DIA],
      o2: [TABLE.length - R, 3 * DIA],
      o3: [75, TABLE.width - 3 * R],
      o4: [50, 25],
      o5: [25, 25],
      o6: [3 * DIA, DIA],
      o7: [R, 3 * DIA],
      o8: [R, DIA],
      o9: [TABLE.length - R, DIA],
    })
    expect(s.balls.filter((b) => b.kind === 'object').map((b) => b.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(s.scoring.countMax).toBe(9)
  })
})

describe('8-Ball-Situation', () => {
  const s = layouts.find((x) => x.id === 'builtin-acht-ball-situation')!
  const R = TABLE.ballRadius
  const halb = TABLE.length / 16

  it('legt fuenf volle Kugeln und die Acht wie gezeichnet', () => {
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln.map((b) => b.number).sort((a, b) => a! - b!)).toEqual([1, 2, 3, 4, 5, 8])
    // Die Acht liegt an der Kopfbande fest, auf der Mittellinie.
    const acht = kugeln.find((b) => b.number === 8)!
    expect([acht.x, acht.y]).toEqual([R, TABLE.width / 2])
    // Alle anderen liegen auf dem Raster aus halben Diamanten - bis auf
    // die Kugel an der Fussbande, die dort festliegt.
    for (const b of s.balls.filter((x) => x.number !== 8)) {
      const x = b.x === TABLE.length - R ? halb * 16 : b.x
      expect(Math.abs(x / halb - Math.round(x / halb)), b.id).toBeLessThan(1e-9)
      expect(Math.abs(b.y / halb - Math.round(b.y / halb)), b.id).toBeLessThan(1e-9)
    }
  })

  it('hat keine Wege, weil die Reihenfolge frei ist, und hoechstens 6 Punkte', () => {
    expect(s.paths).toEqual([])
    expect(s.scoring.countMax).toBe(6)
    expect(feasibilityHints(s)).toEqual([])
  })
})

describe('4x4 Kugeln versenken', () => {
  const s = layouts.find((x) => x.id === 'builtin-vier-mal-vier')!
  const w = s.balls.find((b) => b.kind === 'cue')!
  const kugel = (id: string) => s.balls.find((b) => b.id === id)!
  /** Schnittwinkel in Grad, wenn der Weisse vom Mittelpunkt die Kugel in die Tasche spielt. */
  const schnitt = (id: string, tasche: 'tm' | 'tr') => {
    const k = kugel(id)
    const z = pocketAimPoint(POCKET_BY_ID[tasche])
    const g = ghostBall(k, z)
    const a = Math.atan2(g.y - w.y, g.x - w.x) - Math.atan2(z.y - k.y, z.x - k.x)
    return Math.abs((a * 180) / Math.PI)
  }
  /** Abstand der Kugel `id` von der Laufbahn der Kugel `von` in ihre Tasche. */
  const abstandVonBahn = (von: string, id: string, tasche: 'tr') => {
    const a = kugel(von)
    const z = pocketAimPoint(POCKET_BY_ID[tasche])
    const p = kugel(id)
    const l = Math.hypot(z.x - a.x, z.y - a.y)
    return Math.abs((z.x - a.x) * (p.y - a.y) - (z.y - a.y) * (p.x - a.x)) / l
  }

  it('liegt wie gemessen: Weisser auf dem Mittelpunkt, je sieben Kugeln einen Diamanten vor den langen Banden', () => {
    expect([w.x, w.y]).toEqual([50, 25])
    const kugeln = s.balls.filter((b) => b.kind === 'object')
    expect(kugeln).toHaveLength(14)
    // Gemessen: Reihen 12,1 Zoll von der Mittellinie, Kugeln auf den Diamanten 1 bis 7.
    for (const k of kugeln) {
      expect(Math.abs(Math.abs(k.y - 25) - 12.1), k.id).toBeLessThan(0.5)
      expect(k.x % 12.5, k.id).toBe(0)
    }
    // Kugel 1 oben zuerst: auf sie zeigt die Ziellinie des Weissen.
    expect(kugeln[0]!.id).toBe('oo4')
    const oben = kugeln.filter((b) => b.y > 25).sort((a, b) => a.x - b.x)
    expect(oben.map((b) => b.number)).toEqual([4, 3, 2, 1, 2, 3, 4])
    expect(s.scoring.countMax).toBe(16)
    expect(s.paths).toHaveLength(14)
  })

  it('stimmt mit den Hinweisen: 1 gerade, 3 fast gerade, 2 und 4 rund 30 Grad', () => {
    expect(schnitt('oo4', 'tm')).toBeLessThan(0.5)
    expect(Math.abs(schnitt('oo6', 'tr') - 2)).toBeLessThan(0.5)
    expect(Math.abs(schnitt('oo5', 'tr') - 30)).toBeLessThan(3)
    expect(Math.abs(schnitt('oo7', 'tr') - 30)).toBeLessThan(3)
  })

  it('laesst jeder Kugel freie Bahn in die Ecke - die Reihenfolge ist frei', () => {
    // Beruehrt wuerde erst unter einem Kugeldurchmesser Abstand der Mitten.
    expect(abstandVonBahn('oo5', 'oo6', 'tr')).toBeGreaterThan(2 * TABLE.ballRadius)
    expect(abstandVonBahn('oo6', 'oo7', 'tr')).toBeGreaterThan(2 * TABLE.ballRadius)
    expect(abstandVonBahn('oo5', 'oo7', 'tr')).toBeGreaterThan(2 * TABLE.ballRadius)
  })
})

describe('Treffsicherheit fuer Einsteiger II', () => {
  const s = layouts.find((x) => x.id === 'builtin-treffsicherheit-2')!
  const weisse = s.balls.filter((b) => b.kind === 'cue')
  const kugel = s.balls.find((b) => b.kind === 'object')!
  const z = pocketAimPoint(POCKET_BY_ID.bl)
  /** Schnittwinkel in Grad vom Weissen `nr` aus. */
  const schnitt = (nr: number) => {
    const w = weisse[nr - 1]!
    const g = ghostBall(kugel, z)
    const a = Math.atan2(g.y - w.y, g.x - w.x) - Math.atan2(z.y - kugel.y, z.x - kugel.x)
    let grad = Math.abs((a * 180) / Math.PI)
    if (grad > 180) grad = 360 - grad
    return grad
  }

  it('liegt wie gemessen: Kugel und 20 Weisse auf den Diamantkreuzungen, in Buchreihenfolge', () => {
    // Gemessen: Kugel 13,0 / 13,1 Zoll von Kopf- und langer Bande.
    expect(Math.hypot(kugel.x - 13.0, kugel.y - 13.1)).toBeLessThan(1)
    expect(weisse).toHaveLength(20)
    expect(weisse.map((w) => w.mark)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
    // Punkt 2 oben in Spalte 1, Punkt 3 unten in Spalte 2, Punkt 20 oben in Spalte 7.
    expect([weisse[1]!.x, weisse[1]!.y]).toEqual([12.5, 37.5])
    expect([weisse[2]!.x, weisse[2]!.y]).toEqual([25, 12.5])
    expect([weisse[19]!.x, weisse[19]!.y]).toEqual([87.5, 37.5])
    expect(new Set(s.balls.map((b) => `${b.x},${b.y}`)).size).toBe(21)
    expect(s.scoring.countMax).toBe(20)
  })

  it('stimmt mit den Hinweisen: 4 und 8 gerade, untere Reihe und erste Spalte 45 bis 53 Grad', () => {
    expect(schnitt(4)).toBeLessThan(1)
    expect(schnitt(8)).toBeLessThan(1)
    for (const nr of [1, 2, 3, 6, 9, 12, 15, 18]) {
      expect(schnitt(nr), `Punkt ${nr}`).toBeGreaterThan(45)
      expect(schnitt(nr), `Punkt ${nr}`).toBeLessThan(54)
    }
    // Am duennsten die nahen Punkte 1 und 3; sonst ist nichts so stark geschnitten.
    expect(Math.round(schnitt(1))).toBe(53)
    expect(Math.round(schnitt(3))).toBe(53)
    for (let nr = 1; nr <= 20; nr++) expect(schnitt(nr), `Punkt ${nr}`).toBeLessThan(54)
  })
})

describe('6-Kugeln-Positionsuebung 1', () => {
  const s = layouts.find((x) => x.id === 'builtin-sechs-kugeln-position-1')!
  const kugeln = s.balls.filter((b) => b.kind === 'object')
  // Gemessen in der Zeichnung (4,29 px je Zoll laengs, 4,21 quer).
  const gemessen: [number, number][] = [
    [13.1, 36.9], [13.1, 12.6], [49.9, 37.0], [50.0, 12.6], [87.1, 37.3], [87.1, 12.6],
  ]

  it('liegt hoechstens einen Zoll neben der Messung, ohne Wege', () => {
    expect(kugeln).toHaveLength(6)
    kugeln.forEach((k, i) => {
      const [x, y] = gemessen[i]!
      expect(Math.hypot(k.x - x, k.y - y), k.id).toBeLessThan(1)
      // Ohne Nummer zeichnete die App die Kugel weiss wie den Spielball.
      expect(k.number, k.id).toBe(i + 1)
    })
    const w = s.balls.find((b) => b.kind === 'cue')!
    expect(Math.hypot(w.x - 84.3, w.y - 29.4)).toBeLessThan(1)
    expect(s.paths).toEqual([])
    expect(s.scoring.countMax).toBe(6)
  })
})

describe('Endlos-Position im kleinen Bereich', () => {
  const s = layouts.find((x) => x.id === 'builtin-endlos-kleiner-bereich')!
  const kugel = (nr: number) => s.balls.find((b) => b.number === nr)!
  // Gemessen in der Zeichnung (4,30 px je Zoll laengs, 4,21 quer).
  const gemessen: [number, number, number][] = [
    [7, 97.3, 13.2],
    [8, 86.9, 13.2],
    [9, 86.9, 2.8],
  ]

  it('liegt hoechstens einen Zoll neben der Messung, alle drei mit Weg in die Ecke unten rechts', () => {
    for (const [nr, x, y] of gemessen) {
      expect(Math.hypot(kugel(nr).x - x, kugel(nr).y - y), `Kugel ${nr}`).toBeLessThan(1)
    }
    const w = s.balls.find((b) => b.kind === 'cue')!
    expect(Math.hypot(w.x - 91.5, w.y - 22.9)).toBeLessThan(1)
    const ecke = pocketAimPoint(POCKET_BY_ID.br)
    expect(s.paths.map((p) => p.ballId)).toEqual(['o7', 'o8', 'o9'])
    for (const p of s.paths) {
      const ziel = p.segments.at(-1)!.to
      expect(Math.hypot(ziel.x - ecke.x, ziel.y - ecke.y), p.id).toBeLessThan(0.01)
    }
    expect(s.scoring.countMax).toBe(9)
  })

  it('bleibt im kleinen Bereich: alle Kugeln weniger als 14 Zoll voneinander', () => {
    const k = [7, 8, 9].map(kugel)
    for (const a of k) for (const b of k) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(14)
  })
})

describe('Stosspunkt-Symbole der Safe-Uebungen nach BU Exam VI', () => {
  const s = (slug: string) => layouts.find((x) => x.id === `builtin-${slug}`)!
  // Gemessen an den Symbolen im PDF, Nr. 1 bis 20: Treffpunkt (x, y) und Ort.
  const erwartet: [string, number, number, number, number][] = [
    ['safe-stoppen-und-verstecken', 0, 0, 75, 18.75],
    ['safe-drei-banden-zwei-wege', 0, 0, 50, 43.75],
    ['safe-anrollen-und-anschmiegen', 0, 0.42, 50, 25],
    ['safe-gleicher-abstand-sperrkugeln', 0, 0.43, 37.5, 18.75],
    ['safe-gleicher-abstand-banden', 0, 0.43, 50, 37.5],
    ['safe-gleicher-abstand-neun-dazwischen', 0, 0.44, 50, 25],
    ['safe-gleicher-abstand-selbst-versteckt', 0, 0.42, 50, 25],
    ['safe-kurze-bruecke-halbvoll', 0, 0.43, 75, 31.25],
    ['safe-kurze-bruecke-voll', 0, 0.41, 75, 31.25],
    ['safe-kurze-bruecke-eingeklemmt', 0, 0.44, 81.9, 25],
    ['safe-auseinander-lange-bande', 0.2, 0.39, 50, 18.75],
    ['safe-in-die-sperrkugeln', -0.22, 0.39, 50, 25],
    ['safe-duenn-verstecken', 0, 0.41, 37.5, 25],
    ['safe-lang-natuerlicher-winkel', 0, 0.4, 62.5, 37.5],
    ['safe-lang-innerer-effet', -0.47, 0.3, 50, 12.5],
    ['safe-kick-und-stehen-bleiben', 0, 0.46, 50, 25],
    ['safe-ruecklaeufer-verstecken', 0, -0.49, 25, 37.5],
    ['safe-stopp-zwei-banden', 0, 0, 50, 12.5],
    ['safe-erst-bande-dann-duenn', 0, 0.34, 87.5, 25],
    ['safe-bande-kugel-bande', 0, 0.35, 25, 12.5],
  ]

  it('tragen Treffpunkt und Ort des Symbols aus dem PDF', () => {
    for (const [slug, sx, sy, x, y] of erwartet) {
      const u = s(slug)
      expect(u.attributes.spin, slug).toEqual({ x: sx, y: sy })
      expect(u.spinMark, slug).toEqual({ x, y })
    }
  })

  it('legen das Symbol ganz auf den Tisch und auf keine Kugel, keinen Weg und kein Feld', () => {
    const h = SPIN_MARK_SIZE / 2
    const imSymbol = (m: Point, p: Point) => Math.abs(p.x - m.x) < h && Math.abs(p.y - m.y) < h
    for (const [slug] of erwartet) {
      const u = s(slug)
      const m = u.spinMark!
      expect(m.x - h, slug).toBeGreaterThanOrEqual(0)
      expect(m.x + h, slug).toBeLessThanOrEqual(TABLE.length)
      expect(m.y - h, slug).toBeGreaterThanOrEqual(0)
      expect(m.y + h, slug).toBeLessThanOrEqual(TABLE.width)
      for (const b of u.balls) {
        const dx = Math.max(Math.abs(b.x - m.x) - h, 0)
        const dy = Math.max(Math.abs(b.y - m.y) - h, 0)
        expect(Math.hypot(dx, dy), `${slug} ${b.id}`).toBeGreaterThan(TABLE.ballRadius)
      }
      for (const p of u.paths) {
        let a: Point = p.from ?? u.balls.find((b) => b.id === p.ballId)!
        for (const seg of p.segments) {
          for (let i = 0; i <= 100; i++) {
            const t = i / 100
            const q = { x: a.x + (seg.to.x - a.x) * t, y: a.y + (seg.to.y - a.y) * t }
            expect(imSymbol(m, q), `${slug} ${p.id}`).toBe(false)
          }
          a = seg.to
        }
      }
      for (const f of u.fields ?? []) {
        const frei = f.x >= m.x + h || f.x + f.w <= m.x - h || f.y >= m.y + h || f.y + f.h <= m.y - h
        expect(frei, `${slug} ${f.id}`).toBe(true)
      }
    }
  })

  it('zeichnen bei den uebrigen Uebungen kein Symbol', () => {
    const mit = new Set([
      ...erwartet.map(([slug]) => `builtin-${slug}`),
      ...layouts.filter((x) => x.id.startsWith('builtin-referenzlinie-')).map((x) => x.id),
    ])
    expect(seedShots().filter((x) => x.spinMark && !mit.has(x.id))).toEqual([])
  })
})

describe('Referenzlinien nach Ralph Eckert', () => {
  const s = (slug: string) => layouts.find((x) => x.id === `builtin-${slug}`)!
  const R = TABLE.ballRadius
  const weissDanach = (slug: string) => s(slug).paths.find((p) => p.id === 'weiss-danach')!.segments
  const slugs = [
    'referenzlinie-1-kurze-bande',
    'referenzlinie-1-lange-bande',
    'referenzlinie-2-kopfpunkt-fusspunkt',
    'referenzlinie-3-45-grad',
  ]

  it('legen bei Linie 1 den Weissen mit der Aussenkante an den Kopfpunkt und spielen ihn gerade', () => {
    const kurz = s('referenzlinie-1-kurze-bande')
    const w1 = kurz.balls[0]!
    expect(w1.x + R).toBeCloseTo(TABLE.headSpot.x, 9)
    expect(kurz.paths[0]!.segments.every((g) => g.to.y === TABLE.headSpot.y)).toBe(true)
    const lang = s('referenzlinie-1-lange-bande')
    const w2 = lang.balls[0]!
    expect(w2.y + R).toBeCloseTo(TABLE.headSpot.y, 9)
    // Gerade auf Diamant 2 der unteren Bande und zurueck auf Diamant 2 oben.
    expect(lang.paths[0]!.segments.every((g) => g.to.x === TABLE.length / 4)).toBe(true)
  })

  it('legen bei Linie 2 Weiss und 1 auf Kopf- und Fusspunkt und schicken den Weissen ueber zwei Banden auf die Kopflinie', () => {
    const u = s('referenzlinie-2-kopfpunkt-fusspunkt')
    expect(u.balls.map((b) => [b.x, b.y])).toEqual([
      [TABLE.headSpot.x, TABLE.headSpot.y],
      [TABLE.footSpot.x, TABLE.footSpot.y],
    ])
    const tr = pocketAimPoint(POCKET_BY_ID.tr)
    expect(cutAngle(u.balls[0]!, u.balls[1]!, tr)).toBeCloseTo(46.88, 2)
    const weg = weissDanach('referenzlinie-2-kopfpunkt-fusspunkt')
    expect(weg.filter((g) => g.rail).map((g) => g.to)).toEqual([
      { x: TABLE.length - R, y: 8.29 },
      { x: 86.47, y: R },
    ])
    expect(weg.at(-1)!.to.x).toBe(TABLE.length / 4)
    // Vom Treffpunkt erst auf der Tangente (45 Grad nach unten), dann 30 Grad.
    const geist = ghostBall(u.balls[1]!, tr)
    const k = weg[0]!.curve!
    expect((Math.atan2(k.y - geist.y, k.x - geist.x) * 180) / Math.PI).toBeCloseTo(-45, 0)
    const a = weg[0]!.to
    const b = weg[1]!.to
    expect((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toBeCloseTo(-30, 0)
  })

  it('spielen bei Linie 3 genau 45 Grad und lassen den Weissen auf halber Tischlaenge um einen Diamanten vor der Tangente', () => {
    const u = s('referenzlinie-3-45-grad')
    const tm = pocketAimPoint(POCKET_BY_ID.tm)
    expect(cutAngle(u.balls[0]!, u.balls[1]!, tm)).toBeCloseTo(45, 9)
    const geist = ghostBall(u.balls[1]!, tm)
    const tangente = u.paths.find((p) => p.id === 'tangente')!
    expect(tangente.segments[0]!.to.y).toBeCloseTo(geist.y, 9)
    const weg = weissDanach('referenzlinie-3-45-grad')
    const a = weg[0]!.to
    const ende = weg.at(-1)!.to
    const steigung = (ende.y - a.y) / (ende.x - a.x)
    expect((Math.atan(steigung) * 180) / Math.PI).toBeCloseTo(15.97, 0)
    // 50 Zoll hinter dem Treffpunkt, ohne Bande gedacht.
    const abweichung = a.y + steigung * (geist.x + 50 - a.x) - geist.y
    const DIA = TABLE.length / 8
    expect(abweichung).toBeGreaterThan(0.75 * DIA)
    expect(abweichung).toBeLessThan(1.25 * DIA)
  })

  it('legen das Stosspunkt-Symbol auf keine Kugel, keinen Weg und kein Feld', () => {
    const h = SPIN_MARK_SIZE / 2
    for (const slug of slugs) {
      const u = s(slug)
      const m = u.spinMark!
      for (const b of u.balls) {
        const dx = Math.max(Math.abs(b.x - m.x) - h, 0)
        const dy = Math.max(Math.abs(b.y - m.y) - h, 0)
        expect(Math.hypot(dx, dy), `${slug} ${b.id}`).toBeGreaterThan(R)
      }
      for (const p of u.paths) {
        let a: Point = p.from ?? u.balls.find((b) => b.id === p.ballId)!
        for (const seg of p.segments) {
          for (let i = 0; i <= 100; i++) {
            const q = { x: a.x + ((seg.to.x - a.x) * i) / 100, y: a.y + ((seg.to.y - a.y) * i) / 100 }
            expect(Math.abs(q.x - m.x) < h && Math.abs(q.y - m.y) < h, `${slug} ${p.id}`).toBe(false)
          }
          a = seg.to
        }
      }
      for (const f of u.fields ?? []) {
        const frei = f.x >= m.x + h || f.x + f.w <= m.x - h || f.y >= m.y + h || f.y + f.h <= m.y - h
        expect(frei, `${slug} ${f.id}`).toBe(true)
      }
    }
  })
})
