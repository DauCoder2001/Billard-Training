/** Gemeinsame Typen der Anwendung.
 *
 *  Koordinatensystem: Alle Positionen sind Zoll auf der Spielflaeche,
 *  x = 0..100 (Kopfbande links, Fussbande rechts), y = 0..50 (unten..oben).
 *  Siehe geometry.ts fuer die Masse.
 */

export interface Point {
  x: number
  y: number
}

// ---------------------------------------------------------------- Baelle ---

export const BALL_KINDS = ['cue', 'object', 'obstacle', 'ghost'] as const

export type BallKind = (typeof BALL_KINDS)[number]

export interface Ball {
  id: string
  kind: BallKind
  /** 1..15 bei Objekt-/Stoerbaellen, sonst undefined. */
  number?: number
  x: number
  y: number
  /** Gesperrte Baelle lassen sich im Builder nicht verschieben. */
  locked?: boolean
  /** Reihenfolge bei Kombinationen: 1 = zuerst getroffen. */
  order?: number
  /**
   * Nummer eines Weissen, wenn die Uebung mehrere Startpunkte hat - etwa
   * vier Stoesse in vier Tempi. Eigenes Feld statt `number`: die Nummern
   * 1 bis 15 gehoeren den Objektbaellen, und die Ballleiste findet einen
   * Ball ueber seine Nummer. Fehlt bei einem einzelnen Weissen.
   */
  mark?: number
  /**
   * Abstand zur naechsten Bande in Ballbreiten. Gezeichnet als gestrichelte
   * Baelle zwischen Ball und Bande, wie auf dem Papierbogen. Fehlt, wo
   * kein Abstand vorgegeben ist.
   */
  railGap?: number
}

// ------------------------------------------------------------- Zielfelder --

/**
 * Ein rechteckiges Zielfeld: dort soll ein Ball liegen bleiben.
 *
 * Nur gezeichnet, nicht gewertet - die Treffer zaehlt der Spieler selbst
 * (Wertungsart `count`). x und y sind die untere linke Ecke in Zoll.
 */
export interface TargetField {
  id: string
  x: number
  y: number
  w: number
  h: number
  /** Beschriftung im Feld, etwa "Speed 1". Darf leer sein. */
  label: string
  /**
   * Beschriftung an der Bandenseite des Feldes statt an der Innenseite -
   * fuer Felder, in denen eine Kugel liegt, deren Wege zur Tischmitte laufen.
   */
  labelAtRail?: boolean
  /**
   * Duenner gestrichelter Rahmen statt des ueblichen - fuer Felder, die nur
   * eine Endlage andeuten, etwa bei den Sicherheitsuebungen (seit 0.121.1).
   */
  thinFrame?: boolean
  /**
   * Mehrere Beschriftungen an festen Stellen statt der einen. Fuer ein Feld,
   * in dem mehrere Kugeln enden sollen: jede Aufschrift steht bei ihrem Weg.
   */
  labels?: FieldLabel[]
}

/** Eine Aufschrift in einem Zielfeld, an einer Stelle des Tisches. */
export interface FieldLabel {
  text: string
  at: Point
}

// --------------------------------------------------------------- Taschen ---

export const POCKET_IDS = ['tl', 'tm', 'tr', 'bl', 'bm', 'br'] as const

export type PocketId = (typeof POCKET_IDS)[number]

export interface ShotTarget {
  pocketId: PocketId | null
  /** -1..1 verschiebt den Zielpunkt innerhalb der Taschenmuendung. */
  cheat: number
}

// ---------------------------------------------------------------- Pfade ----

/**
 * `route` ist der Laufweg eines Balls ueber mehrere Banden, duenn und
 * schwarz mit Pfeil am Ende - so, wie ihn ein Papierbogen zeichnet. Wo
 * mehrere Abschnitte dicht nebeneinander laufen, haelt das Auffaechern der
 * Wendepunkte sie auseinander.
 */
export const PATH_ROLES = ['cue', 'object', 'secondary', 'route'] as const

export type PathRole = (typeof PATH_ROLES)[number]

export interface PathSegment {
  /** Endpunkt des Segments. Der Startpunkt ist der Ball bzw. das Vorgaengersegment. */
  to: Point
  /** Optionaler Griff fuer eine quadratische Bezierkurve. */
  curve?: Point
  /** Markiert Segmente, die aus einer Bandenreflexion entstanden sind. */
  rail?: boolean
}

export interface BallPath {
  id: string
  /** Ball, an dem der Pfad beginnt. Leer bei freien Pfaden. */
  ballId: string | null
  role: PathRole
  /** Startpunkt, falls kein Ball referenziert wird. */
  from?: Point
  segments: PathSegment[]
}

// ------------------------------------------------------------- Attribute ---

export const SKILL_TAGS = [
  'stun',
  'follow',
  'draw',
  'sidespin',
  'cut',
  'thinCut',
  'bank',
  'kick',
  'combination',
  'carom',
  'rail',
  'breakout',
  'safety',
  'position',
  'tempo',
  'straight',
  'runout',
] as const

export type SkillTag = (typeof SKILL_TAGS)[number]

export const SKILL_LABELS: Record<SkillTag, string> = {
  stun: 'Stun',
  follow: 'Nachlauf',
  draw: 'Rückzieher',
  sidespin: 'Seiteneffet',
  cut: 'Schnittball',
  thinCut: 'Dünner Schnitt',
  bank: 'Bandenspiel',
  kick: 'Kick',
  combination: 'Kombination',
  carom: 'Karambolage',
  rail: 'Kugel an der Bande',
  breakout: 'Cluster öffnen',
  safety: 'Safe',
  position: 'Position',
  tempo: 'Tempo',
  straight: 'Gerader Stoß',
  runout: 'Abräumen',
}

export const SHOT_TYPES = [
  'cut',
  'bank',
  'kick',
  'combination',
  'carom',
  'safety',
  'break',
  'position',
] as const

export type ShotType = (typeof SHOT_TYPES)[number]

export const SHOT_TYPE_LABELS: Record<ShotType, string> = {
  cut: 'Schnittball',
  bank: 'Bandenball',
  kick: 'Kick',
  combination: 'Kombination',
  carom: 'Karambolage',
  safety: 'Safe',
  break: 'Anstoß',
  position: 'Positionsspiel',
}

// ------------------------------------------------------------------ Stufe --

export const LEVELS = ['A', 'B', 'C', 'D'] as const

export type Level = (typeof LEVELS)[number]

/**
 * Was eine Stufe umfasst. Das Thema bestimmt sie, die Schwierigkeit ordnet
 * innerhalb der Stufe: der sehr duenne Schnitt mit 75 Grad ist schwer, bleibt
 * aber eine Spielsituation (C) und wird keine Spezialtechnik (D).
 */
export const LEVEL_LABELS: Record<Level, string> = {
  A: 'Grundschläge',
  B: 'Kontrolle der Weißen',
  C: 'Spielsituationen',
  D: 'Spezialtechniken',
}

export interface ShotAttributes {
  shotType: ShotType
  /** Schnittwinkel in Grad, 0 = voll. Wird beim Speichern automatisch berechnet. */
  cutAngle: number
  /** Treffpunkt der Pomeranze auf dem Weissen, -1..1 je Achse. */
  spin: Point
  /** Tempo in Tischlaengen, 0,5..5 - siehe domain/tempo.ts. */
  speed: number
  /** 1..10 */
  difficulty: number
  /** Queue-Erhoehung in Grad, 0 = flach. */
  elevation: number
  skills: SkillTag[]
}

// -------------------------------------------------------------- Bewertung --

/**
 * Die Wertungsarten einer Uebung.
 *
 * `contact` wertet allein, dass der Objektball getroffen wurde - nicht, ob
 * er faellt. Das ist beim Kick die Aufgabe: nachgemessen am 27.11.2026
 * lochen von 161 Stossrichtungen in 0,05-Grad-Schritten genau zwei ein, das
 * Trefferfenster ist 0,05 Grad breit. Wer dort das Einlochen verlangt,
 * verlangt Glueck. Die saubere Beruehrung gelingt in 91 Prozent der
 * Versuche und ist die Faehigkeit, die geuebt wird.
 *
 * `pocket+breakout` wertet beide Haelften einer Aufgabe, die aus zweien
 * besteht: den gefallenen Ball und den geoeffneten Cluster, je fuenf
 * Punkte. "Cluster oeffnen" verlangt genau das ("Ball einlochen und dabei
 * zwei zusammenliegende Baelle trennen"), gewertet wurde bis 0.20.3 nur das
 * Einlochen. Die zweite Haelfte ist keine Zugabe: Bei 2,25 Tischlaengen
 * faellt der Ball in 28 Prozent der Versuche, der Cluster geht in 67
 * Prozent auf, und beides zusammen gelingt in 20 (250 Versuche je Stufe,
 * 30.11.2026).
 *
 * `run` wertet nicht einen Stoss, sondern einen ganzen Lauf: Ein Versuch
 * ist eine Folge von Baellen, gespielt bis zum ersten Fehler, und gezaehlt
 * wird, wie viele am Stueck gefallen sind. Alle anderen Wertungsarten
 * fragen "ja oder nein" - diese fragt "wie viele". Wo eine Uebung aus
 * mehreren Baellen in fester Reihenfolge besteht, ist die Laenge der Serie
 * das Mass, und ein einzelner Ball sagt nichts: wer sechs Baelle legt und
 * beim siebten scheitert, hat nicht "einen Versuch verfehlt".
 *
 * `count` zaehlt Treffer in einem Durchgang: Ein Versuch ist ein Durchgang
 * aus mehreren Stoessen, und der Spieler traegt ein, wie viele davon
 * gelungen sind - 0 bis zum Hoechstwert der Uebung (countMax). So wird im
 * SFA-System gewertet, und so steht es auf dem Papierbogen: eine Zahl je
 * Durchgang, keine Entscheidung je Stoss.
 */
export const SCORING_MODES = [
  'pocket',
  'contact',
  'position',
  'pocket+position',
  'pocket+breakout',
  'run',
  'count',
] as const

export type ScoringMode = (typeof SCORING_MODES)[number]

export interface TargetZone {
  x: number
  y: number
  /** Radius des inneren Rings in Zoll. */
  r: number
}

export interface Thresholds {
  developing: number
  proficient: number
  advanced: number
  exemplary: number
}

export const DEFAULT_THRESHOLDS: Thresholds = {
  developing: 40,
  proficient: 60,
  advanced: 80,
  exemplary: 90,
}

export type Proficiency =
  | 'beginning'
  | 'developing'
  | 'proficient'
  | 'advanced'
  | 'exemplary'

export const PROFICIENCY_LABELS: Record<Proficiency, string> = {
  beginning: 'Anfang',
  developing: 'Im Aufbau',
  proficient: 'Sicher',
  advanced: 'Fortgeschritten',
  exemplary: 'Meisterlich',
}

export interface ShotScoring {
  mode: ScoringMode
  targetZone: TargetZone | null
  /**
   * Sperrzone: der Bereich, in dem der Weisse nicht liegenbleiben darf.
   *
   * Fehlt sie, fehlt das Feld - absichtlich nicht null. Ein Feld mehr im
   * Stoss aenderte den Fingerabdruck jeder mitgelieferten Uebung
   * (siehe seedStamp.ts), und jede uebernommene Fassung bekaeme den Hinweis
   * auf eine ueberarbeitete Vorlage, ohne dass sich etwas geaendert haette.
   */
  avoidZone?: TargetZone
  /**
   * Wertungsart `run`: ab wie vielen Baellen am Stueck es die volle
   * Punktzahl gibt.
   *
   * Fehlt das Feld, gilt DEFAULT_RUN_TARGET (scoring.ts). Es fehlt aus
   * demselben Grund wie die Sperrzone: ein Feld mehr in jedem Stoss
   * aenderte den Fingerabdruck jeder mitgelieferten Uebung
   * (siehe seedStamp.ts).
   */
  runTarget?: number
  /**
   * Wertungsart `count`: wie viele Treffer ein Durchgang hoechstens
   * bringt, etwa vier bei vier Baellen.
   *
   * Fehlt das Feld, gilt DEFAULT_COUNT_MAX (scoring.ts) - aus demselben
   * Grund wie bei runTarget.
   */
  countMax?: number
  thresholds: Thresholds
  /** Markiert Stoesse mit erhoehtem Kratzerrisiko. */
  scratchRisk?: boolean
}

// ---------------------------------------------------------------- Stoss ----

export interface Shot {
  id: string
  name: string
  description: string
  balls: Ball[]
  target: ShotTarget
  paths: BallPath[]
  attributes: ShotAttributes
  scoring: ShotScoring
  /**
   * Rechteckige Zielfelder. Fehlt das Feld, gibt es keine - absichtlich
   * nicht `[]`, sonst aenderte sich der Fingerabdruck jeder mitgelieferten
   * Uebung (seedStamp.ts).
   */
  fields?: TargetField[]
  /**
   * Wo auf dem Tisch das Stosspunkt-Symbol steht (Mittelpunkt, Zoll). Es
   * zeigt den Treffpunkt auf dem Weissen aus attributes.spin. Fehlt das Feld,
   * wird kein Symbol gezeichnet - aus demselben Grund optional wie fields.
   */
  spinMark?: Point
  coachNotes: string
  tags: string[]
  favorite: boolean
  /**
   * Lernstufe A bis D. Sie ordnet und filtert, sie sperrt nichts: jede Uebung
   * laesst sich jederzeit trainieren, egal auf welchem Stand der Spieler ist.
   *
   * Fehlt bei selbst gebauten Uebungen, solange niemand eine gewaehlt hat -
   * absichtlich kein Vorgabewert. Eine geratene Stufe waere schlechter als
   * gar keine, denn die Stufe sagt etwas ueber das Thema aus, und das kennt
   * nur der, der die Uebung baut.
   *
   * Steht bewusst nicht im Fingerabdruck der Vorlage (siehe seedStamp.ts).
   */
  level?: Level
  /** true bei den mitgelieferten Uebungen. */
  builtIn?: boolean
  /**
   * Stand der mitgelieferten Vorlage, von dem diese Fassung abstammt.
   * Siehe domain/seedStamp.ts. Fehlt bei eigenen und geteilten Stoessen.
   */
  seedStamp?: string
  createdAt: number
  updatedAt: number
}

// --------------------------------------------------------------- Spieler ---

export interface Player {
  id: string
  name: string
  color: string
  /** 0..100 je Skill, undefined = noch nie geuebt. */
  skillRatings: Partial<Record<SkillTag, number>>
  // Erfolge stehen hier bewusst nicht: sie werden aus der Historie gerechnet
  // (domain/achievements.ts) und sind damit auch nach einem Import richtig.
  createdAt: number
}

// -------------------------------------------------------------- Sessions ---

export const SESSION_FORMATS = ['quick', 'standard', 'deep', 'custom'] as const

export type SessionFormat = (typeof SESSION_FORMATS)[number]

export const SESSION_ATTEMPTS: Record<Exclude<SessionFormat, 'custom'>, number> = {
  quick: 10,
  standard: 20,
  deep: 30,
}

/**
 * Dieselben Formen bei einer zaehlenden Uebung: dort ist ein Versuch ein
 * ganzer Durchgang mit bis zu zehn Kugeln. Das SFA-Buch spielt drei; dreissig
 * Durchgaenge waeren ein ganzer Abend.
 */
export const COUNT_SESSION_ATTEMPTS: Record<Exclude<SessionFormat, 'custom'>, number> = {
  quick: 3,
  standard: 5,
  deep: 10,
}

/** Versuche einer Form - bei zaehlenden Uebungen Durchgaenge. */
export function formatAttempts(format: Exclude<SessionFormat, 'custom'>, gezaehlt: boolean): number {
  return (gezaehlt ? COUNT_SESSION_ATTEMPTS : SESSION_ATTEMPTS)[format]
}

/**
 * Grenzen fuer die Anzahl geplanter Versuche einer Einheit. Weniger als einer
 * ist keine Einheit, mehr als zweihundert steht niemand am Tisch durch - und
 * die Zahl bestimmt die Laenge einer Liste in der Anzeige.
 */
export const MIN_ATTEMPTS = 1
export const MAX_ATTEMPTS = 200

export interface Attempt {
  index: number
  pocketed: boolean
  scratch: boolean
  /** Ruheposition des Weissen, falls erfasst. */
  cueBallEnd: Point | null
  /**
   * Wurde der Objektball ueberhaupt beruehrt?
   *
   * Nur dort erfasst, wo es die Wertung braucht: bei einer Safe zaehlt
   * allein die Lage des Weissen, und ein voellig verfehlter Objektball
   * duerfte sonst volle Punkte bringen, wenn der Weisse zufaellig guenstig
   * liegen bleibt. `undefined` heisst "nicht erfasst" und gilt als beruehrt
   * - so behalten alte Einheiten ihre Punkte.
   */
  touched?: boolean
  /**
   * Liegen die Baelle des Clusters danach auseinander?
   *
   * Nur bei der Wertungsart `pocket+breakout` erfasst, wo es ueber die
   * halbe Punktzahl entscheidet. `undefined` heisst "nicht erfasst" und
   * gilt als getrennt - so behalten Einheiten aus der Zeit, in der die
   * Uebung nur das Einlochen wertete, ihre Punkte.
   */
  separated?: boolean
  /**
   * Wie viele Baelle sind in diesem Lauf am Stueck gefallen?
   *
   * Nur bei der Wertungsart `run` erfasst, wo die Zahl die Punkte
   * bestimmt. `undefined` heisst "nicht erfasst" und zaehlt wie null -
   * eine andere Annahme waere geraten.
   */
  balls?: number
  /**
   * Wie viele Treffer hat dieser Durchgang gebracht?
   *
   * Nur bei der Wertungsart `count` erfasst. `undefined` zaehlt wie
   * null, wie beim Lauf.
   */
  hits?: number
  points: number
}

export interface Session {
  id: string
  shotId: string
  playerId: string
  format: SessionFormat
  /** Geplante Anzahl Versuche. */
  attempts: number
  results: Attempt[]
  /** 0..100, erst nach Abschluss gesetzt. */
  score: number
  proficiency: Proficiency
  /** Zugehoeriges Workout, falls die Session Teil einer Kette ist. */
  workoutId?: string
  startedAt: number
  finishedAt: number | null
}

// -------------------------------------------------------------- Workouts ---

export interface WorkoutEntry {
  shotId: string
  attempts: number
}

export interface Workout {
  id: string
  name: string
  description: string
  entries: WorkoutEntry[]
  createdAt: number
  updatedAt: number
}

// ------------------------------------------------------------ Einstellung --

/**
 * Was auf dem Tuch zu sehen ist. Gilt dort, wo der Tisch die Arbeitsflaeche
 * ist - im Baukasten und beim Training. Die Vorschaubilder der Sammlung und
 * die festen Diagramme behalten ihr eigenes, ruhiges Bild.
 */
export interface Markings {
  /** Die Punkte auf der Bande. */
  diamonds: boolean
  /** Die Kopflinie. */
  headString: boolean
  /** Kopf- und Fusspunkt. */
  spots: boolean
  /** Linien von Diamant zu Diamant. */
  guides: boolean
  /** Das Feld, in dem der Weisse beim Anstoss liegen darf. */
  breakBox: boolean
  /** Der Umriss des Dreiecks am Fusspunkt. */
  rackOutline: boolean
  /** Das feine Punkteraster. Nur der Baukasten zeichnet es. */
  grid: boolean
}

/**
 * Ein echter Tisch und die Linien dazu. Anstossfeld, Dreieck und Raster sind
 * Hilfen zum Bauen und bleiben aus, bis jemand sie holt.
 */
export const DEFAULT_MARKINGS: Markings = {
  diamonds: true,
  headString: true,
  spots: true,
  guides: true,
  breakBox: false,
  rackOutline: false,
  grid: false,
}

export interface Settings {
  id: 'settings'
  activePlayerId: string | null
  clothColor: string
  railColor: string
  /** 'landscape' = Laengsachse waagerecht. */
  orientation: 'landscape' | 'portrait'
  snapToGrid: boolean
  snapStep: number
  /** Was auf dem Tuch zu sehen ist. */
  markings: Markings
  defaultThresholds: Thresholds
  defaultTargetRadius: number
  /** Version der zuletzt eingespielten Uebungssammlung. */
  seededVersion: number
  /** Version des zuletzt angewandten Farbschemas. */
  themeVersion: number
  /** Version der Tempo-Skala - siehe SPEED_SCALE_VERSION. */
  speedScaleVersion: number
}
