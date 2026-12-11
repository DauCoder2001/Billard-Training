import { describe, expect, it } from 'vitest'
import { createShot } from '@/domain/shot'
import { DRILL_FAMILIES, groupFamilies } from './familien'
import { RETIRED_IDS, seedShotById } from './index'

describe('Die Familien der Uebungsliste', () => {
  it('nennen nur Uebungen der Sammlung, jede nur einmal und jede Familie in einer Stufe', () => {
    const alle = DRILL_FAMILIES.flatMap((f) => f.members.map((m) => m.id))
    expect(new Set(alle).size).toBe(alle.length)
    for (const f of DRILL_FAMILIES) {
      expect(f.members.length).toBeGreaterThan(1)
      const stufen = f.members.map((m) => {
        expect(RETIRED_IDS[m.id]).toBeUndefined()
        const shot = seedShotById(m.id)
        expect(shot, m.id).toBeDefined()
        return shot!.level
      })
      expect(new Set(stufen).size).toBe(1)
    }
  })

  it('setzt eine Familie dorthin, wo ihr erstes Mitglied steht, und zeigt nur die vorhandenen', () => {
    const s = (id: string) => createShot({ id, name: id })
    const liste = [s('builtin-schnitt-30'), s('x'), s('builtin-schnitt-10-rechts'), s('builtin-stop-nah')]
    const karten = groupFamilies(liste)
    expect(karten.map((k) => (k.kind === 'shot' ? k.shot.id : k.family.id))).toEqual([
      'schnittball',
      'x',
      // Ein einzelnes Mitglied ist eine gewoehnliche Karte.
      'builtin-stop-nah',
    ])
    const familie = karten[0]!
    expect(familie.kind === 'family' && familie.members.map((m) => m.label)).toEqual(['10°', '30°'])
  })
})
