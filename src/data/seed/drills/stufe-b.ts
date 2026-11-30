/**
 * Stufe B - Kontrolle des Weissen und Winkel.
 *
 * Der Ball fallen zu lassen genuegt nicht mehr: hier zaehlt, wo der Weisse
 * danach liegen bleibt (Konzept 3.3).
 *
 * Die Schwierigkeiten ordnen die sieben Uebungen im Band 4 bis 6 nach der
 * gemessenen Guete (je 250 Versuche, scripts/pooltool/bericht.md vom
 * 27.11.2026). Bis 0.19.2 trugen alle sieben die 6, obwohl die Guete von
 * 65 % bis 8 % reicht - Faktor acht. Der Coach schlug sie damit gleich
 * bereitwillig vor (coach.ts), und jede hob das Rating gleich stark
 * (skills.ts). Jetzt: Mitteltasche im Schnitt 65 % und Ball an der Bande
 * 47 % auf 4, Position in die Kitchen 24 %, Stop-Shot lang 21 % und
 * Bandenball Langbande 19 % auf 5, Schnittball 45 Grad und Kombination je
 * 8 % auf 6.
 *
 * Die 4 der Mitteltasche im Schnitt steht an der Grenze zur Stufe A. Das
 * ist gewollt: die Baender ueberlappen (Konzept 3.1). Dass der Weisse dort
 * in 26 von 100 Versuchen faellt, ist in den 65 % schon abgezogen.
 */

import { ANDERE_SEITE } from './build'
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
      'Über die Distanz braucht der Weiße etwas Rückwärtsdrall, damit der Rolldrall bis zum Treffer aufgebraucht ist.',
  },
  {
    slug: 'schnitt-45',
    level: 'B',
    name: 'Schnittball 45 Grad',
    description: 'Deutlicher Anschnitt, der Objektball verliert Tempo.',
    object: { x: 68, y: 34 },
    pocket: 'tr',
    cut: 45,
    dist: 30,
    // Die alte Zone (40 / 30) mit Radius 9 gehoerte zu den alten 2,25
    // Laengen und wurde in 45 % der gelochten Versuche getroffen. Sie zu
    // verschieben half nicht: auf der gemessenen Ruhelage (34,8 / 30,9)
    // waren es 50 %. Der Grund stand nicht an der Zone, sondern am Tempo -
    // der Weisse fiel in 30 % der Versuche selbst, und ein gefallener
    // Weisser ist nie in der Zone. Mit 1,25 Laengen kommt er auf
    // (56,9 / 18,1) zur Ruhe, Streuung 4,0 Zoll, 20 Zoll von der naechsten
    // Tasche entfernt (sechs Zufallsstartwerte zu je 250 Versuchen,
    // 29.11.2026 - ein einzelner Startwert taeuscht hier, zwei Laeufe
    // gaben bei r8 einmal 91 und einmal 100 %).
    //
    // Der Radius 6 ist gemessen gewaehlt: Er wird in 86 % der gelochten
    // Versuche getroffen, und 85 % ist der Median aller 23 Uebungen mit
    // Zielzone. Die Kurve laeuft r3 55 %, r4 69 %, r5 79 %, r6 86 %,
    // r7 92 %, r8 95 %. Mit r8 fragt die Zone nichts mehr; r6 kostet zwei
    // Punkte Guete (22 statt 24 %) und verlangt dafuer wieder etwas.
    zone: { x: 57, y: 18, r: 6 },
    skills: ['cut'],
    shotType: 'cut',
    // Die Pruefung meldet diese Uebung als zu leicht bewertet, und die
    // Messung gibt ihr recht: Das Trefferfenster von 0,23 Grad ist dasselbe
    // wie beim "Rueckzieher lang" und beim "Cluster oeffnen" - beide mit 8
    // bewertet -, und die Guete von 18 % liegt unter dem Feld, das zwei
    // Stufen schwerer bewertet ist (24 %).
    //
    // Die 6 bleibt trotzdem: Stufe B laeuft von 4 bis 6 (Konzept 3.1), und
    // damit steht sie schon am oberen Rand ihres Bandes. Hoeher ginge nur
    // mit einem Wechsel nach Stufe C, und das ist eine Frage an den Aufbau
    // der Sammlung, nicht an diese Zahl.
    difficulty: 6,
    // Der Aufbau selbst ist sauber: Fehlerfrei gestossen faellt der Ball
    // 5 von 5, und das Fenster liegt mittig bei +0,00 Grad. Es ist nur eben
    // schmal, und daraus folgen die 21 bis 26 % Trefferquote. Nicht der
    // Schnittwinkel macht das, sondern die Laenge: Die Mitteltasche im
    // Schnitt hat mit 35 Grad das breiteste Fenster aller Schnittbaelle
    // (1,15 Grad), weil ihr Objektball nur 17 Zoll zu laufen hat statt 34.
    //
    // 2,25 Laengen schickten den Weissen in 30 % der Versuche ueber die
    // untere Bande in die Mitteltasche - zu 97 % dorthin, nach genau einer
    // Bande. Gemessen in Stufen von 1,0 bis 2,25 (je 250 Versuche):
    // Von 1,125 Laengen aufwaerts ist die Trefferquote konstant 26 %, der
    // Kratzer waechst von 0 ueber 22 auf 30 %. Jede Stufe mehr Tempo kauft
    // also keinen einzigen Treffer und bezahlt nur den Weissen. Nach unten
    // gibt es eine echte Kante bei 1,0 Laengen: Dort faellt nur noch in
    // 8 %, obwohl der Objektball ankommt - die Fehlversuche bleiben im
    // Mittel 4,8 Zoll vor der Tasche liegen (bei 2,25 sind es 45 Zoll).
    // Er haengt in den Backen. 1,25 liegt eine Stufe ueber dieser Kante.
    speed: 1.25,
    coachNotes: 'Genug Tempo, damit der Ball ankommt – aber keins darüber: Der Objektball nimmt ' +
      'bei 45 Grad nur die Hälfte mit, und jede Stufe zu viel schickt den Weißen über die untere ' +
      'Bande in die Mitteltasche. ' + ANDERE_SEITE,
  },
  {
    slug: 'mitteltasche-schnitt',
    level: 'B',
    name: 'Mitteltasche im Schnitt',
    description: 'Anschnitt in die Mitteltasche. Die Backen sind gnadenlos.',
    object: { x: 55, y: 16 },
    pocket: 'bm',
    cut: 35,
    dist: 26,
    // Keine Zielzone - die Frage ist mit dem neuen Tempo aber offen.
    // Gemessen ueber sechs Treffpunkte und fuenfzehn Tempostufen, je 100
    // Versuche (27.11.2026): Der Ball faellt in 83 % der Versuche, bei
    // jedem Treffpunkt und jedem Tempo. Bei den damaligen 2,75 Laengen
    // streute die Ruhelage des Weissen um 16 Zoll, und die beste
    // Zonenquote auf dem ganzen Faecher waren 27 %. Mit den 2,25 Laengen
    // von heute sind es 6,9 Zoll, Ruhelage (64,8 / 42,1) - eine Zone
    // waere damit wieder stellbar, welche, ist noch nicht gemessen.
    //
    // Bis 0.19.1 stand hier dazu "mit Rueckwaertsdrall bremst er auf der
    // Tangente und bleibt in ihr". Das war falsch: Mit -0,5 sind es 11 %
    // Zonenquote, mit mittigem Treffpunkt 27 %.
    zone: null,
    skills: ['cut', 'position'],
    shotType: 'cut',
    // Die Pruefung meldet diese Uebung als zu schwer bewertet: Guete 88 %,
    // Trefferfenster 1,15 Grad - das breiteste aller Schnittbaelle. Der
    // Objektball hat nur 17 Zoll bis zur Tasche; nicht der Schnittwinkel
    // macht die Genauigkeit, sondern die Laenge. Gemessen gehoerte sie
    // neben "Mitteltasche gerade" (1,28 Grad, Guete 72 %, Schwierigkeit 3).
    //
    // Die 4 bleibt trotzdem: Stufe B laeuft von 4 bis 6 (Konzept 3.1), und
    // damit steht sie schon am unteren Rand ihres Bandes. Tiefer ginge nur
    // mit einem Wechsel nach Stufe A, und das ist eine Frage an den Aufbau
    // der Sammlung, nicht an diese Zahl.
    difficulty: 4,
    // 2,75 Laengen waren ein Rest aus der Zeit mit Zielzone und schickten
    // den Weissen selbst ins Loch: 66 von 250 Versuchen im Bericht, und in
    // einer eigenen Messung vom 28.11.2026 zu 81 % in die Ecke unten
    // rechts, in 28 von 58 Faellen ohne jede Bande - der Weisse folgt dem
    // Objektball hinterher. Mit 2,25 Laengen sind es 1 von 250. Die
    // Trefferquote bleibt bei 88 %, die Guete steigt von 65 auf 88 %, die
    // Streuung der Ruhelage sinkt von 15,7 auf 6,9 Zoll. Geprueft wurden
    // auch 1,75 und 1,25 Laengen - auch dort 88 % Treffer und kein
    // Kratzer, nur noch weniger Streuung.
    speed: 2.25,
    coachNotes: 'Bei Schnittbällen in die Mitte wird die wirksame Taschenöffnung schnell schmal.',
  },
  {
    slug: 'bande-lang',
    level: 'B',
    name: 'Bandenball über die Langbande',
    description: 'Der Objektball geht über die obere Bande in die Ecke.',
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
      'Die Bande spiegelt nur bei mittlerem Tempo und flachem Einfall sauber. Mehr Kraft lässt den Ball kürzer herauskommen, weniger länger.',
  },
  {
    slug: 'kombination-zwei',
    level: 'B',
    name: 'Kombination aus zwei Bällen',
    description: 'Der erste Ball schiebt den zweiten in die Ecke.',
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
      'Fehler verdoppeln sich bei jeder Berührung. Zuerst die Linie des zweiten Balls festlegen, dann rückwärts denken.',
  },
  {
    slug: 'bandenball-fest',
    level: 'B',
    name: 'Ball an der Bande',
    description: 'Der Objektball liegt dicht an der Langbande und muss im Schnitt entlang laufen.',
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
      'Bandenbälle wirken voller, als sie sind. Lieber einen Hauch dünner anvisieren und ohne Effet spielen.',
  },
  {
    slug: 'position-kitchen',
    level: 'B',
    name: 'Position in die Kitchen',
    description: 'Einlochen und den Weißen kontrolliert hinter die Kopflinie bringen.',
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
