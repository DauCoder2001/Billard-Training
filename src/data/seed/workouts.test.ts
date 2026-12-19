import { describe, expect, it } from 'vitest'
import { BUILTIN_WORKOUTS, builtinWorkout, isBuiltinWorkout, sfaOf } from './workouts'
import { countMax } from '@/domain/scoring'
import { SFA_EXERCISES, exerciseMaxPoints, levelMaxPoints } from '@/domain/sfa'
import { seedShots } from './drills'

describe('Die mitgelieferten Workouts', () => {
  it('stehen in der Reihenfolge der Seite: erst die vier SFA-Teile, dann die weiteren und die Technik-Level', () => {
    expect(BUILTIN_WORKOUTS.map((w) => [w.name, w.group])).toEqual([
      ['SFA-Teil 0', 'sfa'],
      ['SFA-Teil 1', 'sfa'],
      ['SFA-Teil 2', 'sfa'],
      ['SFA-Teil 3', 'sfa'],
      ['Referenz-Linien', null],
      ['Banden-Systeme', null],
      ['Safe-Sicherheitsspiel', null],
      ['Technik-Level 0', 'technik'],
      ['Technik-Level 1', 'technik'],
      ['Technik-Level 2', 'technik'],
      ['Technik-Level 3', 'technik'],
    ])
  })

  it('fuehren in Technik-Level 1 die Vier Amigos, die acht Drills der Standard-Position, 4x4 und die Uebungen 7.0 bis 9.0', () => {
    const w = builtinWorkout('builtin-workout-technik-level-1')!
    expect(w.entries.map((e) => [e.shotId, e.attempts])).toEqual([
      ['builtin-stoppball', 3],
      ['builtin-austauschball', 3],
      ['builtin-zugball', 3],
      ['builtin-nachlaeufer', 3],
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`builtin-standard-position-${n}`, 1]),
      ['builtin-vier-mal-vier', 3],
      ['builtin-sechs-kugeln-position-1', 3],
      ['builtin-treffsicherheit-2', 1],
      ['builtin-endlos-kleiner-bereich', 3],
    ])
  })

  it('fuehren in Technik-Level 2 die Uebungen 1.0 bis 7.0', () => {
    const w = builtinWorkout('builtin-workout-technik-level-2')!
    expect(w.entries.map((e) => [e.shotId, e.attempts])).toEqual([
      ['builtin-geradlinigkeit-fokussierung-1', 5],
      ['builtin-winkel-fokussierung-1', 5],
      ['builtin-alternative-neun-ball-situation', 5],
      ['builtin-endlos-press-bande', 5],
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`builtin-standardposition-fortgeschritten-${n}`, 1]),
      ['builtin-spielball-richtung-1', 5],
      ['builtin-spielball-richtung-2', 5],
    ])
  })

  it('fuehren in Technik-Level 0 die Uebungen 1.0 bis 7.0', () => {
    const w = builtinWorkout('builtin-workout-technik-level-0')!
    expect(w.entries.map((e) => [e.shotId, e.attempts])).toEqual([
      ['builtin-winkel-staffel', 3],
      ['builtin-taschen-ansage', 3],
      ['builtin-positionsuebung-luecken', 3],
      ['builtin-nach-rueck-laeufer-a', 3],
      ['builtin-nach-rueck-laeufer-b', 3],
      ['builtin-positionsuebung-winkel-a', 3],
      ['builtin-positionsuebung-winkel-b', 3],
      ['builtin-halbkreis-mitteltasche-a', 3],
      ['builtin-halbkreis-mitteltasche-b', 3],
      ['builtin-zwei-minuten-challenge', 3],
    ])
  })

  it('fuehren in Referenz-Linien die Uebungen 1.0, 1.1, 2.0 und 3.0', () => {
    const w = builtinWorkout('builtin-workout-referenz-linien')!
    expect(w.entries.map((e) => [e.shotId, e.attempts])).toEqual([
      ['builtin-referenzlinie-1-kurze-bande', 3],
      ['builtin-referenzlinie-1-lange-bande', 3],
      ['builtin-referenzlinie-2-kopfpunkt-fusspunkt', 3],
      ['builtin-referenzlinie-3-45-grad', 3],
    ])
  })

  it('fuehren in Safe-Sicherheitsspiel die Uebungen 1.0 bis 23.0', () => {
    const w = builtinWorkout('builtin-workout-safe-sicherheitsspiel')!
    expect(w.entries.map((e) => [e.shotId, e.attempts])).toEqual([
      ['builtin-safe-hinter-die-9', 3],
      ['builtin-safe-ueber-drei-banden', 3],
      ['builtin-safe-endlos-bande-gegen-bande', 3],
      ['builtin-safe-stoppen-und-verstecken', 3],
      ['builtin-safe-drei-banden-zwei-wege', 3],
      ['builtin-safe-anrollen-und-anschmiegen', 3],
      ['builtin-safe-gleicher-abstand-sperrkugeln', 3],
      ['builtin-safe-gleicher-abstand-banden', 3],
      ['builtin-safe-gleicher-abstand-neun-dazwischen', 3],
      ['builtin-safe-gleicher-abstand-selbst-versteckt', 3],
      ['builtin-safe-kurze-bruecke-halbvoll', 3],
      ['builtin-safe-kurze-bruecke-voll', 3],
      ['builtin-safe-kurze-bruecke-eingeklemmt', 3],
      ['builtin-safe-auseinander-lange-bande', 3],
      ['builtin-safe-in-die-sperrkugeln', 3],
      ['builtin-safe-duenn-verstecken', 3],
      ['builtin-safe-lang-natuerlicher-winkel', 3],
      ['builtin-safe-lang-innerer-effet', 3],
      ['builtin-safe-kick-und-stehen-bleiben', 3],
      ['builtin-safe-ruecklaeufer-verstecken', 3],
      ['builtin-safe-stopp-zwei-banden', 3],
      ['builtin-safe-erst-bande-dann-duenn', 3],
      ['builtin-safe-bande-kugel-bande', 3],
    ])
  })

  it('fuehren in Banden-Systeme Spot on the Wall und das Mal-System', () => {
    const w = builtinWorkout('builtin-workout-banden-systeme')!
    expect(w.entries.map((e) => [e.shotId, e.attempts])).toEqual([
      ['builtin-spot-on-the-wall-1', 5],
      ['builtin-spot-on-the-wall-2', 5],
      ['builtin-spot-on-the-wall-3', 5],
      ['builtin-mal-system-kurze-bande-ecke', 5],
      ['builtin-mal-system-kurze-bande-mitteltasche', 5],
    ])
  })

  it('fuehren in Technik-Level 3 die Uebungen 1.0 bis 3.0', () => {
    const w = builtinWorkout('builtin-workout-technik-level-3')!
    expect(w.entries.map((e) => [e.shotId, e.attempts])).toEqual([
      ['builtin-zugball-dosierung', 5],
      ['builtin-ueber-die-bande', 5],
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`builtin-standardposition-fortgeschritten-${n}`, 1]),
    ])
  })

  it('haben eindeutige Kennungen, die sich von eigenen Workouts unterscheiden', () => {
    const ids = BUILTIN_WORKOUTS.map((w) => w.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id.startsWith('builtin-workout-')).toBe(true)
      expect(builtinWorkout(id)?.id).toBe(id)
      expect(isBuiltinWorkout(id)).toBe(true)
    }
    expect(isBuiltinWorkout('builtin-karambolage')).toBe(false)
  })

  it('fuehren nur Uebungen auf, die es in der Sammlung gibt, mit 1 bis 100 Versuchen', () => {
    const sammlung = new Set(seedShots().map((s) => s.id))
    for (const w of BUILTIN_WORKOUTS) {
      for (const e of w.entries) {
        expect(sammlung.has(e.shotId), `${w.name}: ${e.shotId}`).toBe(true)
        expect(Number.isInteger(e.attempts) && e.attempts >= 1 && e.attempts <= 100).toBe(true)
      }
    }
  })
})

describe('Die SFA-Teile', () => {
  const sammlung = new Map(seedShots().map((s) => [s.id, s]))
  const teile = BUILTIN_WORKOUTS.filter((w) => w.group === 'sfa')

  it('tragen Level 0 bis 3 in ihrer Reihenfolge', () => {
    expect(teile.map((w) => w.sfa?.level)).toEqual([0, 1, 2, 3])
  })

  it('haben hoechstens zehn Uebungen mit eindeutiger Nummer 1 bis 10 und sinnvollem Zielwert', () => {
    for (const w of teile) {
      const ex = w.sfa?.exercises ?? []
      expect(ex.length).toBeLessThanOrEqual(SFA_EXERCISES)
      expect(new Set(ex.map((e) => e.nr)).size).toBe(ex.length)
      for (const e of ex) {
        expect(Number.isInteger(e.nr) && e.nr >= 1 && e.nr <= SFA_EXERCISES).toBe(true)
        // Meist ein oder zwei Teile; die Standardbaelle haben fuenf.
        expect(e.parts.length >= 1 && e.parts.length <= 5, `${w.name} ${e.nr}`).toBe(true)
        for (const p of e.parts) {
          const shot = sammlung.get(p.shotId)
          expect(shot, `${w.name} ${e.nr}: ${p.shotId}`).toBeDefined()
          // Ohne gezaehlte Treffer gaebe es nichts, woran der Zielwert misst.
          expect(shot?.scoring.mode, `${w.name} ${e.nr}`).toBe('count')
        }
        // Der Zielwert muss erreichbar sein, sonst gaebe es nie 100 Prozent.
        // Er misst am Schnitt ueber alle Durchgaenge der Uebung, bei
        // mehreren Teilen also am gewichteten Mittel ihrer Hoechstwerte.
        const durchgaenge = e.parts.reduce((a, p) => a + p.attempts, 0)
        const moeglich =
          e.parts.reduce(
            (a, p) => a + p.attempts * countMax(sammlung.get(p.shotId)!.scoring),
            0,
          ) / durchgaenge
        expect(e.target > 0 && e.target <= moeglich, `${w.name} ${e.nr}`).toBe(true)
      }
    }
  })

  it('ergeben in Teil 1 die Maximalwerte der PAT-Tabelle', () => {
    // "Moegliche Punkt-Ausbeute in PAT 1": je Uebung und zusammen 1.549.
    const teil1 = sfaOf('builtin-workout-sfa-1')!
    const maxOf = (id: string) => {
      const s = sammlung.get(id)
      return s ? countMax(s.scoring) : undefined
    }
    expect(teil1.exercises.map((e) => exerciseMaxPoints(e, maxOf))).toEqual([
      120, 120, 109, 120, 150, 180, 200, 200, 150, 200,
    ])
    expect(levelMaxPoints(teil1, maxOf)).toBe(1549)
  })

  it('ergeben in Teil 2 die Maximalwerte der PAT-Tabelle', () => {
    // "Moegliche Punkt-Ausbeute" von PAT 2: je Uebung und zusammen 1.568.
    const teil2 = sfaOf('builtin-workout-sfa-2')!
    const maxOf = (id: string) => {
      const s = sammlung.get(id)
      return s ? countMax(s.scoring) : undefined
    }
    expect(teil2.exercises.map((e) => exerciseMaxPoints(e, maxOf))).toEqual([
      100, 200, 120, 120, 167, 182, 165, 214, 150, 150,
    ])
    expect(levelMaxPoints(teil2, maxOf)).toBe(1568)
  })

  it('fuehren in Teil 2 als Uebung 01 die Stoss-Geschwindigkeit mit Zielwert 4,0', () => {
    // Wie in Teil 1, nur muessen fuer 100 % alle vier Kugeln liegen bleiben.
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[0]
    expect(e).toMatchObject({ nr: 1, name: 'Stoß-Geschwindigkeit 1–4', target: 4 })
    expect(e.parts).toEqual([{ shotId: 'builtin-tempo-eins-bis-vier', attempts: 3 }])
  })

  it('fuehren in Teil 2 als Uebung 02 die Geradlinigkeit mit Speed 3, Zielwert 1,5', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[1]
    expect(e).toMatchObject({ nr: 2, name: 'Stoß-Geradlinigkeit Speed 3', target: 1.5 })
    expect(e.parts).toEqual([{ shotId: 'builtin-stoss-geradlinigkeit-speed-3', attempts: 4 }])
  })

  it('fuehren in Teil 2 als Uebung 03 den Nachlauf in die Tasche, Zielwert 10', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[2]
    expect(e).toMatchObject({ nr: 3, name: 'Nachlauf-Wirkung', target: 10 })
    expect(e.parts).toEqual([{ shotId: 'builtin-nachlauf-tasche', attempts: 3 }])
  })

  it('fuehren in Teil 2 als Uebung 04 den Ruecklauf in die Zone, Zielwert 10', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[3]
    expect(e).toMatchObject({ nr: 4, name: 'Rücklauf-Wirkung', target: 10 })
    expect(e.parts).toEqual([{ shotId: 'builtin-ruecklauf-zone', attempts: 3 }])
  })

  it('fuehren in Teil 2 als Uebung 05 den Kleinen Positionsbereich 3 und 4, Zielwert 6', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[4]
    expect(e).toMatchObject({ nr: 5, name: 'Kleiner Positionsbereich', target: 6 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-kleiner-positionsbereich-3', attempts: 3 },
      { shotId: 'builtin-kleiner-positionsbereich-4', attempts: 3 },
    ])
  })

  it('fuehren in Teil 2 als Uebung 06 den Grossen Positionsbereich 3 und 4, Zielwert 5,5', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[5]
    expect(e).toMatchObject({ nr: 6, name: 'Großer Positionsbereich', target: 5.5 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-grosser-positionsbereich-3', attempts: 3 },
      { shotId: 'builtin-grosser-positionsbereich-4', attempts: 3 },
    ])
  })

  it('fuehren in Teil 2 als Uebung 07 die Baelle Press Bande 4 und 3, Zielwert 3,33', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[6]
    expect(e).toMatchObject({ nr: 7, name: 'Bälle Press Bande' })
    expect(100 / e.target).toBeCloseTo(30, 9)
    expect(e.parts).toEqual([
      { shotId: 'builtin-press-bande-4', attempts: 3 },
      { shotId: 'builtin-press-bande-3', attempts: 3 },
    ])
  })

  it('fuehren in Teil 2 als Uebung 08 die Endlos-Uebung, Zielwert 7', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[7]
    expect(e).toMatchObject({ nr: 8, name: 'Endlos-Übung', target: 7 })
    expect(e.parts).toEqual([{ shotId: 'builtin-endlos-uebung', attempts: 3 }])
  })

  it('fuehren in Teil 2 als Uebung 09 die fuenf Standardpositionsbaelle, Zielwert 2', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[8]
    expect(e).toMatchObject({ nr: 9, name: 'Standardpositionsbälle', target: 2 })
    expect(e.parts).toEqual([1, 2, 3, 4, 5].map((n) => ({ shotId: `builtin-standardpositionsball-${n}`, attempts: 1 })))
  })

  it('fuehren in Teil 2 als Uebung 10 die 9-Ball-Situation 2, Zielwert 6', () => {
    const e = sfaOf('builtin-workout-sfa-2')!.exercises[9]
    expect(e).toMatchObject({ nr: 10, name: '9-Ball-Situation', target: 6 })
    expect(e.parts).toEqual([{ shotId: 'builtin-neun-ball-situation-2', attempts: 3 }])
    expect(sfaOf('builtin-workout-sfa-2')!.exercises).toHaveLength(10)
  })

  it('fuehren in Teil 3 als Uebung 1 die Stoss-Geradlinigkeit Speed 4, Zielwert 1,5', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[0]
    expect(e).toMatchObject({ nr: 1, name: 'Stoß-Geradlinigkeit Speed 4', target: 1.5 })
    expect(e.parts).toEqual([{ shotId: 'builtin-stoss-geradlinigkeit-speed-4', attempts: 4 }])
    // Faktor 66,67: 3,0 je Durchgang sind 200 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(200)
  })

  it('fuehren in Teil 3 als Uebung 2 den Ruecklaeufer, Zielwert 10', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[1]
    expect(e).toMatchObject({ nr: 2, name: 'Rückläufer', target: 10 })
    expect(e.parts).toEqual([{ shotId: 'builtin-ruecklaeufer', attempts: 3 }])
    // Faktor 10: 12 Punkte je Durchgang sind 120 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(120)
  })

  it('fuehren in Teil 3 als Uebung 3 den kleinen Positionsbereich 5 und 6, Zielwert 10', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[2]
    expect(e).toMatchObject({ nr: 3, name: 'Kleiner Positionsbereich', target: 10 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-kleiner-positionsbereich-5', attempts: 3 },
      { shotId: 'builtin-kleiner-positionsbereich-6', attempts: 3 },
    ])
    // Faktor 10: 15 Punkte je Durchgang sind 150 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(150)
  })

  it('fuehren in Teil 3 als Uebung 4 den grossen Positionsbereich 5 und 6, Zielwert 10', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[3]
    expect(e).toMatchObject({ nr: 4, name: 'Großer Positionsbereich', target: 10 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-grosser-positionsbereich-5', attempts: 3 },
      { shotId: 'builtin-grosser-positionsbereich-6', attempts: 3 },
    ])
    // Faktor 10: 15 Punkte je Durchgang sind 150 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(150)
  })

  it('fuehren in Teil 3 als Uebung 5 die Winkel-Reihe 1 und das Winkel-Kreuz, Zielwert 3', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[4]
    expect(e).toMatchObject({ nr: 5, name: 'Winkel-Bälle', target: 3 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-winkel-reihe-1', attempts: 3 },
      { shotId: 'builtin-winkel-kreuz', attempts: 3 },
    ])
    // Im Buch 5,5 im Schnitt (7 und 4) mal 33,33: 183 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(183)
  })

  it('fuehren in Teil 3 als Uebung 6 die langen Baelle 1 und 2, Zielwert 4', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[5]
    expect(e).toMatchObject({ nr: 6, name: 'Lange Bälle', target: 4 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-lange-baelle-1', attempts: 3 },
      { shotId: 'builtin-lange-baelle-2', attempts: 3 },
    ])
    // Im Buch 10 im Schnitt (15 und 5) mal 25: 250 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(250)
  })

  it('fuehren in Teil 3 als Uebung 7 die 9-Ball-Situationen 3 und 4, Zielwert 7', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[6]
    expect(e).toMatchObject({ nr: 7, name: 'Spielsituationen', target: 7 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-neun-ball-situation-3', attempts: 3 },
      { shotId: 'builtin-neun-ball-situation-4', attempts: 3 },
    ])
    // Im Buch 9 mal 14,29: 129 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(129)
  })

  it('fuehren in Teil 3 als Uebung 8 die Bandenbaelle, Zielwert 4', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[7]
    expect(e).toMatchObject({ nr: 8, name: 'Bandenbälle', target: 4 })
    expect(e.parts).toEqual([{ shotId: 'builtin-bandenbaelle', attempts: 3 }])
    // Im Buch 8 mal 25: 200 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(200)
  })

  it('fuehren in Teil 3 als Uebung 9 die fuenf Standardpositionsbaelle, Zielwert 3', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[8]
    expect(e).toMatchObject({ nr: 9, name: 'Standardpositionsbälle', target: 3 })
    expect(e.parts).toEqual(
      [1, 2, 3, 4, 5].map((n) => ({ shotId: `builtin-standardpositionsball-${n}`, attempts: 1 })),
    )
    // Im Buch 3,0 mal 33,33: 100 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(100)
  })

  it('fuehren in Teil 3 als Uebung 10 die Baelle Press Bande 5 und 6, Zielwert 10', () => {
    const e = sfaOf('builtin-workout-sfa-3')!.exercises[9]
    expect(e).toMatchObject({ nr: 10, name: 'Press-Bande', target: 10 })
    expect(e.parts).toEqual([
      { shotId: 'builtin-press-bande-5', attempts: 3 },
      { shotId: 'builtin-press-bande-6', attempts: 3 },
    ])
    // Im Buch 15 mal 10: 150 %.
    expect(exerciseMaxPoints(e, (id) => countMax(sammlung.get(id)!.scoring))).toBe(150)
  })

  it('nennen in den Hinweisen keinen Zielwert, der dem des Teils widerspricht', () => {
    // Die Hinweise gehoeren zur Uebung, der Zielwert zum SFA-Teil. Steht
    // dieselbe Uebung in zwei Teilen, darf der Text keinen festen Wert nennen.
    // Bei mehreren Teilen gilt der Zielwert fuer den Schnitt aller Teile, ein
    // einzelner Teil darf dort einen eigenen Wert nennen.
    for (const w of teile) {
      for (const e of w.sfa?.exercises ?? []) {
        if (e.parts.length > 1) continue
        for (const p of e.parts) {
          const text = sammlung.get(p.shotId)?.coachNotes ?? ''
          for (const m of text.matchAll(/([\d,]+) von \d+ Punkten je Durchgang sind 100/g)) {
            const wert = Number(m[1].replace(',', '.'))
            expect(Math.abs(wert - e.target), `${w.name} ${e.nr}: ${m[0]}`).toBeLessThan(0.01)
          }
        }
      }
    }
  })

  it('nennen keinen festen Zielwert bei Uebungen, die in mehreren Teilen stehen', () => {
    // Die Standardpositionsbaelle stehen in Teil 2 (Zielwert 2) und Teil 3
    // (Zielwert 3). Bis 0.104.0 nannten ihre Hinweise "2 von 3 Punkten sind
    // 100 %"; der Test darueber sah das nicht, weil er nur Uebungen aus einem
    // einzigen Teil und nur "je Durchgang" prueft.
    const teileJeUebung = new Map<string, Set<string>>()
    for (const w of teile) {
      for (const e of w.sfa?.exercises ?? []) {
        for (const p of e.parts) {
          teileJeUebung.set(p.shotId, (teileJeUebung.get(p.shotId) ?? new Set()).add(w.id))
        }
      }
    }
    const mehrfach = [...teileJeUebung].filter(([, ids]) => ids.size > 1).map(([id]) => id)
    expect(mehrfach).toContain('builtin-standardpositionsball-1')
    for (const id of mehrfach) {
      const text = sammlung.get(id)?.coachNotes ?? ''
      expect(text, id).not.toMatch(/[\d,]+ von \d+ Punkten[^.]*sind 100/)
    }
  })

  it('nehmen jede Uebung der Sammlung hoechstens einmal je Teil', () => {
    // Die Wertung findet die Einheiten einer Teiluebung ueber die Kennung der
    // Uebung. Staende dieselbe zweimal in einem Teil, zaehlte jede ihrer
    // Einheiten fuer beide Stellen.
    for (const w of teile) {
      const ids = (w.sfa?.exercises ?? []).flatMap((e) => e.parts.map((p) => p.shotId))
      expect(new Set(ids).size, w.name).toBe(ids.length)
    }
  })

  it('spielen ihre Teiluebungen in der Reihenfolge der Nummern durch', () => {
    for (const w of teile) {
      expect(w.entries).toEqual((w.sfa?.exercises ?? []).flatMap((e) => e.parts))
      expect(sfaOf(w.id)).toBe(w.sfa)
    }
    expect(sfaOf('builtin-workout-referenz-linien')).toBeUndefined()
  })
})
