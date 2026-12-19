/** Zielfelder, Bandenabstand und Nummern der Weissen im Diagramm. */

import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { BallLayer, FieldLayer, SpinMarkLayer } from './Layers'

describe('Stosspunkt-Symbol', () => {
  it('zeichnet nichts, wenn der Stoss keinen Ort dafuer hat', () => {
    const { container } = render(
      <svg>
        <SpinMarkLayer spin={{ x: 0.5, y: 0.5 }} />
      </svg>,
    )
    expect(container.querySelector('[data-ebene="stosspunkt"]')).toBeNull()
  })

  it('setzt den Punkt nach dem Effet: links oben ist im Bild links und hoeher', () => {
    const { container } = render(
      <svg>
        <SpinMarkLayer at={{ x: 50, y: 12.5 }} spin={{ x: -0.5, y: 0.5 }} />
      </svg>,
    )
    const ebene = container.querySelector('[data-ebene="stosspunkt"]')!
    const rahmen = ebene.querySelector('rect')!
    expect(rahmen.getAttribute('width')).toBe('5')
    const punkt = [...ebene.querySelectorAll('circle')].at(-1)!
    // Mitte im SVG: x 50, y 50 - 12,5 = 37,5; Radius des Weissen 2.
    expect(Number(punkt.getAttribute('cx'))).toBeCloseTo(49)
    expect(Number(punkt.getAttribute('cy'))).toBeCloseTo(36.5)
  })
})

describe('Zielfelder', () => {
  it('zeichnet jedes Feld als Rechteck mit seiner Beschriftung', () => {
    const { container } = render(
      <svg>
        <FieldLayer
          fields={[
            { id: 'a', x: 50, y: 37.5, w: 25, h: 12.5, label: 'Speed 0,5' },
            { id: 'b', x: 0, y: 0, w: 25, h: 12.5, label: '' },
          ]}
        />
      </svg>,
    )
    const rechtecke = container.querySelectorAll('[data-ebene="zielfelder"] rect')
    expect(rechtecke).toHaveLength(2)
    expect([...container.querySelectorAll('text')].map((t) => t.textContent)).toEqual(['Speed 0,5'])
  })

  it('zeichnet ein Feld mit duennem Rahmen halb so breit und enger gestrichelt', () => {
    const { container } = render(
      <svg>
        <FieldLayer
          fields={[
            { id: 'a', x: 50, y: 37.5, w: 25, h: 12.5, label: '' },
            { id: 'b', x: 0, y: 0, w: 25, h: 12.5, label: '', thinFrame: true },
          ]}
        />
      </svg>,
    )
    const [ueblich, duenn] = [...container.querySelectorAll('[data-ebene="zielfelder"] rect')]
    expect(ueblich!.getAttribute('stroke-width')).toBe('0.3')
    expect(duenn!.getAttribute('stroke-width')).toBe('0.15')
    expect(duenn!.getAttribute('stroke-dasharray')).toBe('0.8 0.5')
  })

  it('zeichnet nichts ohne Felder', () => {
    const { container } = render(
      <svg>
        <FieldLayer fields={undefined} />
      </svg>,
    )
    expect(container.querySelector('[data-ebene="zielfelder"]')).toBeNull()
  })
})

describe('Baelle', () => {
  it('zeigt die Nummer eines Weissen und so viele gestrichelte Baelle wie der Bandenabstand', () => {
    const { container } = render(
      <svg>
        <BallLayer balls={[{ id: 'w', kind: 'cue', x: 12.5, y: 5.625, mark: 4, railGap: 2 }]} />
      </svg>,
    )
    expect(container.querySelector('text')?.textContent).toBe('4')
    const abstand = container.querySelectorAll('[data-ebene="bandenabstand"] circle')
    expect(abstand).toHaveLength(2)
    // Zur unteren Bande hin: in SVG-Koordinaten nach unten (y waechst).
    const ys = [...abstand].map((c) => Number(c.getAttribute('cy')))
    expect(ys[1]).toBeGreaterThan(ys[0])
  })
})
