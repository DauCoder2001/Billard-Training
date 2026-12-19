/**
 * Stufe A - Grundschlaege und Treffsicherheit.
 *
 * Alles auf kurzer bis mittlerer Entfernung, Treffpunkt in der Mitte oder
 * knapp darueber und darunter, keine Bande im Weg. Das ist die Stufe, die
 * jeder ohne Anmeldung bekommt - sie muss fuer sich allein ein sinnvolles
 * Training sein (Konzept 3.2).
 */

import { ANDERE_SEITE } from './build'
import type { DrillSpec } from './build'

export const STUFE_A: DrillSpec[] = [
  {
    slug: 'stop-kurz',
    level: 'A',
    name: 'Stop-Shot kurz',
    description: 'Gerader Ball aus kurzer Distanz. Die Weiße bleibt stehen.',
    object: { x: 75, y: 25 },
    pocket: 'br',
    cut: 0,
    dist: 18,
    // Die Zielzone stand bis 0.19.1 als Zahlenpaar (72,7 / 25) da und sollte
    // den Geisterball bezeichnen - traf ihn aber nicht: Die Stosslinie
    // laeuft nicht waagerecht, sondern zur Ecke, und der Geisterball liegt
    // auf (73,41 / 26,59), also 1,7 Zoll weiter. Jetzt rechnet die App die
    // Zone selbst, wie beim grossen Geschwisterstoss "Stop-Shot mittel": wo
    // der Weisse auf der Stosslinie stehenbleibt, Abstand 0.
    cueAfter: { along: 'follow', dist: 0, r: 4 },
    // Und wie dort fehlte der Rueckwaertsdrall. Mit mittigem Treffpunkt
    // rollt der Weisse auch ueber 18 Zoll in den Vorwaertslauf und kam
    // 6,2 Zoll hinter seiner Zielzone zur Ruhe. Gemessen ueber einen
    // Faecher aus sechs Treffpunkten und zehn Tempostufen, je 100 Versuche
    // (27.11.2026): Die Trefferquote bleibt bei jedem Treffpunkt 53 % - es
    // ist ein gerader Ball -, die Zielzone dagegen haengt an beidem. Bei
    // -0,2 und 2,25 Laengen sind es 98 % Zonentreffer, bei mittigem
    // Treffpunkt 0 bis 8 %.
    spin: { x: 0, y: -0.2 },
    skills: ['stun', 'position'],
    shotType: 'cut',
    difficulty: 2,
    speed: 2.25,
    coachNotes:
      'Ganz leicht unter der Mitte treffen, mit gleichmäßigem Tempo durchstoßen. Die Weiße darf weder vor noch zurück.',
  },
  {
    slug: 'nachlauf-mittel',
    level: 'A',
    name: 'Nachlauf 2½ Diamanten',
    description: 'Einlochen und die Weiße zweieinhalb Diamanten weiterlaufen lassen.',
    object: { x: 62, y: 38 },
    pocket: 'tr',
    cut: 0,
    dist: 22,
    // Seit 0.132.0 in Diamanten: 2,5 x 12,5 = 31,25 Zoll hinter dem
    // Geisterball statt der frei gesetzten Zone (88/44), die 28,9 Zoll
    // (73 cm) entfernt lag. Am Tisch zaehlt man Diamanten, nicht Zentimeter.
    cueAfter: { along: 'follow', dist: 31.25, r: 6 },
    spin: { x: 0, y: 0.6 },
    skills: ['follow', 'position'],
    shotType: 'position',
    difficulty: 3,
    speed: 1.25,
    coachNotes: 'Oberhalb der Mitte treffen. Das Tempo bestimmt, wie weit die Weiße läuft.',
  },
  {
    slug: 'schnitt-15',
    level: 'A',
    name: 'Schnittball 15 Grad',
    description: 'Leichter Anschnitt in die Ecke.',
    object: { x: 72, y: 30 },
    pocket: 'br',
    cut: 15,
    dist: 26,
    // Zone und Tempo sind gemessen (0.20.0). Vorher stand hier (60 / 12) r8
    // bei 4,25 Tischlaengen - die hoechste Stufe der ganzen Sammlung -, und
    // die Zone war der Grund dafuer: Unter 3,75 Laengen erreichte sie kein
    // einziger Versuch. Dazwischen liegt ein Tal, in dem die Haelfte der
    // Weissen selbst faellt (125 von 250 bei 3,5).
    //
    // Der Aufbau selbst war nie das Problem. Das Trefferfenster ist bei
    // jeder Stufe von 1,0 bis 2,5 Laengen 0,33 Grad breit, voll und genau
    // mittig (+0,000); daraus folgen die 34 bis 39 % Trefferquote, und die
    // Nachbarn liegen mit 0,43 Grad (10 Grad, 46 %) und 0,38 Grad (20 Grad,
    // 41 %) genau in derselben Reihe. Erst ab 3,5 Laengen loest sich das
    // Fenster auf: Bei 4,25 ist es ueber eine Spanne von 3,75 Grad zu 85 %
    // durchloechert - was dort einlocht, prallt irgendwo ab.
    //
    // Gewaehlt ist 2,0 Laengen mit der Zone auf der gemessenen Ruhelage.
    // Nicht, weil die Guete dort am hoechsten waere - sie liegt auf jeder
    // Stufe von 1,0 bis 2,5 bei 30 bis 33 % -, sondern weil nur diese Zone
    // die Tempostufen auseinanderhaelt. Je Zone der Radius, der 85 %
    // traegt, dann dieselbe Zone gegen alle Stufen gehalten (je 750
    // Versuche, 30.11.2026):
    //
    //   (90 / 31) r3,5 fuer 1,0   -> 1,0: 86 %   aber 1,75: 89 %
    //   (89 / 30) r3,5 fuer 1,75  -> 1,75: 90 %  aber 1,0: 85 %
    //   (94 / 30) r3   fuer 1,5   -> 1,5: 94 %   1,25: 32 %, 1,0: 28 %
    //   (82 / 34) r5,5 fuer 2,0   -> 2,0: 86 %   naechstbeste 13 %
    //
    // Bei 1,0 und 1,75 liegt der Weisse an derselben Stelle - er laeuft
    // dazwischen an die kurze Bande und kommt zurueck. Eine Zone dort
    // verlangt nichts. Bei 2,0 ist sie eindeutig.
    //
    // Gegengerechnet mit anderen Startwerten als bei der Suche (7, 1007,
    // 2007; je 750 Versuche): 37 % Treffer, 86 % Zone, kein einziger
    // gefallener Weisser, 3 falsche Taschen, Guete 32 % - vorher 18 %
    // Guete bei 49 gefallenen Weissen. Der fehlerfreie Stoss endet auf
    // (82,3 / 33,6), also mitten in der Zone.
    zone: { x: 82, y: 34, r: 5.5 },
    skills: ['cut', 'position'],
    shotType: 'cut',
    difficulty: 3,
    speed: 2,
    coachNotes: 'Die Geisterkugel vor der Objektkugel sehen, nicht die Objektkugel selbst anvisieren. ' +
      'Zwei Tischlängen: Die Weiße läuft an die kurze Bande und von dort zurück in die Zone – ' +
      'ein Viertel mehr, und sie landet an der oberen Bande. ' +
      ANDERE_SEITE,
  },
  {
    slug: 'schnitt-30',
    level: 'A',
    name: 'Schnittball 30 Grad',
    description: 'Halber Ball. Die Weiße läuft im rechten Winkel weiter.',
    object: { x: 70, y: 32 },
    pocket: 'tr',
    cut: 30,
    dist: 28,
    zone: { x: 55, y: 18, r: 8 },
    // Mit etwas Nachlauf laeuft der Weisse die Tangente weiter bis in die
    // Zone: ohne Effet 8,6 Zoll daneben, mit +0,5 noch 4,6.
    spin: { x: 0, y: 0.5 },
    skills: ['cut', 'stun', 'position'],
    shotType: 'cut',
    difficulty: 4,
    speed: 2,
    coachNotes:
      'Bei Stun läuft die Weiße exakt 90 Grad zur Laufrichtung der Objektkugel. Das ist die wichtigste Linie im Positionsspiel. ' +
      ANDERE_SEITE,
  },

  // ------------------------------------------------------- ab 0.18.0 neu ---
  //
  // Die 19 Uebungen, die Stufe A auf 25 bringen. Die Reihenfolge folgt dem
  // Lernweg: erst nur lochen, dann den Weissen anhalten, dann ihn vor- und
  // zurueckholen, dann anschneiden, zuletzt die Lagen mit Hindernis.
  //
  // Zwei Zahlen stehen hier nicht so, wie das Konzept sie vorgeschlagen hat
  // (3.2: "Nachlauf 20 und 80 cm", "Rueckzieher 40 und 80 cm"). Nachgemessen
  // an den vorhandenen Uebungen: "Nachlauf mittel" schickt den Weissen 73 cm
  // weiter, "Rueckzieher kurz" holt ihn 77 cm zurueck. Die vorgeschlagenen
  // 80 cm waeren also beide Male fast dieselbe Uebung gewesen. Gewaehlt sind
  // darum Abstaende, die mit den vorhandenen eine Folge bilden:
  // 20 / 50 / 73 cm beim Nachlauf, 30 / 55 / 77 cm beim Rueckzieher.

  {
    slug: 'gerade-nah',
    level: 'A',
    since: 3,
    name: 'Gerader Ball nah',
    description: 'Die leichteste Kugel am Tisch. Nur einlochen, die Weiße darf laufen.',
    object: { x: 85, y: 12 },
    pocket: 'br',
    cut: 0,
    dist: 12,
    // Ohne Zielzone: hier zaehlt nur, ob der Ball faellt. Wo der Weisse
    // liegen bleibt, ist der naechste Schritt.
    zone: null,
    skills: ['stun'],
    shotType: 'cut',
    difficulty: 1,
    speed: 0.75,
    coachNotes:
      'Der Grundschlag: Fuß, Brücke und Queue stehen auf einer Linie. Lieber dreimal probeschwingen als einmal zu schnell stoßen.',
  },
  {
    slug: 'gerade-mittel',
    level: 'A',
    since: 3,
    name: 'Gerader Ball mittel',
    description: 'Derselbe gerade Ball aus der doppelten Entfernung.',
    object: { x: 72, y: 34 },
    pocket: 'tr',
    cut: 0,
    dist: 30,
    zone: null,
    skills: ['stun'],
    shotType: 'cut',
    difficulty: 2,
    speed: 1,
    coachNotes:
      'Mit der Entfernung wächst jeder Fehler im Stoß mit. Die Queuespitze muss gerade durchlaufen und darf nicht zur Seite ausweichen.',
  },
  {
    slug: 'stop-nah',
    level: 'A',
    since: 3,
    name: 'Stop-Shot nah',
    description: 'Gerader Ball aus kurzer Entfernung. Die Weiße bleibt auf der Stelle.',
    object: { x: 80, y: 25 },
    pocket: 'br',
    cut: 0,
    dist: 9,
    // Die Zielzone steht dort, wo der Weisse im Moment des Treffens steht -
    // gerechnet, nicht gesetzt (cueAfter mit Abstand 0).
    cueAfter: { along: 'follow', dist: 0, r: 3.5 },
    skills: ['stun', 'position'],
    shotType: 'cut',
    difficulty: 2,
    speed: 2.75,
    coachNotes:
      'Auf kurze Entfernung genügt mittig und ohne Kraft. Je weiter die Weiße läuft, desto mehr Rückwärtsdrall braucht sie zum Stehenbleiben.',
  },
  {
    slug: 'stop-mittel',
    level: 'A',
    since: 3,
    name: 'Stop-Shot mittel',
    description: 'Derselbe Stop-Shot, aber die Weiße hat einen weiten Anlauf.',
    object: { x: 70, y: 30 },
    pocket: 'tr',
    cut: 0,
    dist: 32,
    cueAfter: { along: 'follow', dist: 0, r: 4 },
    // Bis 0.19.1 stand hier kein Effet - der Hinweis verlangte einen
    // Treffpunkt unter der Mitte, die Uebung schrieb mittig vor. Ohne
    // Rueckwaertsdrall rollt der Weisse ueber 32 Zoll Anlauf an und bleibt
    // nicht stehen: gemessen 9,9 Zoll neben der Zone. Mit -0,20 sind es
    // 1,7 Zoll (Nachrechnung vom 27.11.2026).
    spin: { x: 0, y: -0.2 },
    skills: ['stun', 'position'],
    shotType: 'cut',
    difficulty: 4,
    speed: 2.75,
    coachNotes:
      'Über die Entfernung nimmt die Weiße von selbst Rolldrall an. Etwas unter der Mitte treffen, damit sie beim Kontakt genau ausgerollt ist.',
  },
  {
    slug: 'nachlauf-20',
    level: 'A',
    since: 3,
    name: 'Nachlauf ½ Diamant',
    description: 'Einlochen und die Weiße nur einen halben Diamanten weiterlaufen lassen.',
    object: { x: 72, y: 22 },
    pocket: 'br',
    cut: 0,
    dist: 16,
    // 20 cm = 7,87 Zoll auf der Stosslinie nach vorn.
    // Seit 0.132.0 ein halber Diamant (6,25 Zoll), vorher 20 cm (7,87).
    cueAfter: { along: 'follow', dist: 6.25, r: 4 },
    spin: { x: 0, y: 0.5 },
    skills: ['follow', 'position'],
    shotType: 'position',
    difficulty: 2,
    speed: 0.75,
    coachNotes:
      'Wenig ist hier schwerer als viel: oberhalb der Mitte treffen, aber sanft. Das Tempo entscheidet, nicht der Drall.',
  },
  {
    slug: 'nachlauf-50',
    level: 'A',
    since: 3,
    name: 'Nachlauf 1½ Diamanten',
    description: 'Einlochen und die Weiße anderthalb Diamanten weiterschicken.',
    object: { x: 62, y: 20 },
    pocket: 'br',
    cut: 0,
    dist: 20,
    // 50 cm = 19,69 Zoll.
    // Seit 0.132.0 anderthalb Diamanten (18,75 Zoll), vorher 50 cm (19,69).
    cueAfter: { along: 'follow', dist: 18.75, r: 5 },
    spin: { x: 0, y: 0.6 },
    skills: ['follow', 'position'],
    shotType: 'position',
    difficulty: 3,
    speed: 1,
    coachNotes:
      'Dieselbe Stelle an der Kugel wie eben, nur mehr Tempo. Wer stattdessen höher ansetzt, verliert die Kontrolle über die Richtung.',
  },
  {
    slug: 'rueckzieher-30',
    level: 'A',
    since: 3,
    name: 'Rückzieher 1 Diamant',
    description: 'Der erste Rückzieher: die Weiße kommt einen Diamanten zurück.',
    object: { x: 74, y: 25 },
    pocket: 'br',
    cut: 0,
    dist: 14,
    // 30 cm = 11,81 Zoll zurueck auf der Anspiellinie.
    // Seit 0.132.0 ein Diamant (12,5 Zoll), vorher 30 cm (11,81).
    cueAfter: { along: 'draw', dist: 12.5, r: 4.5 },
    // Bis 0.19.1 stand hier -0,6. Damit springt der Rueckweg zwischen zwei
    // Tempostufen von 3 auf 25 Zoll - die verlangten 30 cm (11,8 Zoll)
    // liegen genau in der Luecke und sind mit keiner Stufe zu treffen. Mit
    // -0,5 kommt der Weisse bei zwei Tischlaengen 10,9 Zoll zurueck, also
    // in die Zone (Nachrechnung vom 27.11.2026).
    spin: { x: 0, y: -0.5 },
    skills: ['draw', 'position'],
    shotType: 'position',
    difficulty: 2,
    speed: 2,
    coachNotes:
      'Tief treffen und durchziehen, nicht stoppen. Ein kurzer, abgebremster Stoß gibt keinen Rückwärtsdrall, nur Kraft.',
  },
  {
    slug: 'rueckzieher-55',
    level: 'A',
    since: 3,
    name: 'Rückzieher 2 Diamanten',
    description: 'Derselbe Rückzieher, die Weiße kommt zwei Diamanten zurück.',
    object: { x: 72, y: 20 },
    pocket: 'br',
    cut: 0,
    dist: 18,
    // 55 cm = 21,65 Zoll.
    // Seit 0.132.0 zwei Diamanten (25 Zoll), vorher 55 cm (21,65).
    cueAfter: { along: 'draw', dist: 25, r: 6 },
    spin: { x: 0, y: -0.7 },
    skills: ['draw', 'position'],
    shotType: 'position',
    difficulty: 3,
    speed: 2,
    coachNotes:
      'Die Queuespitze bleibt waagerecht und geht durch die Kugel hindurch. Die Weiße kommt auf derselben Linie zurück, auf der sie hingelaufen ist.',
  },
  {
    slug: 'schnitt-10-rechts',
    level: 'A',
    since: 3,
    name: 'Schnittball 10 Grad',
    description: 'Der kleinste Anschnitt. Fast gerade – und doch nicht gerade.',
    // Der Slug traegt noch die Seite: er ist die Kennung der Uebung auf den
    // Geraeten und wird nicht umbenannt, nur weil der Name sich aendert.
    object: { x: 74, y: 28 },
    pocket: 'br',
    cut: 10,
    dist: 22,
    side: 1,
    zone: null,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 2,
    speed: 1,
    coachNotes:
      'Die Geisterkugel vor der Objektkugel sehen, nicht die Objektkugel selbst. Bei 10 Grad liegt sie noch fast dahinter. ' +
      ANDERE_SEITE,
  },
  {
    slug: 'schnitt-20-rechts',
    level: 'A',
    since: 3,
    name: 'Schnittball 20 Grad',
    description: 'Ein Viertel Ball weniger. Die Objektkugel läuft deutlich zur Seite.',
    object: { x: 72, y: 26 },
    pocket: 'br',
    cut: 20,
    dist: 24,
    side: 1,
    zone: null,
    skills: ['cut'],
    shotType: 'cut',
    difficulty: 3,
    speed: 1,
    coachNotes:
      'Je dünner der Anschnitt, desto weiter wandert die Geisterkugel zur Seite. Vom Ziel aus denken, nicht von der Kugel aus. ' +
      ANDERE_SEITE,
  },
  {
    slug: 'bande-gerade',
    level: 'A',
    since: 3,
    name: 'Kugel an der Bande gerade',
    description:
      'Die Objektkugel liegt dicht an der Langbande und läuft an ihr entlang in die Ecke.',
    // Dicht, nicht fest: die Muendung der Ecktasche liegt gut einen Zoll von
    // der Bande weg, und darum zeigt die Anspiellinie eines bandennahen
    // Balles schraeg in die Bande hinein. Bei einem festliegenden Ball bliebe
    // fuer den Weissen auf dieser Linie kein Platz mehr - der Stoss waere
    // dann kein gerader.
    object: { x: 70, y: 47.5 },
    pocket: 'tr',
    cut: 0,
    dist: 24,
    zone: null,
    skills: ['rail', 'stun'],
    shotType: 'cut',
    // Von 4 auf 3 (0.20.0). Guete 67 %, Trefferfenster 1,03 Grad - beides
    // im oberen Drittel der Stufe A. Keine 2, weil die Bande hier eine
    // eigene Faehigkeit ist: Der Ball wirkt voller, als er ist, und das
    // misst die Nachrechnung nicht mit.
    //
    // Die Mitte des Fensters liegt bei +0,38 Grad, also nicht auf der
    // gezeichneten Linie. Das ist kein Fehler, sondern die Bande selbst:
    // Nach unten endet das Fenster bei -0,13 Grad, nach oben reicht es bis
    // +0,88 - wer zu voll trifft, dem fuehrt die Bande den Ball trotzdem
    // in die Tasche. Zieht man den Ball von ihr weg, schrumpft das Fenster
    // mit und rueckt auf die Linie: bei 4,88 Zoll Luecke 0,48 Grad mit
    // Mitte +0,05, bei 8,88 Zoll 0,38 Grad mit Mitte +0,00. Die Bande ist
    // hier also knapp 0,65 Grad Fenster wert - fast zwei Drittel. Genau das
    // meint der Hinweis mit "Hier hilft die Bande" (gemessen 30.11.2026 mit
    // dem Gitter der Sammlung, 0,025 Grad Schritt ueber +-2 Grad).
    difficulty: 3,
    speed: 1,
    coachNotes:
      'Kugeln an der Bande wirken voller, als sie sind. Hier hilft die Bande: liegt das Queue parallel zu ihr, stimmt die Richtung meist schon.',
  },
  {
    slug: 'luecke-breit',
    level: 'A',
    since: 3,
    name: 'Durch die Lücke',
    description: 'Zwei Störkugeln stehen im Weg. Die Weiße muss zwischen ihnen durch.',
    object: { x: 75, y: 25 },
    pocket: 'br',
    cut: 0,
    dist: 20,
    // Jeder Stoerball 3,2 Zoll von der Anspiellinie: zwischen ihren Kanten
    // bleiben 4,15 Zoll, nicht ganz zwei Ballbreiten.
    gate: { offset: 3.2, numbers: [4, 5] },
    zone: null,
    skills: ['stun'],
    shotType: 'cut',
    difficulty: 3,
    speed: 1,
    coachNotes:
      'Nicht auf die Lücke schauen, sondern auf die Geisterkugel. Wer das Hindernis anvisiert, spielt darauf zu. ' +
      'Mögliche Variante: Klappt das sicher, die beiden Störkugeln enger zusammenstellen – ' +
      'dann zeigt sich jeder krumme Stoß.',
  },
  {
    slug: 'wachsende-linie',
    level: 'A',
    since: 3,
    name: 'Wachsende Linie',
    description:
      'Gerader Ball, der mit jedem Treffer länger wird: die Weiße nach jedem Erfolg einen Diamanten weiter zurücklegen.',
    // Die Uebung waechst, das Datenmodell nicht: ein Aufbau hat eine Lage,
    // keine Folge von Lagen (Konzept 12, "Progressive Uebungen"). Gespeichert
    // ist deshalb der kuerzeste Stand, und die Trainerhinweise sagen, wie es
    // weitergeht. Die Richtung ist flach gewaehlt, damit die Linie bis zu
    // vier Diamanten wachsen kann, ohne dass der Weisse in die Bande laeuft.
    object: { x: 70, y: 8 },
    pocket: 'br',
    cut: 0,
    dist: 12,
    zone: null,
    skills: ['stun'],
    shotType: 'cut',
    difficulty: 3,
    speed: 1,
    coachNotes:
      'Fällt die Kugel, die Weiße einen Diamanten (etwa 32 cm) weiter nach hinten legen – immer auf derselben Linie. Fällt sie nicht, einen Diamanten zurück. Vier Diamanten sind das Ziel.',
  },
]
