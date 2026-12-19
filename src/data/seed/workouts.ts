/**
 * Die mitgelieferten Workouts.
 *
 * Sie stehen nur hier im Code und nie in der Datenbank. Damit erreicht jede
 * Aenderung ein Geraet mit dem naechsten Update, ohne SEED_VERSION und ohne
 * Regel beim Einspielen; in Sicherungen tauchen sie nicht auf, und "Alles
 * loeschen" laesst sie stehen. In der App sind sie nur zu starten, nicht zu
 * bearbeiten - geaendert wird hier.
 *
 * Die Reihenfolge dieser Liste ist die Reihenfolge auf der Seite. Die Teile
 * des Spieler-Faehigkeits-Aufbaus (SFA) bauen aufeinander auf.
 *
 * Eine Uebung wird ueber ihren Slug eingetragen (siehe stufe-a.ts bis
 * stufe-c.ts); die Kennung in der Datenbank ist "builtin-" davor.
 *
 * Ein SFA-Teil fuehrt statt einer losen Liste seine zehn Uebungen mit
 * Nummer und Zielwert (`sfa`); jede besteht aus einer oder zwei
 * Teiluebungen. Die Liste zum Durchspielen ergibt sich daraus, Teil fuer
 * Teil. Die Teiluebungen muessen Treffer zaehlen (Wertungsart `count`),
 * sonst gaebe es nichts, woran der Zielwert misst. Gerechnet wird in
 * domain/sfa.ts.
 */

import type { SfaLevel, SfaLevelNr } from '@/domain/sfa'
import type { Workout } from '@/domain/types'

/**
 * Gruppe auf der Seite. `null` und 'technik' stehen unter "Weitere
 * Workouts", die Technik-Level dort in einer eigenen Reihe.
 */
export type WorkoutGroup = 'sfa' | 'technik' | null

export interface BuiltinWorkout extends Workout {
  group: WorkoutGroup
  /** Nur bei den SFA-Teilen: die zehn Uebungen mit Zielwert. */
  sfa?: SfaLevel
}

interface SfaExerciseSpec {
  /** 1 bis 10. */
  nr: number
  name: string
  /** Schnitt an Treffern je Durchgang fuer 100 Prozent. */
  target: number
  /** Eine oder zwei Teiluebungen, je mit 3 oder 5 Durchgaengen. */
  parts: { drill: string; attempts: number }[]
}

interface WorkoutSpec {
  /** Teil der Kennung, nie aendern: Einheiten merken sich die Kennung. */
  slug: string
  name: string
  /** Darf mehrere Absaetze haben (Leerzeile dazwischen). */
  description: string
  group: WorkoutGroup
  /** Uebungen in dieser Reihenfolge, je mit der Zahl der Versuche (1 bis 100). */
  drills: { drill: string; attempts: number }[]
  /** Nur bei SFA-Teilen; dann bleibt `drills` leer. */
  sfa?: { level: SfaLevelNr; exercises: SfaExerciseSpec[] }
}

const SPECS: WorkoutSpec[] = [
  {
    slug: 'sfa-0',
    name: 'SFA-Teil 0',
    description: '',
    group: 'sfa',
    drills: [],
    sfa: {
      level: 0,
      exercises: [
        {
          nr: 1,
          name: 'Geschwindigkeits-Kontrolle',
          target: 3,
          parts: [{ drill: 'tempo-vier-felder', attempts: 5 }],
        },
        {
          nr: 2,
          name: 'Geschwindigkeits-Kontrolle vom Kopffeld',
          target: 2,
          parts: [{ drill: 'tempo-kopffeld', attempts: 4 }],
        },
        {
          nr: 3,
          name: 'Winkel-Bälle',
          target: 3,
          parts: [{ drill: 'winkel-baelle', attempts: 3 }],
        },
        {
          nr: 4,
          name: 'Nachlauf-Wirkung',
          target: 9,
          parts: [{ drill: 'nachlauf-wirkung', attempts: 3 }],
        },
        {
          nr: 5,
          name: 'Rücklauf-Wirkung',
          target: 7,
          parts: [{ drill: 'ruecklauf-wirkung', attempts: 3 }],
        },
        {
          nr: 6,
          name: 'Kleiner Positionsbereich',
          // Zwei Teile, zusammen gewertet: das Buch nimmt den Schnitt aus
          // allen sechs Durchgaengen mal 25,00 - das ist 100 / 4. Jeder
          // Teil hat seinen eigenen Hoechstwert (3 und 9 Punkte je
          // Durchgang), zusammen also hoechstens 6,0 im Schnitt: 150 %.
          target: 4,
          parts: [
            { drill: 'kleiner-positionsbereich', attempts: 3 },
            { drill: 'positionsbereich-endlos', attempts: 3 },
          ],
        },
        {
          nr: 7,
          name: 'Großer Positionsbereich',
          // Zwei Teile, zusammen gewertet wie Uebung 6: die sechs Durchgaenge
          // gemittelt, mal 20,00 - das ist 100 / 5. Teil a allein haette 4,0
          // von 6, Teil b 6,0 von 9; im Schnitt hoechstens 7,5: 150 %.
          target: 5,
          parts: [
            { drill: 'grosser-positionsbereich', attempts: 3 },
            { drill: 'grosser-positionsbereich-endlos', attempts: 3 },
          ],
        },
        {
          nr: 8,
          name: 'Press-Bande',
          // 3,0 von 4 Punkten je Durchgang sind 100 % (Faktor 33,33),
          // hoechstens 4,0: 133 %.
          target: 3,
          parts: [{ drill: 'press-bande', attempts: 3 }],
        },
        {
          nr: 9,
          name: 'Standardbälle',
          // Fuenf Aufbauten, jeder ein Teil mit einem Durchgang zu drei
          // Stoessen. Alle Treffer durch 5 ist der Schnitt; 2,0 von 3 sind
          // 100 % (Faktor 50,00), hoechstens 3,0: 150 %.
          target: 2,
          parts: [1, 2, 3, 4, 5].map((n) => ({ drill: `standardball-${n}`, attempts: 1 })),
        },
        {
          nr: 10,
          name: '8-Ball-Situation',
          // 3,0 von 6 Punkten je Durchgang sind 100 % (Faktor 33,33),
          // hoechstens 6,0: 200 %.
          target: 3,
          parts: [{ drill: 'acht-ball-situation', attempts: 3 }],
        },
      ],
    },
  },
  {
    slug: 'sfa-1',
    name: 'SFA-Teil 1',
    description: '',
    group: 'sfa',
    drills: [],
    sfa: {
      level: 1,
      exercises: [
        {
          nr: 1,
          name: 'Stoß-Geschwindigkeit 1–4',
          // Im Buch 3,33 mit dem Faktor 30,00: 10 von 12 Punkten in drei
          // Durchgaengen sind 100 %, vier Punkte je Durchgang 120 %.
          target: 10 / 3,
          parts: [{ drill: 'tempo-eins-bis-vier', attempts: 3 }],
        },
        {
          nr: 2,
          name: 'Stoß-Geradlinigkeit',
          // Im Buch 2,50 mit dem Faktor 40,00; vier Durchgaenge, hoechstens 3-3-3-3.
          target: 2.5,
          parts: [{ drill: 'stoss-geradlinigkeit', attempts: 4 }],
        },
        {
          nr: 3,
          // Im Buch heisst sie wie Uebung 04 von Teil 0; die Uebung selbst
          // traegt deshalb einen eigenen Namen.
          name: 'Nachlauf-Wirkung',
          // Im Buch 11,00 mit dem Faktor 9,10; hoechstens 12 Punkte, 109 %.
          target: 11,
          parts: [{ drill: 'nachlauf-ecke', attempts: 3 }],
        },
        {
          nr: 4,
          // Wie bei Uebung 03: den Namen traegt schon Uebung 05 von Teil 0.
          name: 'Rücklauf-Wirkung',
          // Im Buch 10,00 mit dem Faktor 10,00; hoechstens 12 Punkte, 120 %.
          // Die Zahl der Durchgaenge nennt das Bild nicht; drei wie bei 03.
          target: 10,
          parts: [{ drill: 'ruecklauf-bande', attempts: 3 }],
        },
        {
          nr: 5,
          name: 'Kleiner Positionsbereich',
          // Zwei Teile, zusammen gewertet wie Uebung 6 von Teil 0: die sechs
          // Durchgaenge gemittelt, mal 30,00. Beide Teile haben 3,33 von 5
          // im Buch, zusammen also auch: hoechstens 150 %.
          target: 10 / 3,
          parts: [
            { drill: 'kleiner-positionsbereich-1', attempts: 3 },
            { drill: 'kleiner-positionsbereich-2', attempts: 3 },
          ],
        },
        {
          nr: 6,
          name: 'Großer Positionsbereich',
          // Zwei Teile, zusammen gewertet: die Summe der sechs Durchgaenge
          // durch 6, mal 30,00. Beide Teile haben 3,33 von 6 im Buch,
          // hoechstens also 180 %.
          target: 10 / 3,
          parts: [
            { drill: 'grosser-positionsbereich-1', attempts: 3 },
            { drill: 'grosser-positionsbereich-2', attempts: 3 },
          ],
        },
        {
          nr: 7,
          name: 'Bälle Press Bande',
          // Zwei Teile, zusammen gewertet: die Summe der sechs Durchgaenge
          // durch 6, mal 25,00 - das ist 100 / 4. Teil a allein haette 3,00
          // von 6, Teil b 5,00 von 10; im Schnitt hoechstens 8,0: 200 %.
          target: 4,
          parts: [
            { drill: 'press-bande-1', attempts: 3 },
            { drill: 'press-bande-2', attempts: 3 },
          ],
        },
        {
          nr: 8,
          name: 'Endlos-Positionsübung',
          // Im Buch 4,50 von 9 mit dem Faktor 22,22, hoechstens 200 %.
          target: 4.5,
          parts: [{ drill: 'endlos-positionsuebung', attempts: 3 }],
        },
        {
          nr: 9,
          name: 'Standardbälle',
          // Fuenf Aufbauten, jeder ein Teil mit einem Durchgang zu drei
          // Stoessen. Alle Treffer durch 5 ist der Schnitt; 2,0 von 3 sind
          // 100 % (Faktor 50,00), hoechstens 3,0: 150 %.
          target: 2,
          parts: [
            'langer-gerader-ball',
            'langer-winkliger-ball',
            'kugel-vor-langer-bande',
            'kugel-vor-mitteltasche',
            'kugel-vor-kurzer-bande',
          ].map((drill) => ({ drill, attempts: 1 })),
        },
        {
          nr: 10,
          name: '9-Ball-Situation',
          // Im Buch 4,50 von 9 mit dem Faktor 22,22, hoechstens 200 %.
          target: 4.5,
          parts: [{ drill: 'neun-ball-situation', attempts: 3 }],
        },
      ],
    },
  },
  {
    slug: 'sfa-2',
    name: 'SFA-Teil 2',
    description: '',
    group: 'sfa',
    drills: [],
    sfa: {
      level: 2,
      exercises: [
        {
          nr: 1,
          name: 'Stoß-Geschwindigkeit 1–4',
          // Dieselbe Uebung wie in SFA-Teil 1, im Buch nur mit anderem
          // Sollwert: 4,0 mit dem Faktor 25,00, also alle vier Kugeln je
          // Durchgang fuer 100 %. Drei Durchgaenge wie in Teil 1.
          target: 4,
          parts: [{ drill: 'tempo-eins-bis-vier', attempts: 3 }],
        },
        {
          nr: 2,
          name: 'Stoß-Geradlinigkeit Speed 3',
          // Im Buch 1,50 mit dem Faktor 66,67; vier Durchgaenge, hoechstens
          // 3-3-3-3, also bis 200 %.
          target: 1.5,
          parts: [{ drill: 'stoss-geradlinigkeit-speed-3', attempts: 4 }],
        },
        {
          nr: 3,
          // Im Buch "Nachlauf-Wirkung" wie Uebung 03 von Teil 1; 10,00 mit
          // dem Faktor 10,00, hoechstens 12 Punkte, also bis 120 %.
          name: 'Nachlauf-Wirkung',
          target: 10,
          parts: [{ drill: 'nachlauf-tasche', attempts: 3 }],
        },
        {
          nr: 4,
          // Im Buch "Ruecklauf-Wirkung" wie Uebung 04 von Teil 1; 10,00 mit
          // dem Faktor 10,00, hoechstens 12 Punkte, also bis 120 %.
          name: 'Rücklauf-Wirkung',
          target: 10,
          parts: [{ drill: 'ruecklauf-zone', attempts: 3 }],
        },
        {
          nr: 5,
          name: 'Kleiner Positionsbereich',
          // Zwei Teile, zusammen gewertet wie in Teil 0 und 1. Beide haben im
          // Buch 6,00 von 10 mit dem Faktor 16,67, zusammen also auch:
          // hoechstens 167 %.
          target: 6,
          parts: [
            { drill: 'kleiner-positionsbereich-3', attempts: 3 },
            { drill: 'kleiner-positionsbereich-4', attempts: 3 },
          ],
        },
        {
          nr: 6,
          // Zwei Teile, zusammen gewertet wie Uebung 05. Beide haben im Buch
          // 5,50 von 10 mit dem Faktor 18,18, zusammen also auch: hoechstens
          // 182 %.
          name: 'Großer Positionsbereich',
          target: 5.5,
          parts: [
            { drill: 'grosser-positionsbereich-3', attempts: 3 },
            { drill: 'grosser-positionsbereich-4', attempts: 3 },
          ],
        },
        {
          nr: 7,
          // Zwei Teile, zusammen gewertet: die Summe der sechs Durchgaenge
          // durch 6, mal 30,00. Teil a (im Buch "7.a") hat hoechstens 5,
          // Teil b hoechstens 6 Punkte, im Schnitt also 5,5: 165 %.
          name: 'Bälle Press Bande',
          target: 10 / 3,
          parts: [
            { drill: 'press-bande-4', attempts: 3 },
            { drill: 'press-bande-3', attempts: 3 },
          ],
        },
        {
          nr: 8,
          // Im Buch 7,00 von 15 mit dem Faktor 14,29, hoechstens 214 %.
          name: 'Endlos-Übung',
          target: 7,
          parts: [{ drill: 'endlos-uebung', attempts: 3 }],
        },
        {
          nr: 9,
          name: 'Standardpositionsbälle',
          // Fuenf Aufbauten, jeder ein Teil mit einem Durchgang zu drei
          // Stoessen, wie die Standardbaelle von Teil 0 und 1. 2,0 von 3 sind
          // 100 % (Faktor 50,00), hoechstens 3,0: 150 %.
          target: 2,
          parts: [1, 2, 3, 4, 5].map((n) => ({ drill: `standardpositionsball-${n}`, attempts: 1 })),
        },
        {
          nr: 10,
          name: '9-Ball-Situation',
          // Im Buch 6,00 von 9 mit dem Faktor 16,67, hoechstens 150 %.
          target: 6,
          parts: [{ drill: 'neun-ball-situation-2', attempts: 3 }],
        },
      ],
    },
  },
  {
    slug: 'sfa-3',
    name: 'SFA-Teil 3',
    description: '',
    group: 'sfa',
    drills: [],
    sfa: {
      level: 3,
      exercises: [
        {
          nr: 1,
          name: 'Stoß-Geradlinigkeit Speed 4',
          // Im Buch 1,50 mit dem Faktor 66,67; vier Durchgaenge, hoechstens
          // 3-3-3-3, also bis 200 %.
          target: 1.5,
          parts: [{ drill: 'stoss-geradlinigkeit-speed-4', attempts: 4 }],
        },
        {
          nr: 2,
          // Im Buch "Draw-Drill"; 10,00 mit dem Faktor 10,00, hoechstens 12
          // Punkte, also bis 120 %.
          name: 'Rückläufer',
          target: 10,
          parts: [{ drill: 'ruecklaeufer', attempts: 3 }],
        },
        {
          nr: 3,
          name: 'Kleiner Positionsbereich',
          // Zwei Teile, zusammen gewertet: die Summe der sechs Durchgaenge
          // durch 6, mal 10,00. Beide haben im Buch 10,00 von 15 ("3a. Small
          // Position Drill 5", "3b. ... 6"), zusammen also hoechstens 150 %.
          target: 10,
          parts: [
            { drill: 'kleiner-positionsbereich-5', attempts: 3 },
            { drill: 'kleiner-positionsbereich-6', attempts: 3 },
          ],
        },
        {
          nr: 4,
          name: 'Großer Positionsbereich',
          // Zwei Teile, zusammen gewertet: die Summe der sechs Durchgaenge
          // durch 6, mal 10,00. Beide haben im Buch 10,00 von 15 ("4a. Big
          // Position Drill 5", "4b. ... 6"), zusammen also hoechstens 150 %.
          target: 10,
          parts: [
            { drill: 'grosser-positionsbereich-5', attempts: 3 },
            { drill: 'grosser-positionsbereich-6', attempts: 3 },
          ],
        },
        {
          nr: 5,
          name: 'Winkel-Bälle',
          // Im Buch "5a. Angle Drill 1" und "5b. Angle Drill 2", zusammen
          // gewertet: 3,00 mit dem Faktor 33,33, hoechstens 5,5 im Schnitt
          // (7 in Teil a, 4 in Teil b), also 183 %: die Summe der sechs
          // Durchgaenge durch 6.
          target: 3,
          parts: [
            { drill: 'winkel-reihe-1', attempts: 3 },
            { drill: 'winkel-kreuz', attempts: 3 },
          ],
        },
        {
          nr: 6,
          name: 'Lange Bälle',
          // Im Buch "6a. Long Shot Drill 1" und "6b. Long Shot Drill 2",
          // zusammen gewertet: 4,00 mit dem Faktor 25,00, hoechstens 10 im
          // Schnitt (15 in Teil a, 5 in Teil b), also 250 %: die Summe der
          // sechs Durchgaenge durch 6.
          target: 4,
          parts: [
            { drill: 'lange-baelle-1', attempts: 3 },
            { drill: 'lange-baelle-2', attempts: 3 },
          ],
        },
        {
          nr: 7,
          name: 'Spielsituationen',
          // Im Buch "7a. 9-Ball Situation 3" und "7b. 9-Ball Situation 4",
          // zusammen gewertet: 7,00 von 9 mit dem Faktor 14,29, hoechstens
          // 129 % - die Summe der sechs Durchgaenge durch 6.
          target: 7,
          parts: [
            { drill: 'neun-ball-situation-3', attempts: 3 },
            { drill: 'neun-ball-situation-4', attempts: 3 },
          ],
        },
        {
          nr: 8,
          name: 'Bandenbälle',
          // Im Buch "8. Bank Shot Drill": 4,00 von 8 mit dem Faktor 25,00,
          // hoechstens 200 %. Die Zahl der Aufnahmen nennt das Buch hier
          // nicht; drei wie bei allen anderen Uebungen des Teils.
          target: 4,
          parts: [{ drill: 'bandenbaelle', attempts: 3 }],
        },
        {
          nr: 9,
          name: 'Standardpositionsbälle',
          // Dieselben fuenf Aufbauten wie in Teil 2, je ein Durchgang zu drei
          // Stoessen. Hier verlangt das Buch alle drei: 3,0 mit dem Faktor
          // 33,33, hoechstens 100 %.
          target: 3,
          parts: [1, 2, 3, 4, 5].map((n) => ({ drill: `standardpositionsball-${n}`, attempts: 1 })),
        },
        {
          nr: 10,
          name: 'Press-Bande',
          // Im Buch "10a. Frozen Rail 5" und "10b. Frozen Rail 6", zusammen
          // gewertet: 10,00 im Schnitt mit dem Faktor 10,0, hoechstens 15 -
          // also 150 %. Die Summe der sechs Durchgaenge durch 6.
          target: 10,
          parts: [
            { drill: 'press-bande-5', attempts: 3 },
            { drill: 'press-bande-6', attempts: 3 },
          ],
        },
      ],
    },
  },
  {
    slug: 'referenz-linien',
    name: 'Referenz-Linien',
    description: '',
    group: null,
    // Die drei Referenzlinien nach Ralph Eckert, Linie 1 an die kurze und an
    // die lange Bande (Uebung 1.0 und 1.1), je drei Durchgaenge.
    drills: [
      { drill: 'referenzlinie-1-kurze-bande', attempts: 3 },
      { drill: 'referenzlinie-1-lange-bande', attempts: 3 },
      { drill: 'referenzlinie-2-kopfpunkt-fusspunkt', attempts: 3 },
      { drill: 'referenzlinie-3-45-grad', attempts: 3 },
    ],
  },
  {
    slug: 'banden-systeme',
    name: 'Banden-Systeme',
    description: '',
    group: null,
    // Spot on the Wall mit 1, 2 und 3 Banden, von leicht nach schwer, je
    // fuenf Durchgaenge zu fuenf Stoessen. Uebung 2.0: Mal-System kurze
    // Bande, erst in die Ecke, dann in die Mitteltasche, je fuenf Durchgaenge.
    drills: [
      ...[1, 2, 3].map((n) => ({ drill: `spot-on-the-wall-${n}`, attempts: 5 })),
      { drill: 'mal-system-kurze-bande-ecke', attempts: 5 },
      { drill: 'mal-system-kurze-bande-mitteltasche', attempts: 5 },
    ],
  },
  {
    slug: 'safe-sicherheitsspiel',
    name: 'Safe-Sicherheitsspiel',
    description: '',
    group: null,
    // Uebung 1.0: Safe hinter die 9, Uebung 2.0: Safe ueber drei Banden, je
    // drei Durchgaenge zu fuenf Stoessen. Uebung 3.0: Safe-Endlos, Bande gegen
    // Bande, drei Durchgaenge bis zum ersten Fehlstoss.
    drills: [
      { drill: 'safe-hinter-die-9', attempts: 3 },
      { drill: 'safe-ueber-drei-banden', attempts: 3 },
      { drill: 'safe-endlos-bande-gegen-bande', attempts: 3 },
      // Uebung 4.0 bis 8.0: nach dem PDF "BU Exam VI - Safety Challenge",
      // Nr. 1 bis 5, je drei Durchgaenge zu fuenf Stoessen.
      { drill: 'safe-stoppen-und-verstecken', attempts: 3 },
      { drill: 'safe-drei-banden-zwei-wege', attempts: 3 },
      { drill: 'safe-anrollen-und-anschmiegen', attempts: 3 },
      { drill: 'safe-gleicher-abstand-sperrkugeln', attempts: 3 },
      { drill: 'safe-gleicher-abstand-banden', attempts: 3 },
      // Uebung 9.0 bis 13.0: Nr. 6 bis 10 aus demselben PDF.
      { drill: 'safe-gleicher-abstand-neun-dazwischen', attempts: 3 },
      { drill: 'safe-gleicher-abstand-selbst-versteckt', attempts: 3 },
      { drill: 'safe-kurze-bruecke-halbvoll', attempts: 3 },
      { drill: 'safe-kurze-bruecke-voll', attempts: 3 },
      { drill: 'safe-kurze-bruecke-eingeklemmt', attempts: 3 },
      // Uebung 14.0 bis 18.0: Nr. 11 bis 15 aus demselben PDF.
      { drill: 'safe-auseinander-lange-bande', attempts: 3 },
      { drill: 'safe-in-die-sperrkugeln', attempts: 3 },
      { drill: 'safe-duenn-verstecken', attempts: 3 },
      { drill: 'safe-lang-natuerlicher-winkel', attempts: 3 },
      { drill: 'safe-lang-innerer-effet', attempts: 3 },
      // Uebung 19.0 bis 23.0: Nr. 16 bis 20 aus demselben PDF.
      { drill: 'safe-kick-und-stehen-bleiben', attempts: 3 },
      { drill: 'safe-ruecklaeufer-verstecken', attempts: 3 },
      { drill: 'safe-stopp-zwei-banden', attempts: 3 },
      { drill: 'safe-erst-bande-dann-duenn', attempts: 3 },
      { drill: 'safe-bande-kugel-bande', attempts: 3 },
    ],
  },
  {
    slug: 'technik-level-0',
    name: 'Technik-Level 0',
    description: '',
    group: 'technik',
    // Uebung 1.0: Winkel-Staffel, drei Durchgaenge wie die Winkel-Baelle.
    // Uebung 2.0: Reihenfolge und Taschen-Ansage, ebenfalls drei. Uebung
    // 3.0: Positionsuebung, die 9 versenken und den Weissen durch acht Luecken
    // laufen lassen, drei Durchgaenge zu acht Stoessen. Uebung 4.0:
    // Positionsuebung Nach- und Ruecklaeufer, Teil a und b, je drei
    // Durchgaenge zu sieben Stoessen. Uebung 5.0: Positionsuebung Winkel,
    // Teil a und b, je drei Durchgaenge zu fuenf Stoessen. Uebung 6.0:
    // Halbkreis Mitteltasche, Teil a und b, je drei Durchgaenge. Uebung 7.0:
    // 2-Minuten-Challenge, drei Durchgaenge.
    drills: [
      { drill: 'winkel-staffel', attempts: 3 },
      { drill: 'taschen-ansage', attempts: 3 },
      { drill: 'positionsuebung-luecken', attempts: 3 },
      { drill: 'nach-rueck-laeufer-a', attempts: 3 },
      { drill: 'nach-rueck-laeufer-b', attempts: 3 },
      { drill: 'positionsuebung-winkel-a', attempts: 3 },
      { drill: 'positionsuebung-winkel-b', attempts: 3 },
      { drill: 'halbkreis-mitteltasche-a', attempts: 3 },
      { drill: 'halbkreis-mitteltasche-b', attempts: 3 },
      { drill: 'zwei-minuten-challenge', attempts: 3 },
    ],
  },
  {
    slug: 'technik-level-1',
    name: 'Technik-Level 1',
    description: '',
    group: 'technik',
    // Uebung 1.0 bis 4.0: die Vier Amigos, je drei Durchgaenge. Uebung 5.0:
    // die Standard-Position, acht Drills mit je einem Durchgang zu 7 Stoessen.
    // Uebung 6.0: 4x4 Kugeln versenken, drei Durchgaenge zu 16 Stoessen.
    // Uebung 7.0: 6-Kugeln-Positionsuebung 1, drei Durchgaenge zu hoechstens
    // 6 Kugeln. Uebung 8.0: Treffsicherheit fuer Einsteiger II, ein Durchgang
    // zu 20 Stoessen. Uebung 9.0: Endlos-Position im kleinen Bereich, drei
    // Durchgaenge zu hoechstens 9 Kugeln.
    drills: [
      { drill: 'stoppball', attempts: 3 },
      { drill: 'austauschball', attempts: 3 },
      { drill: 'zugball', attempts: 3 },
      { drill: 'nachlaeufer', attempts: 3 },
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ drill: `standard-position-${n}`, attempts: 1 })),
      { drill: 'vier-mal-vier', attempts: 3 },
      { drill: 'sechs-kugeln-position-1', attempts: 3 },
      { drill: 'treffsicherheit-2', attempts: 1 },
      { drill: 'endlos-kleiner-bereich', attempts: 3 },
    ],
  },
  {
    slug: 'technik-level-2',
    name: 'Technik-Level 2',
    description: '',
    group: 'technik',
    // Uebung 1.0: Geradlinigkeit und Fokussierung 1, fuenf Durchgaenge zu
    // hoechstens 15 Kugeln - das Buch verlangt fuenf Aufnahmen. Uebung 2.0:
    // Winkelball und Fokussierung 1, fuenf Durchgaenge zu hoechstens 10.
    // Uebung 3.0: Alternative 9-Ball-Uebung, fuenf Durchgaenge zu hoechstens 9.
    // Uebung 4.0: Endlos Press Bande, fuenf Durchgaenge zu hoechstens 12.
    // Uebung 5.0: Standardpositionen fuer Fortgeschrittene, acht Drills mit
    // je einem Durchgang zu 10 Stoessen. Uebung 6.0: Spielball-Richtungs-
    // uebung 1, fuenf Durchgaenge zu sieben Stoessen. Uebung 7.0: Spielball-
    // Richtungsuebung 2, fuenf Durchgaenge zu fuenf Stoessen.
    drills: [
      { drill: 'geradlinigkeit-fokussierung-1', attempts: 5 },
      { drill: 'winkel-fokussierung-1', attempts: 5 },
      { drill: 'alternative-neun-ball-situation', attempts: 5 },
      { drill: 'endlos-press-bande', attempts: 5 },
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ drill: `standardposition-fortgeschritten-${n}`, attempts: 1 })),
      { drill: 'spielball-richtung-1', attempts: 5 },
      { drill: 'spielball-richtung-2', attempts: 5 },
    ],
  },
  {
    slug: 'technik-level-3',
    name: 'Technik-Level 3',
    description: '',
    group: 'technik',
    // Uebung 1.0: Zugball-Dosierung, fuenf Durchgaenge zu sechs Stoessen wie
    // die Uebungen von Level 2 - das Buch nennt keine Zahl. Uebung 2.0: Ueber
    // die Bande, fuenf Durchgaenge zu bis zu 20 Stoessen. Uebung 3.0: die
    // Standardpositionen fuer Fortgeschrittene aus Level 2 noch einmal, acht
    // Drills mit je einem Durchgang zu 10 Stoessen - das Buch fuehrt sie hier
    // als Kontrolle etwa einmal im Monat.
    drills: [
      { drill: 'zugball-dosierung', attempts: 5 },
      { drill: 'ueber-die-bande', attempts: 5 },
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ drill: `standardposition-fortgeschritten-${n}`, attempts: 1 })),
    ],
  },
]

/** Ueberschrift und Unterzeile der Gruppe auf der Seite. */
export const WORKOUT_GROUPS: Record<'sfa', { title: string; sub: string }> = {
  sfa: {
    title: 'SFA – Spieler-Fähigkeits-Aufbau',
    sub: 'Vier Teile, die aufeinander aufbauen – der Reihe nach spielen.',
  },
}

function sfaLevel(spec: NonNullable<WorkoutSpec['sfa']>): SfaLevel {
  return {
    level: spec.level,
    exercises: [...spec.exercises]
      .sort((a, b) => a.nr - b.nr)
      .map((e) => ({
        nr: e.nr,
        name: e.name,
        target: e.target,
        parts: e.parts.map((p) => ({ shotId: `builtin-${p.drill}`, attempts: p.attempts })),
      })),
  }
}

export const BUILTIN_WORKOUTS: readonly BuiltinWorkout[] = SPECS.map((spec) => {
  const sfa = spec.sfa ? sfaLevel(spec.sfa) : undefined
  return {
    id: `builtin-workout-${spec.slug}`,
    name: spec.name,
    description: spec.description,
    group: spec.group,
    ...(sfa ? { sfa } : {}),
    entries: sfa
      ? sfa.exercises.flatMap((e) => e.parts)
      : spec.drills.map((d) => ({ shotId: `builtin-${d.drill}`, attempts: d.attempts })),
    createdAt: 0,
    updatedAt: 0,
  }
})

const BY_ID = new Map(BUILTIN_WORKOUTS.map((w) => [w.id, w]))

export function builtinWorkout(id: string): BuiltinWorkout | undefined {
  return BY_ID.get(id)
}

export function isBuiltinWorkout(id: string): boolean {
  return BY_ID.has(id)
}

/** Die SFA-Angaben eines Workouts, oder undefined bei allen anderen. */
export function sfaOf(id: string | undefined): SfaLevel | undefined {
  return id ? BY_ID.get(id)?.sfa : undefined
}
