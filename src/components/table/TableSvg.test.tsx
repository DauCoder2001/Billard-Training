import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { TABLE } from '@/domain/geometry'
import { TableSvg } from './TableSvg'

/** Punkte eines `points`-Attributs als Zahlenpaare. */
function punkte(polygon: SVGPolygonElement): [number, number][] {
  return (polygon.getAttribute('points') ?? '')
    .trim()
    .split(/\s+/)
    .map((p) => {
      const [x, y] = p.split(',').map(Number)
      return [x, y] as [number, number]
    })
}

/** Kuerzester Abstand eines Punktes zu einer Strecke. */
function abstandZurStrecke(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax
  const dy = by - ay
  const laenge = dx * dx + dy * dy
  const t = laenge === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / laenge))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

const EPS = 1e-9

describe('Der gezeichnete Tisch', () => {
  it('legt keine Bande auf die Spielflaeche', () => {
    // Die Spielflaeche ist zwischen den Bandennasen gemessen (WPA). Die Nase
    // ist damit die Kante der Flaeche, und das Gummi gehoert dahinter in den
    // Bandenspiegel.
    //
    // Bis 0.24.0 wurde die Bande nach innen gezeichnet und deckte den
    // aeussersten 1,35 Zoll breiten Streifen des Tuchs zu. Ein Ball an der
    // Bande - seine Mitte liegt 1,125 Zoll vor der Kante - verschwand
    // dadurch zu 1,35 von 2,25 Zoll und sah aus, als laege er in der Bande.
    const { container } = render(<TableSvg />)
    const polygone = [...container.querySelectorAll('polygon')]
    expect(polygone.length).toBe(6)

    const drinnen: string[] = []
    for (const p of polygone) {
      for (const [x, y] of punkte(p)) {
        const innen =
          x > EPS && x < TABLE.length - EPS && y > EPS && y < TABLE.width - EPS
        if (innen) drinnen.push(`(${x}, ${y})`)
      }
    }
    expect(drinnen).toEqual([])
  })

  it('laesst einen Ball an der Bande frei', () => {
    // Die Probe auf dieselbe Sache, diesmal am Ball: Ein Ball an der Bande
    // reicht mit seinem Rand genau bis zur Kante der Spielflaeche. Keine
    // gezeichnete Bandenkante darf seiner Mitte naeher kommen als ein
    // Radius - sonst liegt sie auf ihm.
    const { container } = render(<TableSvg />)
    const kanten = [...container.querySelectorAll('polygon')].flatMap((p) => {
      const ecken = punkte(p)
      return ecken.map((a, i) => [a, ecken[(i + 1) % ecken.length]] as const)
    })

    // Vier Baelle, je einer an einer Bande, in SVG-Koordinaten.
    const r = TABLE.ballRadius
    const baelle: [number, number][] = [
      [12.5, r],
      [87.5, TABLE.width - r],
      [r, 25],
      [TABLE.length - r, 25],
    ]

    const zuNah: string[] = []
    for (const [bx, by] of baelle) {
      for (const [a, b] of kanten) {
        const ab = abstandZurStrecke(bx, by, a[0], a[1], b[0], b[1])
        if (ab < r - 1e-6) zuNah.push(`(${bx}, ${by}) -> ${ab.toFixed(3)}`)
      }
    }
    expect(zuNah).toEqual([])
  })

  it('haelt die Taschen hinter der Muendungslinie', () => {
    // Eine Tasche darf das Tuch nur dort anschneiden, wo sie offen ist: an
    // der Ecke zwischen ihren beiden Backen. Die Mitteltasche schneidet gar
    // nichts an - ihre Muendung liegt auf der Bandenlinie.
    //
    // Bis 0.24.1 lag das Loch der Mitteltasche 1,6 Zoll im Tuch und die
    // Ecktasche eine halbe Zoll ueber ihrer Muendung. Verdeckt hat das die
    // Bande, solange sie nach innen gezeichnet wurde.
    const { container } = render(<TableSvg />)

    const mitte = [...container.querySelectorAll('circle')].filter(
      (c) => Number(c.getAttribute('r')) === TABLE.sideMouth / 2,
    )
    expect(mitte.length).toBe(2)
    for (const c of mitte) {
      const cy = Number(c.getAttribute('cy'))
      const r = Number(c.getAttribute('r'))
      const oben = cy < TABLE.width / 2
      // Die dem Tuch zugewandte Kante des Kreises liegt genau auf der
      // Bandenlinie - sie beruehrt sie, mehr nicht.
      expect(oben ? cy + r : cy - r).toBeCloseTo(oben ? 0 : TABLE.width, 9)
    }

    // Die Ecktasche ist ein um 45 Grad gedrehtes Quadrat. Es reicht nach
    // aussen bis unter die Bande, seine dem Tuch zugewandte Kante liegt
    // aber genau auf der Muendungslinie zwischen den beiden Backen - und
    // die hat von der Tischecke den Abstand cornerMouth / 2.
    const ecken = [...container.querySelectorAll('rect')].filter(
      (r) => r.getAttribute('rx') === '1.2',
    )
    expect(ecken.length).toBe(4)
    for (const e of ecken) {
      const seite = Number(e.getAttribute('width'))
      const mx = Number(e.getAttribute('x')) + seite / 2
      const my = Number(e.getAttribute('y')) + seite / 2
      const ex = mx < TABLE.length / 2 ? 0 : TABLE.length
      const ey = my < TABLE.width / 2 ? 0 : TABLE.width
      expect(seite / 2 - Math.hypot(mx - ex, my - ey)).toBeCloseTo(TABLE.cornerMouth / 2, 9)
    }
  })

  it('setzt die Diamanten in den Bandenspiegel, nicht auf das Tuch', () => {
    // Die Norm verlangt 70 bis 90 mm von der Bandeninnenkante, das sind
    // 2,76 bis 3,54 Zoll. Gezeichnet werden 3 Zoll (76 mm).
    const { container } = render(<TableSvg markings={{ diamonds: true }} />)
    const diamanten = [...container.querySelectorAll('circle')].filter(
      (c) => c.getAttribute('r') === '0.55',
    )
    expect(diamanten.length).toBe(18)

    const abstaende = new Set<number>()
    for (const c of diamanten) {
      const x = Number(c.getAttribute('cx'))
      const y = Number(c.getAttribute('cy'))
      const ab = Math.min(-x, x - TABLE.length, -y, y - TABLE.width)
      abstaende.add(Math.round(Math.max(-x, x - TABLE.length, -y, y - TABLE.width) * 1000) / 1000)
      expect(ab).toBeLessThan(0)
    }
    expect([...abstaende]).toEqual([3])
  })
})
