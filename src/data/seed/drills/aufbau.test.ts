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
import { TABLE } from '@/domain/geometry'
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
        expect(f.label.trim().length).toBeGreaterThan(0)
      }
      for (const p of s.paths) {
        expect(s.balls.some((b) => b.id === p.ballId), `${s.id} ${p.id}`).toBe(true)
        for (const { to } of p.segments) {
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
