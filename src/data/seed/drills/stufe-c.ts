/**
 * Stufe C - Spielsituationen, Banden-Systeme, Safes.
 *
 * Lagen, wie sie im Spiel vorkommen, samt der Frage, was man tut, wenn
 * nichts faellt (Konzept 3.4).
 *
 * Dazu die Schnittbaelle, die zu schwer sind, um in B zu stehen: 45, 60 und
 * 75 Grad. Der Schnittball 45 Grad ist mit 0.20.1 aus Stufe B hierher
 * gewechselt - ein Schnitt ist fuer sich keine Spielsituation, aber das
 * Band der Stufe B endet bei 6, und gemessen ist er eine 7. Die 60 und 75
 * Grad standen hier schon vorher; das Konzept nennt den duennen Schnitt
 * namentlich als Spielsituation (3.1).
 */

import { ANDERE_SEITE } from './build'
import type { DrillSpec } from './build'

export const STUFE_C: DrillSpec[] = [
  {
    slug: 'rueckzieher-lang',
    level: 'C',
    name: 'Rückzieher lang',
    description: 'Rückzieher über große Distanz. Der Klassiker zum Verzweifeln.',
    object: { x: 73.3, y: 14 },
    pocket: 'br',
    cut: 0,
    dist: 50,
    // Bis 0.19.1 verlangte die Zone 35 Zoll Rueckweg. Gemessen schwankt
    // der Rueckweg nach 50 Zoll Anlauf zwischen 3 und 49 Zoll, die Streuung
    // betraegt 15 bis 16 Zoll gegen Radius 9 - die Stellungshaelfte war
    // nicht zu holen, sondern zu erwuerfeln. Zuverlaessig (Streuung unter
    // 5 Zoll) sind etwa 7 Zoll. Das ist keine Eigenheit der Simulation: Ueber
    // diese Strecke frisst das Tuch den Rueckwaertsdrall.
    cueAfter: { along: 'draw', dist: 7, r: 9 },
    spin: { x: 0, y: -0.8 },
    skills: ['draw'],
    shotType: 'position',
    difficulty: 8,
    speed: 2.25,
    coachNotes:
      'Sauberer, langer Stoß statt roher Kraft. Ein flacher Queue ist wichtiger als Tempo.',
  },
  {
    slug: 'schnitt-45',
    level: 'C',
    name: 'Schnittball 45 Grad',
    description: 'Deutlicher Anschnitt, die Objektkugel verliert Tempo.',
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
    // Aus Stufe B hierher gewechselt, von 6 auf 7 (0.20.1).
    //
    // Die Messung sagt 7: Das Trefferfenster von 0,23 Grad ist dasselbe wie
    // beim "Rueckzieher lang" und beim "Cluster oeffnen" - beide mit 8
    // bewertet -, und als die Pruefung sie meldete, lag ihre Guete mit 18 %
    // unter dem Feld, das zwei Stufen schwerer bewertet ist (24 %). Nach
    // dem Wechsel misst derselbe Lauf 25 % - das ist der Abstand zwischen
    // zwei Zufallsstartwerten, nicht eine Aenderung an der Uebung. Die 7
    // gibt es im Band der Stufe B nicht (4 bis 6, Konzept 3.1).
    //
    // Anders als bei der Mitteltasche im Schnitt folgt die Stufe hier der
    // Zahl und nicht dem Thema: Diese Uebung hat eine Zielzone, fragt also
    // genau das, worum es in Stufe B geht. Sie steht hier, weil sie so
    // schwer ist wie das, was hier steht - und weil die Stufe C mit 60 und
    // 75 Grad die beiden schwereren Schnitte schon haelt. Damit ist die
    // Reihe 45 / 60 / 75 beisammen. Entschieden am 30.11.2026; das Konzept
    // fuehrt den 45-Grad-Schnitt in 3.3 noch bei Stufe B.
    difficulty: 7,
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
    coachNotes: 'Genug Tempo, damit die Kugel ankommt – aber keins darüber: Die Objektkugel nimmt ' +
      'bei 45 Grad nur die Hälfte mit, und jede Stufe zu viel schickt die Weiße über die untere ' +
      'Bande in die Mitteltasche. ' + ANDERE_SEITE,
  },
  {
    slug: 'schnitt-60',
    level: 'C',
    name: 'Dünner Schnitt 60 Grad',
    description: 'Dünner Ball entlang der Bande.',
    object: { x: 78, y: 42 },
    pocket: 'tr',
    cut: 60,
    dist: 32,
    zone: { x: 45, y: 40, r: 10 },
    // Bis 0.19.1 stand hier kein Effet, und die Zone wurde in 46 % der
    // gelochten Versuche getroffen. Gemessen ueber sechs Treffpunkte und
    // fuenfzehn Tempostufen (27.11.2026): Mit -0,5 bei 2,25 Laengen sind es
    // 75 bis 89 % (250 Versuche, drei Saaten). Der duenne Ball laeuft dem
    // Weissen sonst zu weit nach.
    spin: { x: 0, y: -0.5 },
    skills: ['thinCut', 'cut'],
    shotType: 'cut',
    difficulty: 7,
    speed: 2.25,
    coachNotes: 'Bei dünnen Bällen zählt der Zielpunkt, nicht die Kraft. Ruhig bleiben. ' +
      ANDERE_SEITE,
  },
  {
    slug: 'schnitt-75',
    level: 'C',
    name: 'Sehr dünner Schnitt 75 Grad',
    description: 'Die Objektkugel wird nur noch gestreift.',
    object: { x: 84, y: 44 },
    pocket: 'tr',
    cut: 75,
    dist: 34,
    zone: null,
    skills: ['thinCut'],
    shotType: 'cut',
    difficulty: 9,
    speed: 2.25,
    coachNotes: 'Nur das Einlochen zählt. Ein Hauch zu voll und die Kugel bleibt an der Bande liegen. ' +
      ANDERE_SEITE,
  },
  {
    slug: 'bande-kurz',
    level: 'C',
    name: 'Bandenball über die Kurzbande',
    description: 'Kurzer Bandenball zurück in die Ecke der Kopfseite.',
    object: { x: 78, y: 30 },
    pocket: 'tl',
    cut: 0,
    dist: 20,
    bankRail: 'right',
    zone: null,
    skills: ['bank'],
    shotType: 'bank',
    difficulty: 7,
    speed: 2,
    coachNotes: 'Den Zielpunkt über das Spiegelbild der Tasche hinter der Bande suchen.',
  },
  {
    slug: 'kick-eine-bande',
    level: 'C',
    name: 'Kick über eine Bande',
    description: 'Die Weiße geht über die Bande an die Objektkugel.',
    object: { x: 78, y: 40 },
    pocket: 'tr',
    cut: 20,
    dist: 30,
    kickRail: 'bottom',
    zone: null,
    // Gewertet wird die Beruehrung, nicht das Einlochen - so, wie der
    // Hinweis es seit der ersten Fassung sagt. Bis 0.19.5 stand hier
    // 'pocket', und die Uebung war damit nicht spielbar:
    //
    // * Fuenf fehlerfreie Stoesse - gleiche Richtung, gleiches Tempo,
    //   gleicher Treffpunkt - lochen 0 von 5 ein und beruehren 5 von 5.
    // * Von 161 Stossrichtungen in 0,05-Grad-Schritten lochen genau zwei
    //   ein. Das Trefferfenster ist 0,05 Grad breit, und die gerechnete
    //   Richtung liegt 0,38 Grad daneben - sieben Fensterbreiten entfernt.
    // * Grund: spiegelRichtung (build.ts) spiegelt die Richtung an der
    //   Bande. Eine echte Bande spiegelt nicht. Gemessen kommt der Weisse
    //   unter 132,4 Grad an und geht unter 43,1 Grad ab, wo die Spiegelung
    //   47,6 Grad verlangt. Der Objektball geht dadurch rund 16 Grad neben
    //   der Linie zur Tasche ab.
    //
    // Die 7 Prozent Trefferquote des Berichts waren Zufallstreffer der
    // Streuung. Beruehrt wird der Ball in 91 Prozent der Versuche.
    mode: 'contact',
    skills: ['kick', 'bank'],
    // Bleibt bei 8, obwohl die gewertete Beruehrung mit 91 Prozent die
    // hoechste Quote der Stufe C ist. Offene Frage: Die Nachrechnung bekommt
    // den Bandenpunkt vorgegeben und streut nur um ihn herum - sie misst das
    // Ausfuehren, nicht das Finden. Genau das Finden ist hier aber die
    // Faehigkeit ("Das Diamantensystem hilft beim Zielen"). Die 91 Prozent
    // sagen deshalb nichts darueber, wie schwer die Uebung fuer einen
    // Menschen ist; klaeren wuerde das nur ein Vergleich mit echten
    // Ergebnissen aus Einheiten.
    shotType: 'kick',
    difficulty: 8,
    speed: 2.25,
    coachNotes:
      'Zählt schon als Treffer, wenn die Objektkugel sauber getroffen wird – ob sie dabei fällt, ' +
      'entscheidet nach der Bande fast nur der Zufall. Das Diamantensystem hilft beim Zielen.',
  },
  {
    slug: 'karambolage',
    level: 'C',
    name: 'Karambolage',
    description: 'Die Weiße springt von der ersten Kugel ab und trifft die zweite.',
    object: { x: 55, y: 30 },
    pocket: 'tr',
    cut: 40,
    dist: 24,
    carom: 22,
    zone: null,
    skills: ['carom'],
    shotType: 'carom',
    difficulty: 8,
    // Ein Hauch Rueckzieher statt Stun. Mit Stun bei 2,5 Laengen fiel der
    // Weisse in 59 von 250 Versuchen selbst, in einer eigenen Messung vom
    // 28.11.2026 zu 75 % in die Mitte oben und in 55 von 73 Faellen ohne
    // jede Bande: Der zweite Ball liegt 5,8 Zoll vor dieser Tasche an der
    // Bande - der gerechnete Punkt auf der Tangente liegt 0,5 Zoll
    // ausserhalb des Tisches und wird auf die Bande geschoben -, und die
    // Stun-Tangente zeigt an ihm vorbei ins Loch. Mit 2,25 Laengen und
    // -0,35 sind es 15 von 250, die Guete steigt von 22 auf 27 % und die
    // Streuung sinkt von 16,8 auf 8,0 Zoll.
    //
    // Was der Bericht nicht messen kann, ist der Karambol selbst. Eigens
    // gezaehlt, je 250 Versuche (28.11.2026): Mit Stun wurde der zweite
    // Ball in 44 % getroffen, mit 2,25 / -0,35 in 72 %, und die ganze
    // Aufgabe - Karambol, Treffer, kein Kratzer - gelingt in 23 % statt in
    // 8 %.
    //
    // Den zweiten Ball naeher zu legen hilft nicht: Bei carom 18 und 16
    // wird er in 72 bzw. 82 % getroffen, aber der Weisse prallt von ihm in
    // die Mitteltasche ab (82 bzw. 87 % Kratzer). Geprueft wurden die
    // Abstaende 12 bis 22 und die Tempi 2,0 bis 2,5 mit Drall 0 bis -0,5;
    // 2,25 / -0,35 hat von allen den kleinsten Kratzeranteil.
    //
    // Offen: Gewertet wird hier der gefallene Objektball, und der faellt
    // bei jeder gemessenen Variante nur in 22 bis 24 %. Die Aufgabe der
    // Uebung ist aber der Karambol - dieselbe Frage wie beim Kick.
    speed: 2.25,
    spin: { x: 0, y: -0.35 },
    coachNotes:
      'Nicht ganz mit Stun: Ein Hauch Rückzieher nimmt die Weiße von der Tangente weg, ' +
      'die sonst knapp an der zweiten Kugel vorbei in die Mitteltasche zeigt.',
  },
  {
    // Der Slug heisst weiter "links", damit gespeicherte Einheiten und
    // Favoriten an der Uebung haengen bleiben - die Id haengt am Slug.
    slug: 'seiteneffet-links',
    level: 'C',
    name: 'Seiteneffet über die Bande',
    description: 'Anschnitt mit Effet. Die Weiße läuft über die Bande in die Zone.',
    object: { x: 68, y: 20 },
    pocket: 'br',
    cut: 25,
    dist: 28,
    spin: { x: -0.7, y: 0 },
    // Mit 0.18.3 blieb offen, welche der beiden gespiegelten Zonen stimmt.
    // Die Antwort: keine. Gemessen kommt der Weisse mit diesem Effet und
    // diesem Tempo auf (18,1/42,0) zur Ruhe, Streuung 8,9 Zoll - die alte
    // Zone auf (25/12) wurde in 660 Versuchen nie erreicht. Unterhalb von
    // 2,1 m/s kommt er gar nicht ueber die Bande, darueber streut er
    // doppelt so weit (Nachrechnung vom 27.11.2026).
    zone: { x: 18.1, y: 42, r: 9 },
    skills: ['sidespin', 'position'],
    shotType: 'position',
    difficulty: 7,
    speed: 3.25,
    coachNotes:
      'Effet verzieht die Weiße beim Abstoß. Die Ablenkung gehört einkalkuliert, nicht wegdiskutiert. ' +
      'Erst das Tempo, dann das Effet. ' +
      'Mögliche Variante: dieselbe Lage mit dem Effet auf der anderen Seite – ' +
      'die Weiße kommt an der Bande anders heraus und läuft kürzer. ' +
      ANDERE_SEITE,
  },
  {
    slug: 'position-eng',
    level: 'C',
    name: 'Enge Position',
    description: 'Einlochen und die Weiße auf einer kleinen Fläche stoppen.',
    object: { x: 60, y: 20 },
    pocket: 'br',
    cut: 25,
    dist: 24,
    // Bis 0.19.1 auf (55/34) - mit keinem Effet und keinem Tempo zu
    // erreichen. Gemessen bleibt der Weisse zuverlaessig auf (88,6/31,3)
    // liegen, Streuung 4,7 Zoll; bei Radius 4 ist das eine enge Position,
    // die wirklich eine ist.
    zone: { x: 88.6, y: 31.3, r: 4 },
    skills: ['position', 'stun'],
    shotType: 'position',
    difficulty: 7,
    speed: 2,
    coachNotes: 'Kleine Zone heißt: leiser stoßen. Die meisten Fehler kommen aus zu viel Tempo.',
  },
  {
    slug: 'cluster-oeffnen',
    level: 'C',
    name: 'Cluster öffnen',
    description: 'Kugel einlochen und dabei zwei zusammenliegende Kugeln trennen.',
    object: { x: 58, y: 18 },
    pocket: 'br',
    cut: 20,
    dist: 24,
    // Bis 0.19.1 lag der Cluster auf (44/36) und (46,3/36) - neben dem Weg
    // des Weissen. In 540 gerechneten Versuchen ueber neun Tempostufen hat
    // er ihn kein einziges Mal beruehrt: Die Aufgabe war nicht zu erfuellen.
    // Jetzt liegen die beiden dort, wo der Weisse nach dem Treffen
    // nachweislich entlanglaeuft.
    //
    // Seit 0.20.3 wertet die Uebung beide Haelften ihrer Aufgabe (siehe
    // mode weiter unten), und das Tempo steht wieder auf 2,25 statt 2,5.
    //
    // Der Grund steht in der Messung, mit den Stoerbaellen im Spiel
    // (30.11.2026). Die Tempoleiter mit einem Zufallsstartwert, je 250
    // Versuche:
    //
    //   Tempo  gelocht  Cluster beruehrt  Cluster offen  beides  Weisser
    //    2,00    28 %          1 %              1 %        0 %     24 %
    //    2,25    28 %         72 %             67 %       20 %      4 %
    //    2,50    28 %         97 %             96 %       28 %      1 %
    //    2,75    28 %        100 %             96 %       28 %      0 %
    //
    // Ein einzelner Startwert truegt - beim Schnittball 45 Grad gaben zwei
    // Laeufe schon 91 und 100 Prozent. Die beiden Kandidaten darum noch
    // einmal ueber neun Startwerte zu je 250 Versuchen (2250 Versuche):
    // 2,25 gibt 27 % gelocht und 71 % offen (je Startwert 69 bis 74),
    // 2,50 gibt 27 % und 96 %. Beides zusammen, direkt mitgezaehlt ueber
    // 1000 Versuche: 21 % bei 2,25, 26 % bei 2,50.
    //
    // Bei 2,5 Laengen ist der Cluster geschenkt: Wer den Ball locht, oeffnet
    // ihn in praktisch jedem Fall mit (beides 26 % bei 27 % Treffern). Eine
    // Wertung, die ihn mitzaehlt, verteilte dort in 96 % der Versuche Punkte
    // fuer etwas, das von allein geschieht. Bei 2,25 verlangt jede Haelfte
    // etwas: 27 % lochen, 71 % oeffnen, 21 % beides.
    //
    // Nach unten ist 2,25 die Kante, nicht eine Wahl unter mehreren:
    // Fehlerfrei gestossen liegen die beiden Baelle bei 2,25 danach 15,2
    // Zoll auseinander, bei 2,125 noch 2,3 - sie haben sich nicht bewegt.
    // Eine Stufe tiefer waere die Aufgabe also nicht schwer, sondern nicht
    // zu erfuellen.
    //
    // Der Weisse faellt dafuer in 4 % statt 0,5 % der Versuche. Das ist der
    // Preis und in der Guete abgezogen.
    extras: [
      { number: 6, x: 62, y: 31 },
      { number: 7, x: 64.3, y: 31 },
    ],
    // Keine Zielzone mehr: Nach dem Aufbrechen des Clusters streut die
    // Ruhelage des Weissen um 23 bis 27 Zoll, bei jedem Effet und jedem
    // Tempo (Nachrechnung vom 27.11.2026). Eine Stellung, die niemand
    // steuern kann, darf die App auch nicht bewerten. Die Aufgabe bleibt:
    // lochen und den Cluster oeffnen.
    zone: null,
    // Beide Haelften zaehlen, je fuenf Punkte: der gefallene Ball und der
    // geoeffnete Cluster. Bis 0.20.2 zaehlte nur das Einlochen, obwohl die
    // Beschreibung seit der ersten Fassung beides verlangt ("Ball einlochen
    // und dabei zwei zusammenliegende Baelle trennen") - der Cluster war
    // damit der einzige Teil der Sammlung, der eine Aufgabe stellte und
    // nichts dafuer gab.
    //
    // Die Faehigkeit 'position' steht hier zu Recht, anders als bei der
    // Mitteltasche im Schnitt (0.20.2): Den Weissen so durch den Cluster zu
    // schicken, dass er aufgeht, ist Stellungsspiel - und seit dieser
    // Fassung wird es auch gewertet.
    mode: 'pocket+breakout',
    skills: ['breakout', 'position'],
    shotType: 'position',
    difficulty: 8,
    speed: 2.25,
    coachNotes: 'Zuerst die Kugel sicher lochen, dann den Cluster. Nie umgekehrt. ' +
      'Gewertet wird beides einzeln: Die gefallene Kugel und der geöffnete Cluster ' +
      'geben je die halbe Punktzahl.',
  },
  {
    slug: 'safe-hinter-ball',
    level: 'C',
    name: 'Safe hinter die Kugel',
    description: 'Kein Einlochen: die Weiße sicher hinter einer fremden Kugel ablegen.',
    object: { x: 60, y: 25 },
    pocket: 'br',
    cut: 55,
    dist: 26,
    // Bis 0.19.1 stand der Sperrball auf (30/30) und die Zone auf (24/30) -
    // links vom Objektball. Nach einem Schnitt von 55 Grad nach rechts kommt
    // der Weisse dort nie an: in 660 gerechneten Versuchen ueber elf
    // Tempostufen kein einziger Treffer in der Zone. Gemessen bleibt er bei
    // 0,4 m/s auf (71,1/39,9) liegen, Streuung 3,0 Zoll, waehrend der
    // Objektball auf (64,3/22,6) zur Ruhe kommt. Der Sperrball steht jetzt
    // zwischen beiden, 0,4 Zoll neben der Sichtlinie: Der Weisse liegt
    // wirklich verdeckt. Gerechnet wird er dabei in 7 von 100 Versuchen
    // beruehrt, und 90 von 100 enden in der Zone.
    extras: [{ number: 8, x: 67.7, y: 31.3 }],
    zone: { x: 71.1, y: 39.9, r: 6 },
    // Bis 0.19.4 lief sein gezeichneter Weg 44 Zoll weit bis in die Ecke
    // unten rechts - in eine Tasche, die er nie erreicht. In 250 Versuchen
    // faellt er kein einziges Mal; er legt 4,0 Zoll zurueck und bleibt im
    // Mittel auf (63,5/23,0) liegen, Streuung 1,8 Zoll.
    objectRoll: 4,
    mode: 'position',
    skills: ['safety', 'position'],
    shotType: 'safety',
    // Bis 0.19.2 stand hier 8. Gemessen ist der Safe mit 79 % Guete die am
    // leichtesten aufgehende Uebung der Stufe C - dreimal die der naechsten
    // (Cluster oeffnen, 27 %). Mit der 8 hob gerade sie das Rating am
    // staerksten (skills.ts: Faktor 0,5 + 0,05 mal Schwierigkeit) und galt
    // dem Coach als Uebung fuer ein Niveau von 80 (coach.ts). Dass ein Safe
    // Urteil verlangt, traegt die Stufe C - nicht die Schwierigkeit
    // (Konzept 3.1: das Thema bestimmt die Stufe).
    difficulty: 6,
    speed: 0.5,
    coachNotes:
      'Bewertet wird nur die Lage der Weißen. Die Objektkugel soll leben bleiben, nicht fallen.',
  },
  {
    slug: 'lange-gerade',
    level: 'C',
    name: 'Lange Gerade',
    description: 'Über die lange Diagonale in die Ecke.',
    object: { x: 78.7, y: 11.3 },
    pocket: 'br',
    cut: 0,
    dist: 70,
    zone: { x: 76.6, y: 12.3, r: 6 },
    // Die Zone ist der Geisterball: stehenbleiben nach 70 Zoll Anlauf. Ohne
    // Rueckwaertsdrall unmoeglich - gemessen 17,7 Zoll daneben, mit -0,20
    // noch 5,4 und damit innerhalb des Radius.
    spin: { x: 0, y: -0.2 },
    skills: ['stun', 'position'],
    shotType: 'cut',
    difficulty: 7,
    speed: 1,
    coachNotes:
      'Der Prüfstein für den Stoß. Wer hier daneben liegt, trifft nicht die Tasche, sondern hat eine krumme Stoßbewegung.',
  },
  {
    slug: 'endloser-lauf',
    level: 'C',
    since: 15,
    name: 'Endloser Lauf von Ende zu Ende',
    description: 'Drei Kugeln an jedem Ende. Jeder Stoß geht über die ganze Tischlänge.',
    // Je drei Baelle an den beiden Enden, auf dem Diamantraster: 12,5 Zoll
    // vor der Kopf- und vor der Fussbande, quer auf den drei Diamantlinien
    // 12,5 / 25 / 37,5. Die Reihenfolge wechselt nach jedem Ball das Ende -
    // 1 steht vorn, 2 hinten, 3 vorn, und so weiter. Darum liegen zwischen
    // zwei Baellen immer 75 Zoll Tischlaenge: Der Weisse muss jedes Mal
    // hinueber, und wer gerade stehenbleibt, kommt nicht mehr weg.
    //
    // Die beiden **mittleren** Plaetze (y = 25) sind die schweren: Sie
    // liegen von der anderen Seite aus hinter den beiden aeusseren. Deshalb
    // tragen sie die hoechsten Nummern, kommen also zuletzt. Wer die Uebung
    // schwerer will, legt weitere Baelle nach innen - das steht als
    // Steigerung im Hinweis und nicht als zweite Uebung: derselbe Aufbau
    // mit einem Regler ist keine neue Aufgabe (siehe ANDERE_SEITE).
    object: { x: 12.5, y: 12.5 },
    pocket: 'bl',
    cut: 25,
    dist: 28,
    extras: [
      { number: 2, x: 87.5, y: 37.5, kind: 'object' },
      { number: 3, x: 12.5, y: 37.5, kind: 'object' },
      { number: 4, x: 87.5, y: 12.5, kind: 'object' },
      { number: 5, x: 12.5, y: 25, kind: 'object' },
      { number: 6, x: 87.5, y: 25, kind: 'object' },
    ],
    mode: 'run',
    // Zwoelf sind zwei volle Durchgaenge. Ein Durchgang ohne Fehler sind
    // damit 50 Prozent, sieben bis acht Baelle 60, zehn 80 - die Leiter
    // steht in scoring.ts bei DEFAULT_RUN_TARGET.
    runTarget: 12,
    skills: ['position', 'cut', 'runout'],
    shotType: 'position',
    difficulty: 7,
    speed: 1.25,
    coachNotes:
      'Start mit Ball in Hand, dann die Kugeln der Reihe nach. Nie gerade stehenbleiben – ' +
      'die Weiße braucht auf die nächste Kugel einen Winkel. Nach der 6 neu auflegen und ' +
      'weiterspielen: die Übung endet erst beim Fehler. Zu leicht? Mehr Kugeln nach innen legen.',
  },
  {
    slug: 'sechs-an-der-bande',
    level: 'C',
    since: 17,
    name: 'Sechs Kugeln an der Bande, der Reihe nach',
    description: 'Alle sechs liegen fest an einer Langbande. 1 bis 6 in einem Lauf.',
    // Je drei Baelle an den beiden Langbanden, festgelegt an der Bande
    // (Ballmitte 1,125 Zoll von der Bande - naeher kommt sie nicht). Auf
    // dem Diamantraster: oben 12,5 / 25 / 37,5, unten 62,5 / 75 / 87,5.
    //
    // Die Nummern springen nach jedem Ball auf die andere Bande und in die
    // andere Tischhaelfte: 1 oben links, 2 unten rechts, 3 oben, 4 unten,
    // 5 oben, 6 unten. Der Weisse muss also jedes Mal quer ueber den Tisch
    // und findet dort eine Lage, aus der ein Bandenball ueberhaupt zu
    // spielen ist.
    object: { x: 12.5, y: 48.875 },
    pocket: 'tl',
    // Auf die bandenseitige Backe gezielt, nicht auf die Mitte der
    // Muendung. Anders geht ein Ball, der an der Langbande festliegt, in
    // diesem Modell nicht in die Ecke: gerechnet kaeme der Geisterball 0,10
    // Zoll ausserhalb der Spielflaeche zu liegen (bei Ball 3 0,05, bei Ball
    // 5 0,03). Siehe DrillSpec.cheat in build.ts.
    cheat: -0.8,
    cut: 30,
    dist: 28,
    side: -1,
    extras: [
      { number: 2, x: 87.5, y: 1.125, kind: 'object' },
      { number: 3, x: 25, y: 48.875, kind: 'object' },
      { number: 4, x: 75, y: 1.125, kind: 'object' },
      { number: 5, x: 37.5, y: 48.875, kind: 'object' },
      { number: 6, x: 62.5, y: 1.125, kind: 'object' },
    ],
    mode: 'run',
    // Sechs Baelle, sechs Punkte je Ball mehr: der fehlerfreie Durchgang
    // ist die volle Punktzahl. Anders als beim endlosen Lauf hoert die
    // Uebung nach der 6 auf.
    runTarget: 6,
    skills: ['rail', 'cut', 'position', 'runout'],
    shotType: 'cut',
    difficulty: 8,
    speed: 1.25,
    coachNotes:
      'Start mit Ball in Hand. An der Bande verzeiht keine Kugel einen Fehler in der Dicke – ' +
      'zu dünn, und sie läuft die Bande entlang statt in die Tasche. Die nächste Kugel liegt ' +
      'immer an der anderen Bande: die Weiße schon beim Stoß dorthin schicken. ' +
      'Zu leicht? Alle sechs eine Kugelbreite von der Bande weglegen.',
  },
]
