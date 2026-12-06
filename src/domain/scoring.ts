/** Bewertung einzelner Versuche und ganzer Trainingseinheiten. */

import { distance } from './geometry'
import type {
  Attempt,
  Point,
  Proficiency,
  Shot,
  ShotScoring,
  TargetZone,
  Thresholds,
} from './types'
import { DEFAULT_THRESHOLDS } from './types'

/** Jeder Versuch ist maximal so viele Punkte wert. */
export const MAX_POINTS = 10

/**
 * Positionspunkte 0..5 nach Abstand zur Zielzone. Die Ringe wachsen mit dem
 * Radius der Zone, damit enge und weite Zielvorgaben gleich bewertet werden.
 */
export function positionPoints(end: Point | null, zone: { x: number; y: number; r: number } | null): number {
  if (!end || !zone || zone.r <= 0) return 0
  const d = distance(end, zone)
  if (d <= zone.r) return 5
  if (d <= zone.r * 1.5) return 4
  if (d <= zone.r * 2) return 3
  if (d <= zone.r * 3) return 2
  if (d <= zone.r * 4) return 1
  return 0
}

/** Liegt der Weisse in der Sperrzone? Ohne Zone und ohne Lage: nein. */
export function inAvoidZone(end: Point | null, zone: TargetZone | undefined): boolean {
  if (!end || !zone || zone.r <= 0) return false
  return distance(end, zone) <= zone.r
}

/**
 * Effektiver Bewertungsmodus. Ohne definierte Zielzone kann die Position
 * nicht bewertet werden, dann zaehlt nur das Einlochen.
 *
 * Und ohne Objektball gibt es nichts einzulochen: dann zaehlt nur die Lage
 * des Weissen - sofern eine Zielzone da ist, an der sie sich messen laesst.
 *
 * Die Beruehrung braucht dagegen keine Zielzone: sie ist am Objektball
 * gemessen, nicht am Weissen. Deshalb steht sie vor der Zonenpruefung -
 * sonst wuerde aus 'contact' ohne Zone stillschweigend 'pocket', und genau
 * das Einlochen, das diese Wertung nicht verlangt, haette die Punkte.
 */
export function effectiveMode(
  scoring: ShotScoring,
  hasObjectBall = true,
): ShotScoring['mode'] {
  // Gezaehlte Treffer brauchen weder Objektball noch Zone: der Spieler
  // zaehlt selbst, was der Durchgang verlangt - auch dann, wenn die Uebung
  // nur aus dem Weissen besteht, der in Feldern liegen bleiben soll.
  if (scoring.mode === 'count') return 'count'
  if (!hasObjectBall) return scoring.targetZone ? 'position' : 'pocket'
  if (scoring.mode === 'pocket') return 'pocket'
  if (scoring.mode === 'contact') return 'contact'
  // Der geoeffnete Cluster braucht so wenig eine Zielzone wie die
  // Beruehrung: gemessen wird an den Stoerbaellen, nicht am Weissen.
  if (scoring.mode === 'pocket+breakout') return 'pocket+breakout'
  // Der Lauf auch nicht: gemessen wird die Laenge der Serie. Eine Zielzone
  // koennte er gar nicht brauchen - der Weisse bleibt zwischen den Baellen
  // eines Laufs ein halbes Dutzend Mal irgendwo liegen, und keine dieser
  // Lagen ist die eine, an der sich der Versuch misst.
  if (scoring.mode === 'run') return 'run'
  if (!scoring.targetZone) return 'pocket'
  return scoring.mode
}

/** Die Wertungsart, die fuer diesen Stoss wirklich gilt. */
export function shotMode(shot: Shot): ShotScoring['mode'] {
  return effectiveMode(shot.scoring, hasObjectBall(shot))
}

/**
 * Ab wie vielen Baellen am Stueck es die volle Punktzahl gibt, wenn die
 * Uebung nichts anderes sagt.
 *
 * Zwoelf sind zwei volle Durchgaenge der Sechs-Ball-Uebung. Gegen die
 * Schwellen gerechnet (DEFAULT_THRESHOLDS) ergibt das eine Leiter, die
 * sich am Tisch nachvollziehen laesst: ein Durchgang ohne Fehler sind
 * 50 Prozent ("Im Aufbau"), sieben bis acht Baelle 60 ("Sicher"), zehn 80
 * ("Fortgeschritten"), zwoelf 100.
 */
export const DEFAULT_RUN_TARGET = 12

/** Die Serienlaenge, die bei dieser Uebung volle Punkte gibt. */
export function runTarget(scoring: ShotScoring): number {
  const wert = scoring.runTarget
  return typeof wert === 'number' && Number.isFinite(wert) && wert >= 1
    ? Math.round(wert)
    : DEFAULT_RUN_TARGET
}

/** Hoechstzahl Treffer je Durchgang, wenn die Uebung nichts anderes sagt. */
export const DEFAULT_COUNT_MAX = 4

/** Die Hoechstzahl Treffer je Durchgang bei dieser Uebung. */
export function countMax(scoring: ShotScoring): number {
  const wert = scoring.countMax
  return typeof wert === 'number' && Number.isFinite(wert) && wert >= 1
    ? Math.round(wert)
    : DEFAULT_COUNT_MAX
}

/**
 * Punkte fuer einen gezaehlten Durchgang: anteilig zur Hoechstzahl.
 *
 * Die Einheit bekommt damit wie jede andere einen Wert von 0 bis 100
 * Prozent. Die SFA-Wertung rechnet daneben mit den Treffern selbst
 * (domain/sfa.ts), denn sie misst am Zielwert, nicht am Hoechstwert.
 */
export function countPoints(hits: number, max: number): number {
  if (!Number.isFinite(hits) || hits <= 0) return 0
  return Math.round((MAX_POINTS * Math.min(hits, max)) / Math.max(1, max))
}

/**
 * Punkte fuer einen Lauf: anteilig zur Zielmarke, nach oben gedeckelt.
 *
 * Gedeckelt, weil die Uebung endlos ist - ohne Deckel koennte ein einziger
 * langer Lauf eine ganze Einheit ueber 100 Prozent heben, und der
 * Prozentwert steht hinterher als Guete im Profil des Spielers.
 */
export function runPoints(balls: number, target: number): number {
  if (!Number.isFinite(balls) || balls <= 0) return 0
  return Math.min(MAX_POINTS, Math.round((MAX_POINTS * balls) / Math.max(1, target)))
}

/**
 * Punkte eines einzelnen Versuchs, 0..MAX_POINTS.
 *
 * `hasObjectBall` sagt, ob es ueberhaupt einen Ball zum Einlochen gibt. Eine
 * Uebung aus nur dem Weissen - der gerade Stoss, der zurueckkommen soll -
 * hat keinen, und dann darf die Wertung nicht am Einlochen haengen.
 */
export function attemptPoints(
  scoring: ShotScoring,
  result: Pick<
    Attempt,
    'pocketed' | 'scratch' | 'cueBallEnd' | 'touched' | 'separated' | 'balls' | 'hits'
  >,
  hasObjectBall = true,
): number {
  const mode = effectiveMode(scoring, hasObjectBall)

  // Beide harten Regeln messen einen einzelnen Stoss und gelten deshalb
  // nicht fuer einen Lauf: Ein Kratzer beendet den Lauf, er loescht ihn
  // nicht - wer sieben Baelle legt und beim achten den Weissen versenkt,
  // hat sieben gespielt. Und eine Sperrzone kommt bei einem Lauf nicht vor
  // (effectiveMode), denn es gibt keine eine Ruhelage, an der sie greifen
  // koennte.
  // Beim gezaehlten Durchgang auch nicht: ein Kratzer kostet dort den
  // einen Stoss, und den hat der Spieler beim Zaehlen schon weggelassen.
  if (mode !== 'run' && mode !== 'count') {
    if (result.scratch) return 0

    // Die Sperrzone ist eine harte Regel: wer dort liegenbleibt, hat den
    // Versuch vergeben - auch wenn der Ball gefallen ist. Anders als die
    // Zielzone kennt sie keine Abstufung, das ist der Sinn einer Sperre. Sie
    // gilt in jedem Bewertungsmodus, auch wenn sonst nur das Einlochen zaehlt.
    if (inAvoidZone(result.cueBallEnd, scoring.avoidZone)) return 0
  }

  const pos = positionPoints(result.cueBallEnd, scoring.targetZone)

  switch (mode) {
    case 'pocket':
      return result.pocketed ? MAX_POINTS : 0
    case 'contact':
      // Gewertet wird die saubere Beruehrung, nicht der gefallene Ball.
      // Beim Kick ueber eine Bande ist das die Aufgabe: von 161
      // Stossrichtungen in 0,05-Grad-Schritten lochen genau zwei ein
      // (nachgemessen am 27.11.2026), beruehrt wird der Ball aber in 91
      // Prozent der Versuche. Das Einlochen zu verlangen hiesse, Glueck zu
      // bewerten.
      //
      // Ein gefallener Ball wurde zwangslaeufig getroffen - das zaehlt
      // auch dann, wenn die Beruehrung nicht eigens erfasst wurde.
      if (result.pocketed) return MAX_POINTS
      return result.touched === false ? 0 : MAX_POINTS
    case 'position':
      // Ohne Objektball gibt es nichts einzulochen - dann zaehlt allein, wo
      // der Weisse liegen bleibt.
      if (!hasObjectBall) return pos * 2
      // Mit Objektball ist dieser Modus die Safe: "Nur Position des
      // Weissen", wie der Baukasten ihn nennt. Bis 0.19.3 verlangte er hier
      // trotzdem den gefallenen Objektball - und gab damit beim "Safe
      // hinter den Ball" volle Punkte fuer genau das, was dessen Hinweis
      // verbietet ("Der Objektball soll leben bleiben, nicht fallen"), und
      // null fuer den gelungenen Safe.
      //
      // Drei Ausgaenge, drei Wertungen:
      // * beruehrt und liegengeblieben -> die Lage zaehlt,
      // * gefallen -> die Aufgabe war, ihn stehen zu lassen,
      // * nicht beruehrt -> es wurde nichts gespielt. Ohne diesen Fall
      //   braechte ein voellig verfehlter Ball volle Punkte, sobald der
      //   Weisse zufaellig guenstig liegen bleibt.
      if (result.touched === false) return 0
      return result.pocketed ? 0 : pos * 2
    case 'pocket+position':
      return result.pocketed ? 5 + pos : 0
    case 'pocket+breakout': {
      // Zwei Haelften, je fuenf Punkte. Anders als beim Einlochen mit
      // Position haengt die zweite nicht an der ersten: Wer den Cluster
      // oeffnet und den Ball verfehlt, hat die halbe Aufgabe erfuellt -
      // und umgekehrt. Beides zusammen gelingt bei "Cluster oeffnen" in
      // 20 von 100 Versuchen, je einzeln in 28 und 67.
      //
      // Nicht erfasst gilt als getrennt, wie bei der Beruehrung: So
      // behalten Einheiten aus der Zeit, in der nur das Einlochen zaehlte,
      // ihre Punkte.
      const loch = result.pocketed ? 5 : 0
      return loch + (result.separated === false ? 0 : 5)
    }
    case 'run':
      // Nicht erfasst zaehlt wie null: Bei allen anderen Wertungsarten gibt
      // es einen vertretbaren Vorgabewert ("beruehrt", "getrennt"), hier
      // waere jede Zahl geraten.
      return runPoints(result.balls ?? 0, runTarget(scoring))
    case 'count':
      return countPoints(result.hits ?? 0, countMax(scoring))
  }
}

/** Prozentwert 0..100 ueber alle erfassten Versuche. */
export function sessionScore(results: Attempt[], plannedAttempts: number): number {
  const n = Math.max(results.length, plannedAttempts)
  if (n <= 0) return 0
  const sum = results.reduce((acc, r) => acc + r.points, 0)
  return Math.round((sum / (n * MAX_POINTS)) * 1000) / 10
}

/**
 * Haelt die vier Schwellen in ihrer Reihenfolge: jede mindestens so hoch wie
 * die darunter.
 *
 * proficiencyFor fragt von oben nach unten ab und verlaesst sich darauf, dass
 * die Werte steigen. Verdrehte Schwellen - etwa developing 90, exemplary 50 -
 * ergeben sonst stillschweigend Unsinn: 50 Prozent hiessen "Meisterlich", und
 * der Wert steht hinterher in der Einheit.
 *
 * Begrenzt wird nach oben: wer eine untere Schwelle hochzieht, schiebt die
 * darueberliegenden mit. Eine obere Schwelle kann nicht unter die darunter
 * rutschen - dort bleibt die Marke stehen.
 */
export function orderedThresholds(t: Thresholds): Thresholds {
  const developing = t.developing
  const proficient = Math.max(developing, t.proficient)
  const advanced = Math.max(proficient, t.advanced)
  return { developing, proficient, advanced, exemplary: Math.max(advanced, t.exemplary) }
}

/** Einstufung eines Prozentwerts. */
export function proficiencyFor(
  score: number,
  thresholds: Thresholds = DEFAULT_THRESHOLDS,
): Proficiency {
  if (score >= thresholds.exemplary) return 'exemplary'
  if (score >= thresholds.advanced) return 'advanced'
  if (score >= thresholds.proficient) return 'proficient'
  if (score >= thresholds.developing) return 'developing'
  return 'beginning'
}

/** Trefferquote 0..100 ueber die erfassten Versuche. */
export function pocketRate(results: Attempt[]): number {
  if (results.length === 0) return 0
  const hits = results.filter((r) => r.pocketed && !r.scratch).length
  return Math.round((hits / results.length) * 1000) / 10
}

/**
 * Der laengste Lauf in diesen Versuchen, in Baellen.
 *
 * Das Mass der Uebung "Der endlose Lauf": Die Prozentzahl sagt, wie gut es
 * im Schnitt lief, diese Zahl sagt, wie weit es einmal gereicht hat. Beides
 * zusammen ist der Fortschritt, den der Spieler sieht.
 */
export function longestRun(results: Attempt[]): number {
  return results.reduce((max, r) => Math.max(max, r.balls ?? 0), 0)
}

/** Alle Baelle, die in diesen Versuchen zusammen gefallen sind. */
export function totalRunBalls(results: Attempt[]): number {
  return results.reduce((sum, r) => sum + (r.balls ?? 0), 0)
}

/** Kratzerquote 0..100 ueber die erfassten Versuche. */
/** Summe der gezaehlten Treffer einer Einheit. */
export function totalHits(results: Attempt[]): number {
  return results.reduce((a, r) => a + (r.hits ?? 0), 0)
}

/** Treffer je Durchgang im Schnitt; 0 ohne Durchgang. */
export function averageHits(results: Attempt[]): number {
  return results.length === 0 ? 0 : totalHits(results) / results.length
}

export function scratchRate(results: Attempt[]): number {
  if (results.length === 0) return 0
  const n = results.filter((r) => r.scratch).length
  return Math.round((n / results.length) * 1000) / 10
}

/**
 * Muss beim Training erfasst werden, wo der Weisse liegenbleibt?
 *
 * Sonst entscheidet der Bewertungsmodus. Mit Sperrzone immer: ohne die Lage
 * des Weissen liesse sich die Sperre nicht pruefen, und sie waere eine Regel,
 * die nie greift.
 */
export function needsCueBallEnd(shot: Shot): boolean {
  const mode = shotMode(shot)
  // Beim Lauf gibt es keine eine Ruhelage: der Weisse bleibt zwischen den
  // Baellen mehrfach liegen, und keine dieser Lagen wird gewertet.
  if (mode === 'run' || mode === 'count') return false
  if (shot.scoring.avoidZone) return true
  // Wo nur die Beruehrung oder der geoeffnete Cluster zaehlt, aendert die
  // Lage des Weissen an den Punkten nichts. Dann danach zu fragen, hiesse
  // den Spieler am Tisch etwas eintippen zu lassen, das nirgends eingeht.
  if (mode === 'contact' || mode === 'pocket+breakout') return false
  return mode !== 'pocket'
}

/**
 * Gibt das Einlochen bei dieser Uebung Punkte?
 *
 * Nein bei einer Safe, bei einer Uebung ohne Objektball und dort, wo nur
 * die Beruehrung zaehlt. In allen drei Faellen ist eine Trefferquote kein
 * Mass fuer das Gelingen - deshalb steht in der Statistik ein Strich statt
 * einer Zahl, und die Quote ueber alle Stoesse laesst diese Versuche aus.
 */
export function pocketCounts(shot: Shot): boolean {
  const mode = shotMode(shot)
  // Beim Lauf auch nicht: Ein Versuch ist dort kein Ball, sondern eine
  // Serie. Eine Trefferquote ueber Versuche waere die Quote der Laeufe, in
  // denen ueberhaupt ein Ball fiel - keine Auskunft, die jemand sucht.
  return mode !== 'position' && mode !== 'contact' && mode !== 'run' && mode !== 'count'
}

/**
 * Ist die Tasche das Ziel des Stosses - oder nur die Linie, aus der der
 * Aufbau gerechnet wurde?
 *
 * Zwei verschiedene Fragen, und sie fallen auseinander: Bei einer Safe soll
 * der Ball gerade nicht fallen, dort ist die Tasche reine Konstruktion und
 * hat als "Zieltasche" nichts auf der Stossseite zu suchen. Beim Kick wird
 * dagegen auf die Tasche gespielt - Punkte gibt es schon fuer die saubere
 * Beruehrung, weil die Tasche nach der Bande kaum zu treffen ist, aber die
 * Richtung bleibt die Ansage.
 */
export function pocketIsAim(shot: Shot): boolean {
  return shotMode(shot) !== 'position'
}

/**
 * Muss beim Training erfasst werden, ob der Objektball beruehrt wurde?
 *
 * Bei einer Safe und beim Kick: dort entscheidet es ueber die Punkte
 * (attemptPoints, Faelle `position` und `contact`). Bei allen anderen
 * Uebungen sagt der gefallene oder verfehlte Ball schon alles, was die
 * Wertung braucht, und ein vierter Knopf am Tisch waere nur ein Knopf mehr.
 */
export function needsTouch(shot: Shot): boolean {
  if (!hasObjectBall(shot)) return false
  const mode = shotMode(shot)
  return mode === 'position' || mode === 'contact'
}

/**
 * Muss beim Training erfasst werden, ob der Cluster aufgegangen ist?
 *
 * Nur bei `pocket+breakout`, wo es ueber die halbe Punktzahl entscheidet.
 */
export function needsSeparated(shot: Shot): boolean {
  return shotMode(shot) === 'pocket+breakout'
}

/**
 * Muss beim Training die Laenge des Laufs erfasst werden?
 *
 * Nur bei `run`. Dort ist die Zahl die ganze Wertung, deshalb sieht die
 * Erfassung am Tisch anders aus als sonst: gezaehlt statt abgehakt.
 */
export function needsRunLength(shot: Shot): boolean {
  return shotMode(shot) === 'run'
}

/** Werden beim Training Treffer je Durchgang gezaehlt? */
export function needsHitCount(shot: Shot): boolean {
  return shotMode(shot) === 'count'
}

/** Hat der Stoss ueberhaupt einen Ball zum Einlochen? */
export function hasObjectBall(shot: Shot): boolean {
  return shot.balls.some((b) => b.kind === 'object')
}

/**
 * Laesst sich dieser Stoss ueberhaupt bewerten?
 *
 * Ohne Objektball gibt es nichts einzulochen, ohne Zielzone nichts zu messen.
 * Beides zusammen heisst: kein Massstab. Ein solcher Stoss darf nicht ins
 * Training - sonst bekaeme jeder Versuch dieselbe Punktzahl, und die stuende
 * hinterher im Profil des Spielers.
 */
export function isScorable(shot: Shot): boolean {
  if (shot.scoring.mode === 'count') return true
  return hasObjectBall(shot) || shot.scoring.targetZone !== null
}

/** Fertiger Versuch inklusive berechneter Punkte. */

export function buildAttempt(
  shot: Shot,
  index: number,
  input: {
    pocketed: boolean
    scratch: boolean
    cueBallEnd: Point | null
    touched?: boolean
    separated?: boolean
    balls?: number
    hits?: number
  },
): Attempt {
  return {
    index,
    pocketed: input.pocketed,
    scratch: input.scratch,
    cueBallEnd: input.cueBallEnd,
    // Nur mitschreiben, wo es erfasst wurde: ein `touched: undefined` im
    // Datensatz liesse sich spaeter nicht von "nicht beruehrt" trennen.
    ...(input.touched === undefined ? {} : { touched: input.touched }),
    ...(input.separated === undefined ? {} : { separated: input.separated }),
    ...(input.balls === undefined ? {} : { balls: input.balls }),
    ...(input.hits === undefined ? {} : { hits: input.hits }),
    points: attemptPoints(shot.scoring, input, hasObjectBall(shot)),
  }
}
