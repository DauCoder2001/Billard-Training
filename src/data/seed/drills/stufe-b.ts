/**
 * Stufe B - Kontrolle des Weissen und Winkel.
 *
 * Der Ball fallen zu lassen genuegt nicht mehr: hier zaehlt, wo der Weisse
 * danach liegen bleibt (Konzept 3.3). Drei der fuenf Uebungen haben eine
 * Zielzone; Bandenball und Kombination sind je ein eigenes Thema der Stufe.
 *
 * Die Schwierigkeiten ordnen sie im Band 4 bis 6 nach der gemessenen Guete
 * (je 250 Versuche, scripts/pooltool/bericht.md). Bis 0.19.2 trugen alle
 * sieben die 6, obwohl die Guete von 65 % bis 8 % reichte - Faktor acht.
 * Der Coach schlug sie damit gleich bereitwillig vor (coach.ts), und jede
 * hob das Rating gleich stark (skills.ts). Heute: Ball an der Bande 47 %
 * auf 4, Position in die Kitchen 24 %, Stop-Shot lang 21 % und Bandenball
 * Langbande 19 % auf 5, Kombination 8 % auf 6.
 *
 * Zwei sind mit 0.20.1 aus der Stufe gegangen, weil die Messung sie
 * ausserhalb des Bandes 4 bis 6 einordnete: Mitteltasche im Schnitt nach A
 * (88 % Guete, Schwierigkeit 3), Schnittball 45 Grad nach C (18 % Guete,
 * Schwierigkeit 7). Die Stufe hat damit fuenf Uebungen statt sieben, nutzt
 * ihr Band aber weiter aus - 4, 5 und 6 kommen alle vor.
 */

import type { DrillSpec } from './build'

export const STUFE_B: DrillSpec[] = [
  {
    slug: 'stop-lang',
    level: 'B',
    name: 'Stop-Shot lang',
    description: 'Derselbe gerade Ball, aber über die lange Diagonale.',
    // Auf der Diagonalen zur Ecke unten rechts: nur dort ist hinter dem
    // Geisterball noch Platz fuer einen langen geraden Stoss.
    object: { x: 76, y: 12.6 },
    pocket: 'br',
    cut: 0,
    dist: 55,
    zone: { x: 74, y: 13.6, r: 5 },
    // Die Zone ist der Geisterball: Der Weisse soll stehenbleiben. Der
    // Hinweis verlangte den Rueckwaertsdrall laengst, die Uebung schrieb
    // bis 0.19.1 mittig vor - gemessen 9,3 Zoll daneben. Mit -0,35 sind es
    // 3,2 (Nachrechnung vom 27.11.2026).
    spin: { x: 0, y: -0.35 },
    skills: ['stun', 'position'],
    shotType: 'cut',
    difficulty: 5,
    speed: 3,
    coachNotes:
      'Über die Distanz braucht die Weiße etwas Rückwärtsdrall, damit der Rolldrall bis zum Treffer aufgebraucht ist.',
  },
  {
    slug: 'bande-lang',
    level: 'B',
    name: 'Bandenball über die Langbande',
    description: 'Die Objektkugel geht über die obere Bande in die Ecke.',
    // Der Ball lag bis 0.20.0 auf (60 / 36). Dort ging die Uebung bei
    // fehlerfreiem Stoss nicht auf: Ihr Trefferfenster lag bei -0,19 bis
    // -0,02 Grad, die gezeichnete Ziellinie bei 0 Grad - also knapp
    // ausserhalb. Wer genau dorthin zielte, wohin die App zeigt, lochte
    // nie ein; die 19 % im Bericht waren Zufallstreffer der Streuung.
    //
    // Der Grund ist keine falsche Geometrie: Gespiegelt wird seit 0.19.1
    // richtig an der Umkehrlinie. Eine echte Bande spiegelt aber nur bei
    // einem bestimmten Einfallswinkel sauber. Gemessen am 30.11.2026 bei
    // 2,25 Tischlaengen, Fenstermitte je Lage des Objektballs:
    //
    //   y = 26 (24 Zoll vor der Bande), Einfall 61,3 Grad:  +0,140 Grad
    //   y = 30 (20 Zoll), 59,9 Grad:                        +0,045 Grad
    //   y = 32 (18 Zoll), 59,1 Grad:                         0,000 Grad
    //   y = 36 (14 Zoll), 57,4 Grad:                        -0,105 Grad
    //   y = 43 ( 7 Zoll), 54,2 Grad:                        -0,325 Grad
    //
    // Bei rund 59 Grad Einfall spiegelt diese Bande wirklich. Auf (60 / 32)
    // liegt die gezeichnete Linie deshalb genau in der Mitte ihres eigenen
    // Fensters. Die Lage des Balles in der Breite aendert daran fast
    // nichts (x von 48 bis 72 gemessen: -0,075 bis -0,115 Grad) - es ist
    // der Winkel, nicht die Stelle.
    object: { x: 60, y: 32 },
    pocket: 'br',
    cut: 0,
    dist: 24,
    bankRail: 'top',
    zone: null,
    skills: ['bank'],
    shotType: 'bank',
    difficulty: 5,
    speed: 2.25,
    coachNotes:
      'Die Bande spiegelt nur bei mittlerem Tempo und flachem Einfall sauber. Mehr Kraft lässt die Kugel kürzer herauskommen, weniger länger.',
  },
  {
    slug: 'kombination-zwei',
    level: 'B',
    name: 'Kombination aus zwei Kugeln',
    description: 'Die erste Kugel schiebt die zweite in die Ecke.',
    object: { x: 52, y: 30 },
    pocket: 'br',
    cut: 0,
    dist: 22,
    combo: { x: 72, y: 18 },
    zone: null,
    skills: ['combination'],
    shotType: 'combination',
    difficulty: 6,
    speed: 3,
    coachNotes:
      'Fehler verdoppeln sich bei jeder Berührung. Zuerst die Linie der zweiten Kugel festlegen, dann rückwärts denken.',
  },
  {
    slug: 'bandenball-fest',
    level: 'B',
    name: 'Kugel an der Bande',
    description: 'Die Objektkugel liegt dicht an der Langbande und muss im Schnitt entlang laufen.',
    // Bis 0.19.1 lag er auf 48,9 - weiter an der Bande, als eine Ballmitte
    // ueberhaupt kommt (48,875). Dort war die Uebung nicht spielbar: Die
    // Anspiellinie zur Ecke oben rechts faellt leicht ab, also haette der
    // Weisse im Augenblick des Treffens 0,05 Zoll ausserhalb der
    // Spielflaeche stehen muessen. Gerechnet fiel er in 100 von 100
    // Versuchen (Nachrechnung vom 26.11.2026). Jetzt steht der Ball 2,5
    // Zoll von der Bande, wie sein gerades Gegenstueck in Stufe A.
    object: { x: 60, y: 47.5 },
    pocket: 'tr',
    cut: 8,
    dist: 26,
    zone: { x: 78, y: 40, r: 8 },
    skills: ['rail', 'cut'],
    shotType: 'cut',
    difficulty: 4,
    speed: 1.75,
    coachNotes:
      'Kugeln an der Bande wirken voller, als sie sind. Lieber einen Hauch dünner anvisieren und ohne Effet spielen.',
  },
  {
    slug: 'position-kitchen',
    level: 'B',
    name: 'Position in die Kitchen',
    description: 'Einlochen und die Weiße kontrolliert hinter die Kopflinie bringen.',
    object: { x: 72, y: 30 },
    pocket: 'tr',
    cut: 20,
    dist: 30,
    spin: { x: 0, y: -0.5 },
    zone: { x: 15, y: 25, r: 10 },
    mode: 'pocket+position',
    skills: ['draw', 'position'],
    shotType: 'position',
    difficulty: 5,
    // Die Zone haengt hier scharf am Tempo, und das macht die Zahl
    // empfindlich: 3,00 Laengen bringen 42 bis 47 % Zonentreffer, 3,25
    // bringen 81 bis 83 %, 3,50 wieder 46 bis 49 % (je 250 Versuche, drei
    // Saaten, 27.11.2026). Ein Lauf mit nur 150 Versuchen je Stufe hatte
    // deshalb 3,00 vorgeschlagen - bei so steilen Flanken reicht das nicht.
    speed: 3.25,
    coachNotes: 'Große Zone, aber große Distanz. Tempo üben, nicht Effet.',
  },
]
