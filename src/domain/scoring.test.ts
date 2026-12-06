import { describe, expect, it } from 'vitest'
import {
  DEFAULT_COUNT_MAX,
  DEFAULT_RUN_TARGET,
  averageHits,
  countMax,
  countPoints,
  needsHitCount,
  totalHits,
  MAX_POINTS,
  attemptPoints,
  buildAttempt,
  effectiveMode,
  inAvoidZone,
  isScorable,
  longestRun,
  needsCueBallEnd,
  needsRunLength,
  needsSeparated,
  needsTouch,
  orderedThresholds,
  pocketCounts,
  pocketIsAim,
  pocketRate,
  positionPoints,
  proficiencyFor,
  runPoints,
  runTarget,
  scratchRate,
  sessionScore,
  totalRunBalls,
} from './scoring'
import { createShot } from './shot'
import { DEFAULT_THRESHOLDS } from './types'
import type { Attempt, Shot, ShotScoring } from './types'

/** Ein Stoss aus nur dem Weissen - der gerade Stoss ohne Ball zum Einlochen. */
function nurWeisser(partial: Partial<Shot> = {}): Shot {
  const basis = createShot()
  return { ...basis, balls: basis.balls.filter((b) => b.kind === 'cue'), ...partial }
}

const zone = { x: 50, y: 25, r: 5 }

function scoring(partial: Partial<ShotScoring> = {}): ShotScoring {
  return {
    mode: 'pocket+position',
    targetZone: zone,
    thresholds: { ...DEFAULT_THRESHOLDS },
    ...partial,
  }
}

function attempt(index: number, points: number): Attempt {
  return { index, pocketed: points > 0, scratch: false, cueBallEnd: null, points }
}

describe('Positionspunkte', () => {
  it('gibt die volle Punktzahl innerhalb des Rings', () => {
    expect(positionPoints({ x: 52, y: 26 }, zone)).toBe(5)
  })

  it('faellt mit dem Abstand ab', () => {
    expect(positionPoints({ x: 57, y: 25 }, zone)).toBe(4)
    expect(positionPoints({ x: 59, y: 25 }, zone)).toBe(3)
    expect(positionPoints({ x: 64, y: 25 }, zone)).toBe(2)
    expect(positionPoints({ x: 69, y: 25 }, zone)).toBe(1)
    expect(positionPoints({ x: 90, y: 25 }, zone)).toBe(0)
  })

  it('gibt ohne Zone oder ohne erfasste Position nichts', () => {
    expect(positionPoints(null, zone)).toBe(0)
    expect(positionPoints({ x: 50, y: 25 }, null)).toBe(0)
    expect(positionPoints({ x: 50, y: 25 }, { ...zone, r: 0 })).toBe(0)
  })
})

describe('Bewertbarkeit', () => {
  it('nimmt einen Stoss mit Objektball an - auch ohne Zielzone', () => {
    const s = createShot()
    expect(isScorable({ ...s, scoring: { ...s.scoring, targetZone: null } })).toBe(true)
  })

  it('nimmt einen Stoss ohne Objektball an, solange eine Zielzone da ist', () => {
    expect(isScorable(nurWeisser())).toBe(true)
  })

  it('lehnt einen Stoss ohne Objektball und ohne Zielzone ab', () => {
    // Ohne beides gaebe es fuer jeden Versuch dieselbe Punktzahl, gleich was
    // am Tisch passiert - und die stuende hinterher im Profil des Spielers.
    const s = nurWeisser()
    expect(isScorable({ ...s, scoring: { ...s.scoring, targetZone: null } })).toBe(false)
  })
})

describe('Uebung ohne Objektball', () => {
  it('zaehlt einen erfassten Versuch nicht als Treffer', () => {
    // Der Trainer meldet pocketed: false, wenn nichts einzulochen war. Die
    // Punkte kommen trotzdem aus der Lage - nur die Trefferquote bleibt bei
    // null, statt jeden erfassten Versuch als Treffer zu zaehlen.
    const s = nurWeisser()
    const mitte = s.scoring.targetZone!
    const versuch = buildAttempt(s, 0, {
      pocketed: false,
      scratch: false,
      cueBallEnd: { x: mitte.x, y: mitte.y },
    })
    expect(versuch.points).toBe(MAX_POINTS)
    expect(pocketRate([versuch])).toBe(0)
  })

  // Der gerade Stoss, bei dem nur der Weisse laeuft und zurueckkommen soll:
  // Es gibt nichts einzulochen, also darf die Wertung nicht daran haengen.
  const ohneBall = false

  it('wertet allein die Lage des Weissen', () => {
    const s = scoring({ mode: 'position' })
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: { x: 50, y: 25 } }, ohneBall)).toBe(10)
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: { x: 57, y: 25 } }, ohneBall)).toBe(8)
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: { x: 90, y: 25 } }, ohneBall)).toBe(0)
  })

  it('zaehlt den Kratzer weiterhin als Fehlversuch', () => {
    const s = scoring({ mode: 'position' })
    expect(attemptPoints(s, { pocketed: false, scratch: true, cueBallEnd: { x: 50, y: 25 } }, ohneBall)).toBe(0)
  })

  it('wertet auch die anderen Arten ueber die Lage', () => {
    // Wer die Art nicht umstellt, soll trotzdem Punkte bekommen koennen:
    // einzulochen gibt es so oder so nichts.
    for (const mode of ['pocket+position', 'position'] as const) {
      expect(effectiveMode(scoring({ mode }), ohneBall)).toBe('position')
      expect(
        attemptPoints(scoring({ mode }), { pocketed: false, scratch: false, cueBallEnd: { x: 50, y: 25 } }, ohneBall),
      ).toBe(10)
    }
  })

  it('bleibt ohne Zielzone beim Einlochen - dort ist nichts zu messen', () => {
    const s = scoring({ mode: 'position', targetZone: null })
    expect(effectiveMode(s, ohneBall)).toBe('pocket')
  })

  // Bis 0.19.3 stand hier das Gegenteil: mit Objektball verlangte der Modus
  // `position` den gefallenen Ball. Beim "Safe hinter den Ball" gab das
  // volle Punkte fuer genau das, was dessen Hinweis verbietet.
  it('wertet mit Objektball die Safe, nicht das Einlochen', () => {
    const s = scoring({ mode: 'position' })
    const mitte = { x: 50, y: 25 }
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: mitte, touched: true })).toBe(10)
    expect(attemptPoints(s, { pocketed: true, scratch: false, cueBallEnd: mitte, touched: true })).toBe(0)
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: mitte, touched: false })).toBe(0)
  })

  it('laesst alten Versuchen ohne erfasste Beruehrung ihre Punkte', () => {
    // `touched` gibt es erst ab 0.19.4. Fehlt es, gilt der Objektball als
    // beruehrt - sonst verloere jede frueher gespielte Safe nachtraeglich
    // ihre Punkte.
    const s = scoring({ mode: 'position' })
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: { x: 50, y: 25 } })).toBe(10)
  })
})

describe('Versuchsbewertung', () => {
  it('wertet einen Kratzer immer mit null', () => {
    expect(attemptPoints(scoring(), { pocketed: true, scratch: true, cueBallEnd: { x: 50, y: 25 } })).toBe(0)
  })

  it('gibt beim reinen Einlochen alles oder nichts', () => {
    const s = scoring({ mode: 'pocket' })
    expect(attemptPoints(s, { pocketed: true, scratch: false, cueBallEnd: null })).toBe(MAX_POINTS)
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: null })).toBe(0)
  })

  it('teilt bei Einlochen und Position je zur Haelfte', () => {
    const s = scoring()
    expect(attemptPoints(s, { pocketed: true, scratch: false, cueBallEnd: { x: 50, y: 25 } })).toBe(10)
    expect(attemptPoints(s, { pocketed: true, scratch: false, cueBallEnd: { x: 90, y: 25 } })).toBe(5)
    expect(attemptPoints(s, { pocketed: false, scratch: false, cueBallEnd: { x: 50, y: 25 } })).toBe(0)
  })

  it('verdoppelt die Positionspunkte, wenn nur die Position zaehlt', () => {
    const s = scoring({ mode: 'position' })
    const liegt = { pocketed: false, scratch: false, touched: true }
    expect(attemptPoints(s, { ...liegt, cueBallEnd: { x: 50, y: 25 } })).toBe(10)
    expect(attemptPoints(s, { ...liegt, cueBallEnd: { x: 57, y: 25 } })).toBe(8)
  })

  it('zaehlt den Kratzer auch bei der Safe als Fehlversuch', () => {
    const s = scoring({ mode: 'position' })
    expect(attemptPoints(s, { pocketed: false, scratch: true, cueBallEnd: { x: 50, y: 25 }, touched: true })).toBe(0)
  })

  it('faellt ohne Zielzone auf reines Einlochen zurueck', () => {
    const s = scoring({ mode: 'pocket+position', targetZone: null })
    expect(effectiveMode(s)).toBe('pocket')
    expect(attemptPoints(s, { pocketed: true, scratch: false, cueBallEnd: null })).toBe(MAX_POINTS)
  })
})

describe('Sessionergebnis', () => {
  it('rechnet in Prozent der moeglichen Punkte', () => {
    expect(sessionScore([attempt(0, 10), attempt(1, 0)], 2)).toBe(50)
    expect(sessionScore([attempt(0, 5)], 2)).toBe(25)
  })

  it('rechnet gegen die geplante Anzahl, auch bei Abbruch', () => {
    expect(sessionScore([attempt(0, 10)], 10)).toBe(10)
  })

  it('liefert bei null Versuchen null', () => {
    expect(sessionScore([], 0)).toBe(0)
  })

  it('stuft Ergebnisse an den Schwellen ein', () => {
    expect(proficiencyFor(0)).toBe('beginning')
    expect(proficiencyFor(39.9)).toBe('beginning')
    expect(proficiencyFor(40)).toBe('developing')
    expect(proficiencyFor(60)).toBe('proficient')
    expect(proficiencyFor(80)).toBe('advanced')
    expect(proficiencyFor(90)).toBe('exemplary')
  })

  it('beachtet eigene Schwellen des Stosses', () => {
    const strict = { developing: 60, proficient: 75, advanced: 90, exemplary: 98 }
    expect(proficiencyFor(80, strict)).toBe('proficient')
  })
})

describe('Schwellen in ihrer Reihenfolge', () => {
  it('laesst geordnete Schwellen unveraendert', () => {
    expect(orderedThresholds(DEFAULT_THRESHOLDS)).toEqual(DEFAULT_THRESHOLDS)
  })

  it('nimmt verdrehten Schwellen den Unsinn', () => {
    // Von Hand verdreht: ohne Ordnen fragt proficiencyFor von oben nach unten
    // ab, findet "ab 50" als erstes und nennt ein halbes Ergebnis
    // "Meisterlich".
    const verdreht = { developing: 90, proficient: 80, advanced: 70, exemplary: 50 }
    expect(proficiencyFor(50, verdreht)).toBe('exemplary')

    const geordnet = orderedThresholds(verdreht)
    expect(proficiencyFor(50, geordnet)).toBe('beginning')
    expect(proficiencyFor(95, geordnet)).toBe('exemplary')
  })

  it('schiebt die oberen Schwellen mit, wenn eine untere steigt', () => {
    expect(orderedThresholds({ ...DEFAULT_THRESHOLDS, developing: 95 })).toEqual({
      developing: 95,
      proficient: 95,
      advanced: 95,
      exemplary: 95,
    })
  })

  it('laesst eine obere Schwelle an der darunter stehen', () => {
    const t = orderedThresholds({ ...DEFAULT_THRESHOLDS, exemplary: 50 })
    expect(t.exemplary).toBe(DEFAULT_THRESHOLDS.advanced)
    expect(t.developing).toBe(DEFAULT_THRESHOLDS.developing)
  })
})

describe('Quoten', () => {
  const results: Attempt[] = [
    { index: 0, pocketed: true, scratch: false, cueBallEnd: null, points: 10 },
    { index: 1, pocketed: false, scratch: false, cueBallEnd: null, points: 0 },
    { index: 2, pocketed: true, scratch: true, cueBallEnd: null, points: 0 },
    { index: 3, pocketed: true, scratch: false, cueBallEnd: null, points: 10 },
  ]

  it('zaehlt einen Kratzer nicht als Treffer', () => {
    expect(pocketRate(results)).toBe(50)
  })

  it('meldet die Kratzerquote', () => {
    expect(scratchRate(results)).toBe(25)
  })

  it('liefert ohne Versuche null', () => {
    expect(pocketRate([])).toBe(0)
    expect(scratchRate([])).toBe(0)
  })
})

describe('Die Sperrzone', () => {
  const sperre = { x: 20, y: 20, r: 6 }
  const drin = { x: 22, y: 21 }
  const knappDavor = { x: 20 + 6.2, y: 20 }

  it('erkennt, wer darin liegenbleibt - und wer knapp daneben', () => {
    expect(inAvoidZone(drin, sperre)).toBe(true)
    expect(inAvoidZone({ x: 20 + 6, y: 20 }, sperre)).toBe(true)
    expect(inAvoidZone(knappDavor, sperre)).toBe(false)
    // Ohne Zone, ohne erfasste Lage und bei Radius null greift sie nicht.
    expect(inAvoidZone(drin, undefined)).toBe(false)
    expect(inAvoidZone(null, sperre)).toBe(false)
    expect(inAvoidZone(drin, { ...sperre, r: 0 })).toBe(false)
  })

  it('kostet den ganzen Versuch, auch wenn der Ball gefallen ist', () => {
    for (const mode of ['pocket', 'position', 'pocket+position'] as const) {
      const regeln = scoring({ mode, avoidZone: sperre })
      expect(
        attemptPoints(regeln, { pocketed: true, scratch: false, cueBallEnd: drin }),
      ).toBe(0)
    }
  })

  it('laesst alles beim Alten, solange der Weisse draussen bleibt', () => {
    const mit = scoring({ avoidZone: sperre })
    const ohne = scoring()
    for (const ende of [knappDavor, zone, null]) {
      const ergebnis = { pocketed: true, scratch: false, cueBallEnd: ende }
      expect(attemptPoints(mit, ergebnis)).toBe(attemptPoints(ohne, ergebnis))
    }
  })

  it('greift auch dort, wo sonst nur das Einlochen zaehlt', () => {
    const nurLoch = scoring({ mode: 'pocket', targetZone: null, avoidZone: sperre })
    expect(attemptPoints(nurLoch, { pocketed: true, scratch: false, cueBallEnd: knappDavor })).toBe(
      MAX_POINTS,
    )
    expect(attemptPoints(nurLoch, { pocketed: true, scratch: false, cueBallEnd: drin })).toBe(0)
  })

  it('laesst den Trainer die Lage des Weissen erfassen', () => {
    const ohne = createShot({ scoring: scoring({ mode: 'pocket', targetZone: null }) })
    expect(needsCueBallEnd(ohne)).toBe(false)

    const mit = createShot({
      scoring: scoring({ mode: 'pocket', targetZone: null, avoidZone: sperre }),
    })
    expect(needsCueBallEnd(mit)).toBe(true)
  })

  it('steht auch im fertigen Versuch', () => {
    const stoss = createShot({ scoring: scoring({ avoidZone: sperre }) })
    const versuch = buildAttempt(stoss, 0, { pocketed: true, scratch: false, cueBallEnd: drin })
    expect(versuch.points).toBe(0)
    expect(versuch.scratch).toBe(false)
  })
})

describe('Nur die Beruehrung', () => {
  const nurKontakt = scoring({ mode: 'contact', targetZone: null })

  it('gibt die volle Punktzahl fuer den getroffenen Ball', () => {
    const punkte = (r: Partial<Attempt>) =>
      attemptPoints(nurKontakt, { pocketed: false, scratch: false, cueBallEnd: null, ...r }, true)
    expect(punkte({ touched: true })).toBe(MAX_POINTS)
    // Ob der Ball dabei faellt, ist nicht die Aufgabe.
    expect(punkte({ touched: true, pocketed: true })).toBe(MAX_POINTS)
    expect(punkte({ touched: false })).toBe(0)
    // Ein gefallener Ball wurde zwangslaeufig getroffen - auch wenn die
    // Beruehrung nicht erfasst wurde oder faelschlich als verfehlt gilt.
    expect(punkte({ pocketed: true })).toBe(MAX_POINTS)
    expect(punkte({ pocketed: true, touched: false })).toBe(MAX_POINTS)
    // Alte Einheiten ohne das Feld behalten ihre Punkte.
    expect(punkte({})).toBe(MAX_POINTS)
  })

  it('bleibt beim Kratzer bei null', () => {
    // Der Kratzer ist ein Fehlversuch, auch wenn der Ball getroffen wurde:
    // der Weisse liegt in der Tasche, der Stoss ist vergeben.
    expect(
      attemptPoints(nurKontakt, { pocketed: false, scratch: true, cueBallEnd: null, touched: true }, true),
    ).toBe(0)
  })

  it('verlangt die Lage des Weissen nur wegen einer Sperrzone', () => {
    const mitSperre = {
      ...createShot(),
      scoring: scoring({ mode: 'contact', targetZone: null, avoidZone: zone }),
    }
    expect(needsCueBallEnd(mitSperre)).toBe(true)
    // Und die Sperre greift auch hier: wer dort liegenbleibt, hat den
    // Versuch vergeben, so gut der Ball auch getroffen war.
    expect(
      attemptPoints(mitSperre.scoring, { pocketed: false, scratch: false, cueBallEnd: zone, touched: true }, true),
    ).toBe(0)
  })

  it('faellt ohne Objektball auf die Lage des Weissen zurueck', () => {
    // Ohne Ball gibt es nichts zu beruehren. Dann zaehlt, was messbar ist.
    const ohneBall = nurWeisser({ scoring: scoring({ mode: 'contact' }) })
    expect(effectiveMode(ohneBall.scoring, false)).toBe('position')
    expect(needsTouch(ohneBall)).toBe(false)
    expect(needsCueBallEnd(ohneBall)).toBe(true)
  })
})

describe('Einlochen und Cluster oeffnen', () => {
  const beides = scoring({ mode: 'pocket+breakout', targetZone: null })
  const punkte = (r: Partial<Attempt>) =>
    attemptPoints(beides, { pocketed: false, scratch: false, cueBallEnd: null, ...r }, true)

  it('teilt die Punkte auf die beiden Haelften auf', () => {
    expect(punkte({ pocketed: true, separated: true })).toBe(MAX_POINTS)
    // Die Haelften haengen nicht aneinander: Jede fuer sich ist die halbe
    // Aufgabe und damit die halbe Punktzahl.
    expect(punkte({ pocketed: true, separated: false })).toBe(MAX_POINTS / 2)
    expect(punkte({ pocketed: false, separated: true })).toBe(MAX_POINTS / 2)
    expect(punkte({ pocketed: false, separated: false })).toBe(0)
  })

  it('laesst alten Einheiten ihre Punkte', () => {
    // Bis 0.20.2 wertete "Cluster oeffnen" nur das Einlochen, und kein
    // Versuch traegt die Angabe. Nicht erfasst gilt deshalb als getrennt -
    // sonst verloere jede gespielte Einheit nachtraeglich die halbe
    // Punktzahl.
    expect(punkte({ pocketed: true })).toBe(MAX_POINTS)
    expect(punkte({})).toBe(MAX_POINTS / 2)
  })

  it('bleibt beim Kratzer bei null', () => {
    expect(punkte({ pocketed: true, separated: true, scratch: true })).toBe(0)
  })

  it('fragt nach dem Cluster, nicht nach der Lage des Weissen', () => {
    const stoss = { ...createShot(), scoring: beides }
    expect(needsSeparated(stoss)).toBe(true)
    expect(needsTouch(stoss)).toBe(false)
    // Ohne Zielzone geht die Lage des Weissen in keine Punkte ein. Wer hier
    // danach fragte, liesse am Tisch etwas eintippen, das nirgends steht.
    expect(needsCueBallEnd(stoss)).toBe(false)
    // Und die Wertungsart faellt nicht auf 'pocket' zurueck, nur weil keine
    // Zielzone da ist - genau das waere die halbe Aufgabe.
    expect(effectiveMode(beides, true)).toBe('pocket+breakout')
    // Das Einlochen zaehlt hier mit, anders als bei Safe und Beruehrung.
    expect(pocketCounts(stoss)).toBe(true)
    expect(pocketIsAim(stoss)).toBe(true)
  })

  it('schreibt die Angabe nur mit, wo sie erfasst wurde', () => {
    const stoss = { ...createShot(), scoring: beides }
    const mit = buildAttempt(stoss, 0, {
      pocketed: true,
      scratch: false,
      cueBallEnd: null,
      separated: false,
    })
    expect(mit.separated).toBe(false)
    expect(mit.points).toBe(MAX_POINTS / 2)
    const ohne = buildAttempt(stoss, 0, { pocketed: true, scratch: false, cueBallEnd: null })
    expect('separated' in ohne).toBe(false)
  })
})

describe('Zaehlt das Einlochen, und muss die Beruehrung erfasst werden?', () => {
  function safeStoss(): Shot {
    const basis = createShot()
    return { ...basis, scoring: { ...basis.scoring, mode: 'position', targetZone: zone } }
  }

  it('laesst das Einlochen bei der Safe aussen vor', () => {
    expect(pocketCounts(safeStoss())).toBe(false)
    expect(needsTouch(safeStoss())).toBe(true)
  })

  it('laesst es auch bei der Beruehrung aussen vor, nennt die Tasche aber weiter', () => {
    // Beim Kick wird auf die Tasche gespielt, die Punkte gibt es nur schon
    // fuer die saubere Beruehrung. Deshalb faellt die Trefferquote weg, die
    // Zieltasche aber nicht - anders als bei der Safe.
    const kick = { ...createShot(), scoring: scoring({ mode: 'contact', targetZone: null }) }
    expect(pocketCounts(kick)).toBe(false)
    expect(pocketIsAim(kick)).toBe(true)
    expect(pocketIsAim(safeStoss())).toBe(false)
    expect(needsTouch(kick)).toBe(true)
    // Ohne Zielzone bleibt es bei der Beruehrung. Bis 0.19.5 wurde daraus
    // 'pocket', weil die fehlende Zone vor der Wertungsart geprueft wurde.
    expect(effectiveMode(kick.scoring, true)).toBe('contact')
    // Und die Lage des Weissen wird nicht verlangt: sie geht in keine
    // Punkte ein, also muss am Tisch niemand darauf tippen.
    expect(needsCueBallEnd(kick)).toBe(false)
  })

  it('zaehlt es bei allen anderen Arten mit', () => {
    for (const mode of ['pocket', 'pocket+position'] as const) {
      const s = { ...createShot(), scoring: { ...createShot().scoring, mode, targetZone: zone } }
      expect(pocketCounts(s)).toBe(true)
      expect(needsTouch(s)).toBe(false)
    }
  })

  it('fragt ohne Objektball nicht nach der Beruehrung', () => {
    // Dort gibt es keinen Ball, den man beruehren koennte - und das
    // Einlochen zaehlt ebenfalls nicht.
    const s = nurWeisser({ scoring: { ...createShot().scoring, mode: 'position', targetZone: zone } })
    expect(needsTouch(s)).toBe(false)
    expect(pocketCounts(s)).toBe(false)
  })

  it('schreibt die Beruehrung nur mit, wo sie erfasst wurde', () => {
    const s = safeStoss()
    const ohne = buildAttempt(s, 0, { pocketed: false, scratch: false, cueBallEnd: zone })
    expect('touched' in ohne).toBe(false)
    const mit = buildAttempt(s, 0, {
      pocketed: false,
      scratch: false,
      cueBallEnd: zone,
      touched: false,
    })
    expect(mit.touched).toBe(false)
    expect(mit.points).toBe(0)
  })
})

describe('Ein Lauf', () => {
  /** Eine Uebung aus mehreren Baellen, gewertet nach der Laenge der Serie. */
  function laufStoss(runTarget?: number): Shot {
    const basis = createShot()
    return {
      ...basis,
      scoring: {
        ...basis.scoring,
        mode: 'run',
        targetZone: null,
        ...(runTarget === undefined ? {} : { runTarget }),
      },
    }
  }

  it('braucht weder Zielzone noch Beruehrung noch Lage des Weissen', () => {
    const s = laufStoss()
    // Ohne Zielzone wird sonst aus jeder Wertungsart stillschweigend
    // 'pocket' - beim Lauf darf das nicht passieren, denn eine Zielzone
    // gibt es hier nie.
    expect(effectiveMode(s.scoring, true)).toBe('run')
    expect(needsCueBallEnd(s)).toBe(false)
    expect(needsTouch(s)).toBe(false)
    expect(needsSeparated(s)).toBe(false)
    expect(needsRunLength(s)).toBe(true)
    // Eine Trefferquote ueber Laeufe waere der Anteil der Laeufe, in denen
    // ueberhaupt ein Ball fiel - keine Auskunft, die jemand sucht.
    expect(pocketCounts(s)).toBe(false)
    // Die Tasche bleibt die Ansage des ersten Balls.
    expect(pocketIsAim(s)).toBe(true)
  })

  it('rechnet die Punkte anteilig zur Zielmarke und deckelt sie', () => {
    const s = laufStoss(12)
    const punkte = (balls: number) =>
      attemptPoints(s.scoring, { pocketed: false, scratch: false, cueBallEnd: null, balls })
    expect(punkte(0)).toBe(0)
    // Ein voller Durchgang der Sechs-Ball-Uebung: die Haelfte.
    expect(punkte(6)).toBe(5)
    expect(punkte(10)).toBe(8)
    expect(punkte(12)).toBe(MAX_POINTS)
    // Endlos heisst: es kann weitergehen. Ohne Deckel hoebe ein einziger
    // langer Lauf eine ganze Einheit ueber 100 Prozent.
    expect(punkte(40)).toBe(MAX_POINTS)
  })

  it('nimmt die Zielmarke der Uebung, sonst die Vorgabe', () => {
    expect(runTarget(laufStoss().scoring)).toBe(DEFAULT_RUN_TARGET)
    expect(runTarget(laufStoss(6).scoring)).toBe(6)
    // Unsinnige Werte fallen auf die Vorgabe zurueck, statt durch Null zu
    // teilen oder Punkte zu verschenken.
    expect(runTarget({ ...laufStoss().scoring, runTarget: 0 })).toBe(DEFAULT_RUN_TARGET)
    expect(runPoints(3, 6)).toBe(5)
    expect(runPoints(-2, 6)).toBe(0)
  })

  it('loescht einen Lauf nicht wegen eines Kratzers', () => {
    // Ein Kratzer beendet den Lauf, er nimmt ihn nicht zurueck: Wer sieben
    // Baelle legt und beim achten den Weissen versenkt, hat sieben
    // gespielt. Bei jeder anderen Wertungsart ist der Versuch damit
    // vergeben - dort misst ein Versuch einen einzelnen Stoss.
    const s = laufStoss(12)
    expect(
      attemptPoints(s.scoring, { pocketed: false, scratch: true, cueBallEnd: null, balls: 6 }),
    ).toBe(5)
  })

  it('zaehlt eine nicht erfasste Serie wie null', () => {
    // Bei Beruehrung und Cluster gibt es einen vertretbaren Vorgabewert.
    // Hier waere jede Zahl geraten.
    const s = laufStoss(12)
    expect(attemptPoints(s.scoring, { pocketed: false, scratch: false, cueBallEnd: null })).toBe(0)
  })

  it('schreibt die Serienlaenge nur mit, wo sie erfasst wurde', () => {
    const s = laufStoss(12)
    const ohne = buildAttempt(s, 0, { pocketed: false, scratch: false, cueBallEnd: null })
    expect('balls' in ohne).toBe(false)
    const mit = buildAttempt(s, 1, {
      pocketed: false,
      scratch: false,
      cueBallEnd: null,
      balls: 9,
    })
    expect(mit.balls).toBe(9)
    expect(mit.points).toBe(8)
  })

  it('nennt den laengsten Lauf und alle Baelle zusammen', () => {
    const s = laufStoss(12)
    const laeufe = [4, 11, 7].map((balls, i) =>
      buildAttempt(s, i, { pocketed: false, scratch: false, cueBallEnd: null, balls }),
    )
    expect(longestRun(laeufe)).toBe(11)
    expect(totalRunBalls(laeufe)).toBe(22)
    // Versuche ohne erfasste Serie zaehlen nicht mit.
    expect(longestRun([attempt(0, 5)])).toBe(0)
  })
})

describe('Treffer zaehlen je Durchgang', () => {
  const zaehlen = (countMax?: number): Shot => {
    const s = createShot()
    return {
      ...s,
      scoring: { ...s.scoring, mode: 'count', ...(countMax === undefined ? {} : { countMax }) },
    }
  }

  it('gibt Punkte anteilig zur Hoechstzahl, nach oben gedeckelt', () => {
    expect(countPoints(0, 4)).toBe(0)
    expect(countPoints(2, 4)).toBe(5)
    expect(countPoints(4, 4)).toBe(MAX_POINTS)
    expect(countPoints(9, 4)).toBe(MAX_POINTS)
    expect(countPoints(-1, 4)).toBe(0)
  })

  it('nimmt ohne Angabe vier Treffer als Hoechstzahl', () => {
    expect(DEFAULT_COUNT_MAX).toBe(4)
    expect(countMax(zaehlen().scoring)).toBe(4)
    expect(countMax(zaehlen(6).scoring)).toBe(6)
  })

  it('braucht weder Objektball noch Zone und fragt nicht nach dem Weissen', () => {
    const ohneObjektball = { ...zaehlen(), balls: zaehlen().balls.filter((b) => b.kind === 'cue') }
    expect(effectiveMode(ohneObjektball.scoring, false)).toBe('count')
    expect(isScorable(ohneObjektball)).toBe(true)
    expect(needsCueBallEnd(zaehlen())).toBe(false)
    expect(needsHitCount(zaehlen())).toBe(true)
    expect(pocketCounts(zaehlen())).toBe(false)
  })

  it('schreibt die Treffer in den Versuch, und ein Kratzer loescht sie nicht', () => {
    const a = buildAttempt(zaehlen(), 0, { pocketed: false, scratch: true, cueBallEnd: null, hits: 3 })
    expect(a.hits).toBe(3)
    expect(a.points).toBe(8)
  })

  it('zaehlt Schnitt und Summe der Treffer', () => {
    const r = [2, 3, 3, 2, 4].map((hits, index) => ({
      index,
      pocketed: false,
      scratch: false,
      cueBallEnd: null,
      hits,
      points: 0,
    }))
    expect(totalHits(r)).toBe(14)
    expect(averageHits(r)).toBeCloseTo(2.8, 10)
    expect(averageHits([])).toBe(0)
  })
})
