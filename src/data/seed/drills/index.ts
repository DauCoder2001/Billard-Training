/**
 * Die mitgelieferte Uebungssammlung.
 *
 * Eine Datei je Stufe (stufe-a.ts bis stufe-c.ts), hier zusammengefuehrt.
 * Die Reihenfolge innerhalb dieser Liste ist ohne Bedeutung: die Sammlung
 * sortiert selbst, und der Fingerabdruck einer Uebung haengt nur an ihr
 * selbst, nicht an ihrem Platz.
 *
 * Stufe D steht noch nicht hier. Sprung- und Masseschlaege kennt das
 * Datenmodell nicht: es fehlen die Stossarten und die Angabe, dass ein Ball
 * durch die Luft fliegt (Konzept 3.6).
 */

import { AUFBAUTEN, buildLayout } from './aufbau'
import { buildDrill } from './build'
import type { DrillSpec } from './build'
import { STUFE_A } from './stufe-a'
import { STUFE_B } from './stufe-b'
import { STUFE_C } from './stufe-c'
import { seedStamp } from '@/domain/seedStamp'
import type { Shot } from '@/domain/types'

const SPECS: DrillSpec[] = [...STUFE_A, ...STUFE_B, ...STUFE_C]

/**
 * Die Beschreibungen selbst, fuer Pruefungen.
 *
 * Nicht alles, was eine Beschreibung sagt, ist der fertigen Uebung noch
 * anzusehen: aus `cueAfter` wird eine Zielzone wie jede andere, und `since`
 * steht in keinem Shot. Beides gehoert geprueft, also muss es lesbar sein.
 */
export const SEED_SPECS: readonly DrillSpec[] = SPECS

/** Die Kennungen der Uebungen mit festem Aufbau (aufbau.ts). */
export const LAYOUT_IDS: ReadonlySet<string> = new Set(AUFBAUTEN.map((s) => `builtin-${s.slug}`))

let cache: Shot[] | null = null
let byId: Map<string, Shot> | null = null

/**
 * Die Uebungen. Werden einmal berechnet und danach wiederverwendet.
 *
 * Jede traegt den Stand ihrer Vorlage mit: daran erkennt die App spaeter,
 * ob eine uebernommene Fassung von einer aelteren Vorlage abstammt.
 */
export function seedShots(): Shot[] {
  if (!cache) {
    cache = [...SPECS.map(buildDrill), ...AUFBAUTEN.map(buildLayout)].map((s) => ({
      ...s,
      seedStamp: seedStamp(s),
    }))
  }
  return cache
}

/** Die heutige Vorlage zu einer Id - oder nichts, wenn es keine gibt. */
export function seedShotById(id: string): Shot | undefined {
  if (!byId) byId = new Map(seedShots().map((s) => [s.id, s]))
  return byId.get(id)
}

/**
 * Uebungen, die es einmal gab und die nicht mehr mitgeliefert werden.
 *
 * Eine Uebung aus der Sammlung zu nehmen genuegt nicht: wer sie schon
 * eingespielt hat, behaelt sie fuer immer, denn die Einspielung schreibt nur
 * und loescht nie. Was hier steht, wird beim naechsten Start entfernt -
 * aber nur, solange es die unberuehrte Vorlage ist (`migrateRetired` in
 * bootstrap.ts).
 *
 * Mit dem Grund, warum sie ging: die Liste ist auch eine Begruendung.
 */
export const RETIRED_IDS: Readonly<Record<string, string>> = {
  // 0.18.1: Spiegelbilder ihrer Gegenstuecke. Dasselbe Bild, an der
  // Mittellinie gespiegelt - als eigene Uebung blaehen sie die Sammlung auf,
  // ohne etwas Neues zu zeigen. Der Satz steht jetzt im Hinweis des
  // Originals (ANDERE_SEITE in build.ts).
  'builtin-schnitt-10-links': 'Spiegelbild von Schnittball 10 Grad (0.18.1)',
  'builtin-schnitt-20-links': 'Spiegelbild von Schnittball 20 Grad (0.18.1)',
  'builtin-schnitt-15-links': 'Spiegelbild von Schnittball 15 Grad (0.18.1)',
  'builtin-schnitt-30-links': 'Spiegelbild von Schnittball 30 Grad (0.18.1)',
  // 0.18.2: "Durch die enge Luecke" war "Durch die Luecke" mit einem engeren
  // Tor - gleicher Objektball, gleiche Tasche, gleicher Winkel. Ein Regler,
  // keine zweite Uebung. Die Variante steht jetzt im Hinweis des Originals.
  'builtin-luecke-eng': 'Engere Fassung von Durch die Lücke (0.18.2)',
  // 0.18.3: Der Aufbau war das Spiegelbild von "Seiteneffet links" bis auf
  // die vierte Nachkommastelle, das Effet eingeschlossen. Nur die Zielzone
  // lag woanders - 30,81 Zoll neben dem Spiegelbild der anderen, also konnte
  // hoechstens eine von beiden stimmen. Die verbliebene heisst jetzt
  // "Seiteneffet ueber die Bande" und nennt die andere Seite im Hinweis.
  'builtin-seiteneffet-rechts': 'Spiegelbild von Seiteneffet links (0.18.3)',
  // 0.44.0: Derselbe gerade Rueckzieher in die Ecke wie "Rückzieher 55 cm" -
  // gleiches Effet (-0,7), gleiches Tempo, Objektkugel 5 Zoll daneben, die
  // Weisse kommt 23 statt 21,65 Zoll zurueck. Zwei Namen fuer einen Stoss.
  'builtin-rueckzieher-kurz': 'Doppel von Rückzieher 55 cm (0.44.0)',
  // 0.128.0: Auf Wunsch des Nutzers aus Sammlung und Workout Referenz-Linien
  // genommen; Linie 1 bleibt an der langen Bande.
  'builtin-referenzlinie-1-kurze-bande': 'Referenzlinie 1 an die kurze Bande (0.128.0)',
  // 0.131.0: Auf Wunsch des Nutzers die ganze Familie Mitteltasche entfernt.
  'builtin-mitteltasche-gerade': 'Mitteltasche gerade (0.131.0)',
  'builtin-mitteltasche-weit': 'Mitteltasche aus der Entfernung (0.131.0)',
  'builtin-mitteltasche-schnitt': 'Mitteltasche im Schnitt (0.131.0)',
}

/**
 * Die Uebungen, die nach `version` dazugekommen sind.
 *
 * Das Gegenstueck zur Regel "ein geloeschter Stoss bleibt geloescht": wer
 * schon einmal eingespielt hat, bekommt sonst keine neue Uebung mehr, denn
 * eine neue und eine geloeschte fehlen beide im Bestand. Die Angabe `since`
 * in der Beschreibung unterscheidet die zwei Faelle (seedUpdates in
 * bootstrap.ts).
 */
export function seedIdsSince(version: number): Set<string> {
  return new Set(
    [...SPECS, ...AUFBAUTEN]
      .filter((spec) => (spec.since ?? 1) > version)
      .map((spec) => `builtin-${spec.slug}`),
  )
}
