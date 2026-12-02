/**
 * Fortschreibung der Faehigkeits-Ratings.
 *
 * Befund 80: Das Modul hatte keine eigene Pruefung, obwohl sein Ergebnis
 * dauerhaft ins Spielerprofil geschrieben wird - in derselben Transaktion
 * wie die beendete Einheit (repositories/sessions.ts). Geprueft wird hier
 * das, was sich leicht verdreht: die beiden ungleichen Schrittweiten, der
 * Deckel bei einem sehr guten Ergebnis und die Schwierigkeit als Faktor.
 */

import { describe, expect, it } from 'vitest'
import {
  applySessionToRatings,
  overallRating,
  rankedSkills,
  ratingTarget,
  updateRating,
  weakestSkills,
} from './skills'
import { createShot } from './shot'
import { SKILL_TAGS } from './types'

describe('ratingTarget', () => {
  it('laesst nur bei Schwierigkeit 10 den vollen Score zu', () => {
    // Faktor 0,5 + 0,05 x Schwierigkeit.
    expect(ratingTarget(100, 10)).toBe(100)
    expect(ratingTarget(100, 5)).toBe(75)
    expect(ratingTarget(100, 1)).toBeCloseTo(55, 10)
  })

  it('begrenzt die Schwierigkeit auf 1 bis 10', () => {
    expect(ratingTarget(100, 0)).toBe(ratingTarget(100, 1))
    expect(ratingTarget(100, -3)).toBe(ratingTarget(100, 1))
    expect(ratingTarget(100, 99)).toBe(ratingTarget(100, 10))
  })

  it('bleibt im Bereich 0 bis 100', () => {
    expect(ratingTarget(0, 10)).toBe(0)
    expect(ratingTarget(-20, 10)).toBe(0)
    expect(ratingTarget(200, 10)).toBe(100)
  })
})

describe('updateRating', () => {
  it('nimmt ohne Vorwert den Zielwert', () => {
    expect(updateRating(undefined, 80, 10)).toBe(80)
    expect(updateRating(undefined, 80, 5)).toBe(60)
  })

  it('korrigiert nach oben mit 0,35 des Abstands', () => {
    // Ziel 100, Vorwert 50: 50 + 0,35 x 50 = 67,5.
    expect(updateRating(50, 100, 10)).toBe(67.5)
  })

  it('korrigiert nach unten nur mit 0,2 des Abstands', () => {
    // Ziel 20, Vorwert 70: 70 + 0,2 x (-50) = 60. Nach oben waere derselbe
    // Abstand 17,5 Punkte wert, nach unten nur 10.
    expect(updateRating(70, 20, 10)).toBe(60)
  })

  it('senkt ein Rating nie bei einem Ergebnis ab 90 Prozent', () => {
    // Leichter Stoss, Schwierigkeit 1: das Ziel liegt bei 49,5 und damit
    // weit unter dem Vorwert. Ein fehlerfreier Stoss soll trotzdem nicht
    // bestrafen.
    expect(updateRating(80, 90, 1)).toBe(80)
    expect(updateRating(80, 100, 1)).toBe(80)
    // Knapp darunter greift die Absenkung wieder.
    expect(updateRating(80, 89, 1)).toBeLessThan(80)
  })

  it('rundet auf eine Stelle', () => {
    // Ziel 77 x 0,85 = 65,45; davon 0,35 des Abstands zu 50 sind 55,4075.
    expect(updateRating(50, 77, 7)).toBe(55.4)
  })
})

describe('applySessionToRatings', () => {
  it('fasst nur die Faehigkeiten des Stosses an', () => {
    const shot = createShot()
    shot.attributes.skills = ['draw']
    shot.attributes.difficulty = 10
    const next = applySessionToRatings({ cut: 40 }, shot, 80)
    expect(next.draw).toBe(80)
    // Die vorhandene Faehigkeit bleibt, wie sie war.
    expect(next.cut).toBe(40)
  })

  it('aendert nichts an einem Stoss ohne Faehigkeiten', () => {
    const shot = createShot()
    shot.attributes.skills = []
    expect(applySessionToRatings({ cut: 40 }, shot, 100)).toEqual({ cut: 40 })
  })

  it('laesst die uebergebenen Ratings unberuehrt', () => {
    const shot = createShot()
    shot.attributes.skills = ['cut']
    const vorher = { cut: 40 }
    applySessionToRatings(vorher, shot, 100)
    expect(vorher).toEqual({ cut: 40 })
  })
})

describe('overallRating', () => {
  it('ist 0 bei einem leeren Profil - nicht NaN', () => {
    expect(overallRating({})).toBe(0)
  })

  it('mittelt nur die geuebten Faehigkeiten', () => {
    expect(overallRating({ cut: 60, draw: 30 })).toBe(45)
  })
})

describe('rankedSkills und weakestSkills', () => {
  it('fuehrt jede Faehigkeit und stellt die ungeuebten auf 0', () => {
    const liste = rankedSkills({ cut: 60 })
    expect(liste).toHaveLength(SKILL_TAGS.length)
    const geuebt = liste.filter((e) => e.practiced)
    expect(geuebt).toEqual([{ skill: 'cut', rating: 60, practiced: true }])
  })

  it('nennt die schwaechsten zuerst', () => {
    const ratings = Object.fromEntries(SKILL_TAGS.map((s, i) => [s, 50 + i]))
    expect(weakestSkills(ratings, 2)).toEqual([SKILL_TAGS[0], SKILL_TAGS[1]])
  })
})
