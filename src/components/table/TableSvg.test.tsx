import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { TABLE } from '@/domain/geometry'
import { TableSvg } from './TableSvg'

/** Punkte eines `points`-Attributs als Zahlenpaare (SVG-Koordinaten). */
function punkte(polygon: SVGPolygonElement): [number, number][] {
  return (polygon.getAttribute('points') ?? '')
    .trim()
    .split(/\s+/)
    .map((p) => {
      const [x, y] = p.split(',').map(Number)
      return [x, y] as [number, number]
    })
}

/** Die sechs Bandenstuecke, die Lochkreise der Mitteltaschen und die Rauten der Ecktaschen. */
function tisch() {
  const { container } = render(
    <svg>
      <TableSvg />
    </svg>,
  )
  const banden = [...container.querySelectorAll('polygon')].map(punkte)
  const kreise = [...container.querySelectorAll('circle')]
    .filter((c) => c.getAttribute('r') === '2.6')
    .map((c) => ({ x: Number(c.getAttribute('cx')), y: Number(c.getAttribute('cy')) }))
  const rauten = [...container.querySelectorAll('rect[transform^="rotate(45"]')].map((r) => ({
    x: Number(r.getAttribute('x')) + Number(r.getAttribute('width')) / 2,
    y: Number(r.getAttribute('y')) + Number(r.getAttribute('height')) / 2,
    halb: Number(r.getAttribute('width')) / 2,
    rund: Number(r.getAttribute('rx')),
  }))
  return { banden, kreise, rauten }
}

describe('TableSvg: die Bande', () => {
  it('liegt neben der Spielflaeche, damit ein Ball an der Bande nicht unter ihr verschwindet', () => {
    const { banden } = tisch()
    expect(banden).toHaveLength(6)
    const eps = 1e-9
    for (const bande of banden) {
      for (const [x, y] of bande) {
        const innen = x > eps && x < TABLE.length - eps && y > eps && y < TABLE.width - eps
        expect(innen, `Bandenpunkt ${x},${y} liegt auf der Spielflaeche`).toBe(false)
      }
    }
  })

  it('ist so breit wie das Profil K-55 (26,2 mm)', () => {
    const { banden } = tisch()
    // Die obere linke Bande: Nase auf y = 0, Ruecken davor.
    const oben = banden.find((b) => b.every(([, y]) => y <= 1e-9))
    expect(oben).toBeDefined()
    const breite = Math.max(...oben!.map(([, y]) => -y))
    expect(breite).toBeCloseTo(TABLE.cushion, 9)
    expect(TABLE.cushion * 25.4).toBeCloseTo(26.2, 0)
  })

  it('ragt nicht in die Loecher der Mitteltaschen', () => {
    const { banden, kreise } = tisch()
    expect(kreise).toHaveLength(2)
    for (const k of kreise) {
      for (const [x, y] of banden.flat()) {
        expect(Math.hypot(x - k.x, y - k.y)).toBeGreaterThanOrEqual(2.6)
      }
    }
  })

  it('ragt nicht in die Ecktaschen', () => {
    const { banden, rauten } = tisch()
    expect(rauten).toHaveLength(4)
    for (const r of rauten) {
      for (const [x, y] of banden.flat()) {
        // In das Achsensystem der gedrehten Raute, dann der Abstand zu
        // einem Quadrat mit gerundeten Ecken (positiv = ausserhalb).
        const dx = x - r.x
        const dy = y - r.y
        const u = Math.abs((dx + dy) / Math.SQRT2) - (r.halb - r.rund)
        const v = Math.abs((dy - dx) / Math.SQRT2) - (r.halb - r.rund)
        const abstand =
          Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r.rund
        expect(abstand, `Bandenpunkt ${x},${y} in der Ecktasche`).toBeGreaterThanOrEqual(0)
      }
    }
  })
})
