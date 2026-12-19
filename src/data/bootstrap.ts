/** Erstbefuellung beim ersten Start. */

import { db } from './db'
import { RETIRED_IDS, seedIdsSince, seedShots } from './seed/drills'
import { PLAYER_COLORS } from './repositories/players'
import { deleteShot } from './repositories/shots'
import { DEFAULT_SETTINGS, getSettings, updateSettings } from './repositories/settings'
import { newId } from '@/domain/shot'
import type { Shot } from '@/domain/types'
import { transliterate } from '@/domain/text'
import { speedFromLegacy } from '@/domain/tempo'

/**
 * Version der Uebungssammlung. Erhoehen, wenn neue Uebungen dazukommen oder
 * sich der Aufbau vorhandener aendert - sonst bleiben auf vorhandenen
 * Geraeten die alten stehen.
 *
 * 2: Drei gerade Stoesse lagen so, dass der Weisse an die Bande geklemmt
 *    wurde und aus dem geraden Ball ein Schnitt von 17 bis 29 Grad wurde.
 *    Dazu der Kick, dessen Weisser gespiegelt statt gerechnet wurde.
 * 3: Stufe A vollstaendig - 19 neue Uebungen. Die erste Auslieferung, die
 *    die Sammlung erweitert statt sie zu korrigieren; dafuer braucht die
 *    Regel beim Einspielen die Angabe `since` (siehe seedUpdates).
 * 4: Vier Spiegel-Uebungen zurueckgezogen (RETIRED_IDS), dafuer der Hinweis
 *    auf die andere Seite bei jedem Schnittball. Die Erhoehung gilt dem
 *    Hinweis: ein geaenderter Text erreicht ein Geraet nur so. Das Wegraeumen
 *    laeuft ueber eine eigene Regel und braucht sie nicht.
 * 5: "Durch die enge Luecke" zurueckgezogen - dieselbe Uebung mit engerem
 *    Tor. Die Abstufung steht jetzt als Variante im Hinweis des Originals.
 * 6: "Seiteneffet rechts" zurueckgezogen - Spiegelbild von "Seiteneffet
 *    links", das Effet eingeschlossen. Die verbliebene heisst jetzt
 *    "Seiteneffet ueber die Bande" und nennt beide Seiten im Hinweis;
 *    Name und Hinweis erreichen ein Geraet nur ueber diese Erhoehung.
 * 7: Bandenwege an der richtigen Linie gespiegelt und "Ball an der Bande"
 *    von der Bande weggerueckt (0.19.1). Vier Uebungen aendern dadurch ihre
 *    Lage - das sind andere Baelle auf dem Tisch, nicht nur ein anderer
 *    Text.
 * 8: Tempo in Tischlaengen, Zielzonen aus der Nachrechnung gesetzt (0.19.2).
 *    Alle 38 Uebungen aendern sich: jede im Tempo, zehn zusaetzlich im Drall
 *    oder in der Zielzone.
 * 9: Schwierigkeiten der Stufe B aufgefaechert und der Safe von 8 auf 6
 *    (0.19.3). Sechs Uebungen aendern nur diese Zahl - sie wirkt auf den
 *    Vorschlag des Coaches und auf das Rating, erreicht ein Geraet aber
 *    nur ueber diese Erhoehung.
 * 10: Der Weg des Objektballs beim Safe endet dort, wo der Ball wirklich
 *    liegen bleibt, statt in der Ecke unten rechts (0.19.5). Das ist ein
 *    anderes Bild auf dem Tisch und erreicht ein Geraet nur so.
 * 11: Sechs Uebungen berichtigt (0.20.0). Der Kick wertet die Beruehrung
 *    statt des Einlochens - ohne diese Erhoehung bliebe er auf einem Geraet
 *    unspielbar, weil er dort weiter das Einlochen verlangte (gemessen: zwei
 *    von 161 Stossrichtungen lochen ein). Dazu drei neue Tempi, bei denen
 *    der Weisse nicht mehr selbst faellt: Mitteltasche im Schnitt,
 *    Karambolage (zusaetzlich mit Rueckzieher) und Schnittball 45 Grad
 *    (zusaetzlich mit neuer Zielzone). Und zwei, die bei fehlerfreiem Stoss
 *    gar nicht aufgingen: Mitteltasche aus der Entfernung (mehr Tempo und
 *    verschobene Zielzone) und Bandenball ueber die Langbande (der
 *    Objektball liegt anders). Dazu der Schnittball 15 Grad: 2,0 statt 4,25
 *    Tischlaengen und die Zielzone von (60 / 12) r8 auf (82 / 34) r5,5 -
 *    die alte Zone war unter 3,75 Laengen nicht zu erreichen und erzwang
 *    damit ein Tempo, bei dem 49 von 750 Weissen selbst fielen. Und zwei
 *    Schwierigkeiten auf die gemessene Stelle gerueckt: Mitteltasche aus
 *    der Entfernung von 4 auf 2, Ball an der Bande gerade von 4 auf 3.
 * 12: Zwei Uebungen wechseln die Stufe (0.20.1). Mitteltasche im Schnitt von
 *    B nach A mit Schwierigkeit 3 statt 4, Schnittball 45 Grad von B nach C
 *    mit 7 statt 6. Die Stufe ordnet heute die Sammlung (Filter, Sortierung
 *    und das Schild an der Uebung) und soll spaeter entscheiden, was ohne
 *    Anmeldung zu sehen ist - frei ist dann genau Stufe A (Konzept E2; die
 *    Schranke gibt es noch nicht, heute bekommt jedes Geraet alle 38). Die
 *    Schwierigkeit wirkt auf den Vorschlag des Coaches und auf das Rating.
 *    Beides erreicht ein Geraet nur ueber diese Erhoehung, denn 11 ist am
 *    30.11.2026 veroeffentlicht worden. Eigens noetig ist die Erhoehung auch
 *    deshalb, weil migrateLevels nur dort eine Stufe einsetzt, wo noch keine
 *    steht (levelUpdates), und eine *geaenderte* Stufe damit nicht
 *    erreicht - das ist die erste Stufe, die sich aendert. Wer eine eigene
 *    Fassung einer der beiden Uebungen uebernommen hat, behaelt seine Stufe
 *    und seine Zahl; darauf weist der Hinweis auf die ueberarbeitete
 *    Vorlage hin (seedStamp).
 * 13: "Mitteltasche im Schnitt" traegt nur noch die Faehigkeit 'cut'
 *    (0.20.2). Die Stellungsfaehigkeit war ein Rest aus der Zeit mit
 *    Zielzone (bis 0.19.2). Die Faehigkeiten heben das Rating (skills.ts)
 *    und steuern den Vorschlag des Coaches (coach.ts) - auf einem Geraet,
 *    das 12 geladen hat, schriebe die Uebung sonst weiter eine Faehigkeit
 *    gut, die sie nicht prueft.
 * 14: "Cluster oeffnen" wertet beide Haelften seiner Aufgabe (0.20.3): den
 *    gefallenen Ball und den geoeffneten Cluster, je fuenf Punkte, und
 *    spielt dafuer 2,25 statt 2,5 Tischlaengen. Ohne diese Erhoehung bliebe
 *    die Uebung auf einem Geraet bei der alten Wertung stehen - und damit
 *    bei der halben Aufgabe, denn die Beschreibung verlangt seit der ersten
 *    Fassung beides.
 * 15: "Der endlose Lauf" kommt dazu (0.23.0) - die erste Uebung mit der
 *    Wertungsart "Serie". Ohne diese Erhoehung bekaeme sie niemand, der
 *    die App schon einmal gestartet hat: im Bestand fehlen eine neue und
 *    eine geloeschte Uebung gleichermassen, und nur die Angabe "since"
 *    trennt die beiden Faelle.
 * 16: Derselbe endlose Lauf, richtig aufgebaut (0.23.2). 15 ist am
 *    04.12.2026 veroeffentlicht worden, wer sie geladen hat, haette sonst
 *    fuer immer die falsche Fassung: sechs Baelle in zwei Reihen laengs des
 *    Tisches statt je drei an den beiden Enden. Das sind andere Baelle auf
 *    dem Tisch, dazu ein anderer Name und kuerzere Texte.
 * 17: "Sechs Bandenbälle, der Reihe nach" kommt dazu (0.24.0) - wieder eine
 *    Serie, diesmal mit sechs Baellen, die an den Langbanden festliegen.
 *    Ohne diese Erhoehung bekaeme sie niemand, der die App schon einmal
 *    gestartet hat.
 * 18: "Geschwindigkeits-Kontrolle" kommt dazu (0.29.0), Uebung 01 von
 *    SFA-Teil 0 - die erste Uebung mit festem Aufbau statt gerechnetem
 *    Stoss (aufbau.ts): vier Weisse, Laufwege, Zielfelder.
 * 19: Die Oberflaeche sagt "Kugel" statt "Ball" (0.30.0) - die Texte der
 *    mitgelieferten Uebungen ziehen mit, fuenf Namen eingeschlossen. Die
 *    Geschwindigkeits-Kontrolle spielt jetzt vier Objektkugeln direkt statt
 *    vier Weisse, mit den Regeln der Uebung im Hinweis.
 * 20: "Geschwindigkeits-Kontrolle vom Kopffeld" kommt dazu (0.31.0),
 *    Uebung 02 von SFA-Teil 0: drei Gassen aus je zwei Stoerkugeln, drei
 *    Weisse im Kopffeld, ein Zielfeld ueber drei Viertel des Tisches.
 * 21: "Winkel-Bälle" kommt dazu (0.33.0), Uebung 03 von SFA-Teil 0:
 *    fuenf Objektkugeln in einer Reihe vor der Kopfbande, der Reihe nach
 *    in dieselbe Ecktasche, der Weisse frei in einem Feld.
 * 22: "Nachlauf-Wirkung" kommt dazu (0.34.0), Uebung 04 von SFA-Teil 0:
 *    fuenf Kugeln quer vor dem Mittelloch, je ein Weisser auf der
 *    Geraden dahinter, beide Kugeln sollen in dieselbe Tasche fallen.
 * 23: "Rücklauf-Wirkung" kommt dazu (0.35.0), Uebung 05 von SFA-Teil 0:
 *    derselbe Aufbau wie Uebung 04, diesmal mit Zugball - der Weisse
 *    laeuft zurueck an die untere Bande.
 * 24: "Kleiner Positionsbereich" kommt dazu (0.36.0), Uebung 06 von
 *    SFA-Teil 0: drei Kugeln vor der Fussbande, alle drei in einer
 *    Aufnahme, Reihenfolge und Taschen frei.
 * 25: Die "Rücklauf-Wirkung" zeichnet den Rueckweg anders (0.36.1): eine
 *    Linie vom Kontaktpunkt an die Bande statt Hin- und Rueckweg
 *    uebereinander.
 * 26: Im Text des "Kleinen Positionsbereichs" steht ein geschuetztes
 *    Leerzeichen vor dem Prozentzeichen (0.36.2).
 * 27: "Kleiner Positionsbereich – endlos" kommt dazu (0.37.0), der zweite
 *    Teil von Uebung 06: drei Kugeln vor der Kopfbande, bis zu dreimal
 *    abraeumen in einer Aufnahme.
 * 28: "Großer Positionsbereich" kommt dazu (0.38.0), Uebung 07 von SFA-Teil 0:
 *    vor jeder Tasche eine Kugel, der Reihe nach in ihre Tasche.
 * 29: "Großer Positionsbereich – endlos" kommt dazu (0.39.0), der zweite Teil
 *    von Uebung 07: drei Kugeln an der unteren Bande, immer wieder aufgesetzt.
 * 30: "Press-Bande" kommt dazu (0.40.0), Uebung 08 von SFA-Teil 0: vier
 *    Kugeln an der Bande, je einen Diamanten vor einer Ecke.
 * 31: Die fuenf "Standardbälle" kommen dazu (0.41.0), zusammen Uebung 09
 *    von SFA-Teil 0.
 * 32: "8-Ball-Situation" kommt dazu (0.42.0), Uebung 10 von SFA-Teil 0:
 *    fuenf Kugeln und die Acht, angesagt, die Acht zuletzt.
 * 33: Das Feld der "Winkel-Bälle" heisst "Ball in Hand" statt "Weißer frei"
 *    und traegt die Schrift unter dem Weissen statt darueber (0.42.1).
 * 34: "Geschwindigkeits-Kontrolle in Viertel-Schritten" kommt dazu (0.45.0):
 *    vier Kugeln laengs auf vier Bahnen, Speed 1 bis 1,75.
 * 35: "Stoß-Geschwindigkeit 1–4" kommt dazu (0.46.0), Uebung 01 von
 *    SFA-Teil 1: vier Kugeln, eine bis vier Tischlaengen ins Zielfeld.
 * 36: "Stoß-Geradlinigkeit" kommt dazu (0.47.0), Uebung 02 von SFA-Teil 1:
 *    drei Weisse durch Gassen an die Kopfbande und zurueck.
 * 37: "Nachlauf in die Ecke" kommt dazu (0.48.0), Uebung 03 von SFA-Teil 1:
 *    sechs Kugeln mit Nachlauf in die Ecktaschen an der Kopfbande.
 * 38: "Rücklauf über die Bande" kommt dazu (0.49.0), Uebung 04 von SFA-Teil 1:
 *    derselbe Aufbau mit Zugball, ueber die kurze Bande in die Zone.
 * 39: "Kleiner Positionsbereich 1" kommt dazu (0.50.0), Uebung 05a von
 *    SFA-Teil 1: fuenf Kugeln im Bogen um die obere Mitteltasche.
 * 40: "Kleiner Positionsbereich 2" kommt dazu (0.51.0), Uebung 05b von
 *    SFA-Teil 1: fuenf Kugeln aneinander an der Kopfbande.
 * 41: "Großer Positionsbereich 1" kommt dazu (0.52.0), Uebung 06a von
 *    SFA-Teil 1: sechs Kugeln auf zwei Querlinien, zwei Ecktaschen.
 * 42: "Großer Positionsbereich 2" kommt dazu (0.53.0), Uebung 06b von
 *    SFA-Teil 1: dieselben sechs Kugeln auf der Laengsmitte.
 * 43: "Bälle Press Bande 1" kommt dazu (0.54.0), Uebung 07a von SFA-Teil 1:
 *    sechs Kugeln fest an der Bande, frei in die vier Ecken.
 * 44: "Bälle Press Bande 2" kommt dazu (0.55.0), Uebung 07b von SFA-Teil 1:
 *    zehn Kugeln fest an der Bande, ohne Ball in Hand.
 * 45: "Endlos-Positionsübung" kommt dazu (0.56.0), Uebung 08 von SFA-Teil 1:
 *    7, 8, 9 auf den Punkten, bis zu dreimal abraeumen.
 * 46: die fuenf Standardbaelle von SFA-Teil 1 kommen dazu (0.57.0), Uebung
 *    09: Langer gerader Ball, Langer winkliger Ball, Kugel vor der langen
 *    Bande, vor der Mitteltasche und vor der kurzen Bande.
 * 47: "9-Ball-Situation" kommt dazu (0.58.0), Uebung 10 von SFA-Teil 1.
 * 48: In den Hinweisen der Standardbaelle und der Positionsuebungen heisst
 *    der Mittelwert "Mittel" statt "Schnitt" (0.59.1).
 * 49: "Winkel-Staffel" kommt dazu (0.62.0), Uebung 1.0 von Technik-Level 0:
 *    fuenf Kugeln quer vor der Mitteltasche, Ball in Hand in zwei Feldern.
 * 50: Der Hinweis der Winkel-Staffel sagt, wie die Lage des Weissen im Feld
 *    den Schnitt bei Kugel 5 veraendert (0.62.2).
 * 51: "Reihenfolge und Taschen-Ansage" kommt dazu (0.63.0), Uebung 2.0 von
 *    Technik-Level 0: vier Kugeln in den Ecken, Tasche frei mit Ansage.
 * 52: "Stoppball" kommt dazu (0.65.0), Uebung 1.0 von Technik-Level 1:
 *    sechs gerade Stoesse in die linken Ecken, Zusatzpunkt fuer den exakten Stopp.
 * 53: "Austauschball", "Zugball" und "Nachlaeufer" kommen dazu (0.66.0); mit
 *    dem Stoppball bilden sie die Familie "Die Vier Amigos".
 * 54: "Standard-Position 1" bis "8" kommen dazu (0.67.0), Uebung 5.0 von
 *    Technik-Level 1: acht Lagen mit je einer Positionszone.
 * 55: "4x4 Kugeln versenken" kommt dazu (0.68.0), Uebung 6.0 von
 *    Technik-Level 1: 16 Stoesse vom Mittelpunkt in alle sechs Taschen.
 * 56: "Treffsicherheit fuer Einsteiger II" kommt dazu (0.69.0), Uebung 8.0 von
 *    Technik-Level 1: eine Kugel von 20 Stellen in dieselbe Ecke.
 * 57: "6-Kugeln-Positionsuebung 1" kommt dazu (0.70.0), Uebung 9.0 von
 *    Technik-Level 1: sechs Kugeln, Reihenfolge und Tasche frei.
 * 58: "Endlos-Position im kleinen Bereich" kommt dazu (0.71.0), Uebung 7.0
 *    von Technik-Level 1: 7, 8, 9 vor einer Ecke, endlos, hoechstens dreimal.
 * 59: "Stoss-Geschwindigkeit 1-4" nennt keinen festen Zielwert mehr (0.72.0):
 *    sie steht jetzt auch in SFA-Teil 2, dort mit 4 statt 3,33.
 * 60: "Stoss-Geradlinigkeit Speed 3" kommt dazu (0.73.0), Uebung 02 von
 *    SFA-Teil 2: dreimal durch die Gasse, Zone am Kopfende.
 * 61: "Nachlauf in die Tasche" kommt dazu (0.74.0), Uebung 03 von SFA-Teil 2:
 *    drei Diamanten Anlauf, Position zaehlt nur in der Tasche.
 * 62: "Ruecklauf in die Zone" kommt dazu (0.75.0), Uebung 04 von SFA-Teil 2:
 *    Kugeln dicht an der Bande, langer Zugball, Fussbande erlaubt.
 * 63: "Kleiner Positionsbereich 3" kommt dazu (0.76.0), Uebung 05 von
 *    SFA-Teil 2: zehn Kugeln der Reihe nach in eine Ecke.
 * 64: "Kleiner Positionsbereich 4" kommt dazu (0.77.0), zweiter Teil von
 *    Uebung 05 in SFA-Teil 2: zwei Spalten, lange Stoesse in die fernen Ecken.
 * 65: "Grosser Positionsbereich 3" kommt dazu (0.78.0), Uebung 06 von
 *    SFA-Teil 2: zehn Kugeln auf Kopf- und Fusspunkt, quer ueber den Tisch.
 * 66: "Grosser Positionsbereich 4" kommt dazu (0.79.0), zweiter Teil von
 *    Uebung 06 in SFA-Teil 2: zehn Kugeln auf der Laengsmitte.
 * 67: "Baelle Press Bande 3" kommt dazu (0.80.0), Uebung 07 von SFA-Teil 2:
 *    sechs Kugeln an einer langen Bande, Start auf dem Mittelpunkt.
 * 68: "Baelle Press Bande 4" kommt dazu (0.81.0), erster Teil von Uebung 07
 *    in SFA-Teil 2: eine Kugel press an der Bande, der Weisse durch fuenf
 *    Gassen.
 * 69: "Endlos-Uebung" kommt dazu (0.82.0), Uebung 08 von SFA-Teil 2: fuenf
 *    Kugeln auf der Laengsmitte, bis 15 in Serie.
 * 70: die fuenf "Standardpositionsbaelle" kommen dazu (0.83.0), Uebung 09
 *    von SFA-Teil 2: ein Punkt nur mit Kugel und Position.
 * 71: "9-Ball-Situation 2" kommt dazu (0.84.0), Uebung 10 von SFA-Teil 2:
 *    eine neue feste 9-Ball-Lage, fuenf Kugeln an der Bande.
 * 72: "Geradlinigkeit und Fokussierung 1" kommt dazu (0.85.0), Uebung 1.0
 *    von Technik-Level 2: 15 gerade Baelle, der Weisse an der Bande.
 * 73: "Winkelball und Fokussierung 1" kommt dazu (0.86.0), Uebung 2.0 von
 *    Technik-Level 2: zwei Fuenfergruppen, der Weisse an der Bande.
 * 74: "Alternative 9-Ball-Uebung" kommt dazu (0.87.0), Uebung 3.0 von
 *    Technik-Level 2: eine feste 9-Ball-Lage.
 * 75: "Endlos Press Bande" kommt dazu (0.88.0), Uebung 4.0 von
 *    Technik-Level 2: vier Kugeln fest an der Bande, endlos.
 * 76: die acht "Standardpositionen fuer Fortgeschrittene" kommen dazu
 *    (0.89.0), Uebung 5.0 von Technik-Level 2.
 * 77: "Spielball-Richtungsuebung 1" kommt dazu (0.90.0), Uebung 6.0 von
 *    Technik-Level 2: Kugel A und sieben Karambolage-Ziele.
 * 78: "Spielball-Richtungsuebung 2" kommt dazu (0.91.0), Uebung 7.0 von
 *    Technik-Level 2: Karambolage ueber zwei Banden.
 * 79: "Stoss-Geradlinigkeit Speed 4" kommt dazu (0.92.0), Uebung 1 von
 *    SFA-Teil 3.
 * 80: "Ruecklaeufer" kommt dazu (0.93.0), Uebung 2 von SFA-Teil 3.
 * 81: "Kleiner Positionsbereich 5" kommt dazu (0.94.0), Uebung 3a von
 *    SFA-Teil 3.
 * 82: "Kleiner Positionsbereich 6" kommt dazu (0.95.0), Uebung 3b von
 *    SFA-Teil 3.
 * 83: "Grosser Positionsbereich 5" kommt dazu (0.96.0), Uebung 4a von
 *    SFA-Teil 3.
 * 84: "Grosser Positionsbereich 6" kommt dazu (0.97.0), Uebung 4b von
 *    SFA-Teil 3.
 * 85: "Winkel-Reihe 1" kommt dazu (0.98.0), Uebung 5a von SFA-Teil 3.
 * 86: "Winkel-Kreuz" kommt dazu (0.99.0), Uebung 5b von SFA-Teil 3.
 * 87: "Lange Baelle 1" kommt dazu (0.100.0), Uebung 6a von SFA-Teil 3.
 * 88: "Lange Baelle 2" kommt dazu (0.101.0), Uebung 6b von SFA-Teil 3.
 * 89: "9-Ball-Situation 3" kommt dazu (0.102.0), Uebung 7a von SFA-Teil 3.
 * 90: "9-Ball-Situation 4" kommt dazu (0.103.0), Uebung 7b von SFA-Teil 3.
 * 91: "Bandenbaelle" kommt dazu (0.104.0), Uebung 8 von SFA-Teil 3.
 * 92: Die fuenf Standardpositionsbaelle nennen keinen festen Zielwert mehr
 *    (0.105.0): Sie sind jetzt auch Uebung 9 von SFA-Teil 3, mit Zielwert 3.
 * 93: "Baelle Press Bande 5" kommt dazu (0.106.0), Uebung 10a von SFA-Teil 3.
 * 94: "Baelle Press Bande 6" kommt dazu (0.107.0), Uebung 10b von SFA-Teil 3.
 * 95: "Zugball-Dosierung" kommt dazu (0.109.0), Uebung 1.0 von Technik-Level 3.
 * 96: "Ueber die Bande" kommt dazu (0.110.0), Uebung 2.0 von Technik-Level 3.
 * 97: "Spot on the Wall" mit 1, 2 und 3 Banden kommt dazu (0.112.0), die
 *    ersten Uebungen des Workouts Banden-Systeme.
 * 98: "Positionsuebung" kommt dazu (0.113.0), Uebung 3.0 von Technik-Level 0.
 * 99: "Positionsuebung Nach- und Ruecklaeufer" a und b kommen dazu (0.114.0),
 *    Uebung 4.0 von Technik-Level 0.
 * 100: "Positionsuebung Winkel" a und b kommen dazu (0.115.0), Uebung 5.0 von
 *    Technik-Level 0.
 * 101: Bei "Positionsuebung Nach- und Ruecklaeufer" liegen die Zielkugeln
 *    fest an der Bande (0.115.1).
 * 102: "Halbkreis Mitteltasche" a und b kommen dazu (0.116.0), Uebung 6.0 von
 *    Technik-Level 0.
 * 103: "Mal-System kurze Bande" Ecke und Mitteltasche kommen dazu (0.117.0),
 *    Uebung 2.0 von Banden-Systeme.
 * 104: "2-Minuten-Challenge" kommt dazu (0.118.0), Uebung 7.0 von
 *    Technik-Level 0.
 * 105: "Safe hinter die 9" kommt dazu (0.119.0), Uebung 1.0 von
 *    Safe-Sicherheitsspiel.
 * 106: "Safe ueber drei Banden" kommt dazu (0.120.0), Uebung 2.0 von
 *    Safe-Sicherheitsspiel.
 * 107: "Safe-Endlos: Bande gegen Bande" kommt dazu (0.121.0), Uebung 3.0 von
 *    Safe-Sicherheitsspiel.
 * 108: Die Felder der drei Safe-Uebungen haben einen duennen Rahmen und
 *    keine Beschriftung mehr (0.121.1).
 * 109: Fuenf Safe-Uebungen nach dem PDF "BU Exam VI" kommen dazu (0.122.0),
 *    Uebung 4.0 bis 8.0 von Safe-Sicherheitsspiel.
 * 110: Fuenf weitere nach BU Exam VI, Nr. 6 bis 10 (0.123.0), Uebung 9.0
 *    bis 13.0 von Safe-Sicherheitsspiel.
 * 111: Nr. 11 bis 15 nach BU Exam VI (0.124.0), Uebung 14.0 bis 18.0.
 * 112: Nr. 16 bis 20 nach BU Exam VI (0.125.0), Uebung 19.0 bis 23.0.
 * 113: Stosspunkt und Stosspunkt-Symbol fuer die 20 Safe-Uebungen nach BU Exam VI (0.126.0).
 * 114: Die Referenzlinien 1 bis 3 nach Ralph Eckert (0.127.0), Uebung 1.0 bis 3.0
 *    von Referenz-Linien.
 * 115: Neue Faehigkeiten Tempo, Gerader Stoss und Abraeumen (0.130.0) an 23
 *    Uebungen, dazu Seiteneffet bei "Auseinander, Weiss an die lange Bande".
 * 116: Nachlauf und Rueckzieher in Diamanten statt Zentimetern (0.132.0):
 *    Zielstrecken 1/2, 1 1/2, 2 1/2 und 1, 2 Diamanten, neue Namen.
 */
export const SEED_VERSION = 116

let running: Promise<void> | null = null

/**
 * Legt Standardspieler und Uebungen an.
 *
 * Geloeschte Uebungen kommen nicht zurueck, und eine eigene Fassung einer
 * mitgelieferten Uebung bleibt stehen - auch wenn die Sammlung aktualisiert
 * wird. Siehe die Regel beim Einspielen weiter unten.
 *
 * Mehrfachaufrufe sind ungefaehrlich: parallele Aufrufe teilen sich denselben
 * Lauf, und das Anlegen des ersten Spielers passiert in einer Transaktion.
 * Ohne beides entstuenden bei zwei gleichzeitigen Starts zwei Spieler.
 */
export function bootstrap(): Promise<void> {
  if (!running) running = run().finally(() => (running = null))
  return running
}

async function run(): Promise<void> {
  await db.transaction('rw', db.players, db.settings, async () => {
    const settings = await getSettings()
    const count = await db.players.count()

    if (count === 0) {
      const player = {
        id: newId(),
        name: 'Spieler 1',
        color: PLAYER_COLORS[0],
        skillRatings: {},
        createdAt: Date.now(),
      }
      await db.players.add(player)
      await updateSettings({ activePlayerId: player.id })
      return
    }

    if (!settings.activePlayerId || !(await db.players.get(settings.activePlayerId))) {
      const first = await db.players.orderBy('name').first()
      if (first) await updateSettings({ activePlayerId: first.id })
    }
  })

  // Vor dem Einspielen: Die Sammlung bringt Tempi in Tischlaengen mit, der
  // Bestand traegt noch die alte Zahl ohne Einheit.
  await migrateSpeedScale()

  const settings = await getSettings()
  if (settings.seededVersion < SEED_VERSION) {
    const fresh = seedShots()
    const stored = await db.shots.bulkGet(fresh.map((s) => s.id))
    const updates = seedUpdates(
      fresh,
      stored,
      settings.seededVersion === 0,
      // Was es auf diesem Geraet noch nie gab, kann dort auch niemand
      // geloescht haben.
      seedIdsSince(settings.seededVersion),
    )
    if (updates.length > 0) await db.shots.bulkPut(updates)
    await updateSettings({ seededVersion: SEED_VERSION })
  }

  await migrateTheme()
  await migrateDrillTexts()
  await migrateSeedStamps()
  await migrateLevels()
  await migrateRetired()
}

/**
 * Version der Tempo-Skala.
 *
 * 1 (bis 0.19.1): eine Zahl von 1 bis 10 ohne Einheit. Die Nachrechnung hat
 *   belegt, dass sie nichts bedeutete.
 * 2 (ab 0.19.2): Tischlaengen - der Weg, den der Weisse von der Kopflinie aus
 *   allein rollen wuerde. Siehe domain/tempo.ts.
 */
export const SPEED_SCALE_VERSION = 2

/**
 * Rechnet gespeicherte Tempi auf Tischlaengen um.
 *
 * Betrifft jede Uebung auf dem Geraet, auch die selbstgebaute: Der Wert steht
 * im selben Feld und wird ab jetzt anders gelesen. Wer nichts umrechnet,
 * bekaeme aus "Tempo 8" ploetzlich einen Stoss ueber acht Tischlaengen.
 *
 * Laeuft vor dem Einspielen der Sammlung, damit die neuen, gemessenen Tempi
 * der mitgelieferten Uebungen nicht gleich wieder umgerechnet werden.
 */
async function migrateSpeedScale(): Promise<void> {
  const settings = await getSettings()
  if (settings.speedScaleVersion >= SPEED_SCALE_VERSION) return

  const alle = await db.shots.toArray()
  const updates = speedScaleUpdates(alle)
  if (updates.length > 0) await db.shots.bulkPut(updates)
  await updateSettings({ speedScaleVersion: SPEED_SCALE_VERSION })
}

/**
 * Reine Form derselben Regel - ohne Datenbank pruefbar.
 *
 * @param shots Alle gespeicherten Uebungen.
 * @returns Die Uebungen, deren Tempo sich aendert.
 */
export function speedScaleUpdates(shots: Shot[]): Shot[] {
  return shots.flatMap((alt) => {
    const speed = speedFromLegacy(alt.attributes.speed)
    if (speed === alt.attributes.speed) return []
    return [{ ...alt, attributes: { ...alt.attributes, speed } }]
  })
}

/**
 * Raeumt Uebungen weg, die nicht mehr mitgeliefert werden.
 *
 * Das Gegenstueck zum Einspielen: das schreibt nur und loescht nie, also
 * bliebe eine zurueckgezogene Vorlage fuer immer auf dem Geraet stehen - auf
 * dem des Nutzers, nicht in der Sammlung, und niemand koennte sich erklaeren,
 * woher sie kommt.
 *
 * Weggeraeumt wird nur die unberuehrte Vorlage. Wer eine solche Uebung im
 * Baukasten bearbeitet hat (builtIn === false), hat sie zu seiner gemacht;
 * sie zu loeschen hiesse, fremde Arbeit wegzuwerfen, weil wir unsere Meinung
 * geaendert haben. Dieselbe Abwaegung wie beim Einspielen.
 *
 * Einen Versionszaehler braucht es nicht: nach dem ersten Lauf findet die
 * Regel nichts mehr.
 */
export async function migrateRetired(ids: string[] = Object.keys(RETIRED_IDS)): Promise<void> {
  const stored = await db.shots.bulkGet(ids)
  // Derselbe Weg wie das Loeschen von Hand: mit der Uebung gehen ihre
  // Einheiten und ihre Eintraege in eigenen Workouts. Ein blosses
  // bulkDelete liess dort "nicht mehr in deiner Sammlung" stehen (Befund 89).
  for (const id of retiredRemovals(ids, stored)) await deleteShot(id)
}

/**
 * Reine Form derselben Regel - ohne Datenbank pruefbar.
 *
 * @param ids Die zurueckgezogenen Kennungen.
 * @param stored Der gespeicherte Stand zu denselben Ids, in derselben Folge.
 * @returns Die Ids, die geloescht werden duerfen.
 */
export function retiredRemovals(ids: string[], stored: (Shot | undefined)[]): string[] {
  return ids.filter((_id, i) => stored[i]?.builtIn === true)
}

/**
 * Was eine Einspielung der Sammlung schreiben darf.
 *
 * Beim ersten Lauf kommt die ganze Sammlung ins Haus. Jeder spaetere Lauf -
 * eine Auslieferung mit erhoehter SEED_VERSION - fasst nur an, was noch da und
 * noch mitgeliefert ist:
 *
 * - Ein geloeschter Stoss fehlt im Bestand und bleibt geloescht. Vorher
 *   schrieb bulkPut die ganze Sammlung zurueck und holte ihn wieder.
 * - Ein Stoss, den der Baukasten gespeichert hat, traegt builtIn === false und
 *   ist damit die Fassung des Nutzers. Vorher gingen Name, Notizen und Aufbau
 *   beim naechsten Update verloren; nur der Favorit blieb stehen.
 *
 * Eine neue Uebung fehlt im Bestand aber genauso wie eine geloeschte - am
 * Bestand allein sind die zwei Faelle nicht zu unterscheiden. Bis 0.17.0 fiel
 * das nicht auf, weil jede Erhoehung der SEED_VERSION nur vorhandene Vorlagen
 * korrigierte. Mit 0.18.0 waechst die Sammlung zum ersten Mal, und ohne
 * `neueIds` kaeme keine der 19 neuen Uebungen auf einem Geraet an, auf dem die
 * App schon einmal gelaufen ist.
 *
 * Der Preis: eine Korrektur der Vorlage - wie die gerechnete Geometrie in
 * 0.5.1 - erreicht einen uebernommenen Stoss nicht mehr. Eigene Arbeit wiegt
 * schwerer. Wer die Vorlage zurueckholen will, nimmt den ausdruecklichen Weg
 * "Mitgelieferte Stoesse wiederherstellen" in den Einstellungen; dort steht
 * vorher, was dabei verloren geht.
 *
 * Reine Funktion ueber Vorlage und Bestand, damit sich die Regel ohne
 * Datenbank pruefen laesst - sie entscheidet ueber eigene Arbeit.
 *
 * @param fresh Die Stoesse der Vorlage.
 * @param stored Der gespeicherte Stand zu denselben Ids, in derselben Folge.
 * @param erstlauf true, wenn auf diesem Geraet noch nie eingespielt wurde.
 * @param neueIds Ids, die es auf diesem Geraet noch nie gab. Ohne Angabe
 *        gilt jede fehlende Uebung als geloescht.
 */
export function seedUpdates(
  fresh: Shot[],
  stored: (Shot | undefined)[],
  erstlauf: boolean,
  neueIds: Set<string> = new Set(),
): Shot[] {
  return fresh.flatMap((neu, i) => {
    const alt = stored[i]
    // Der Favorit ist eine Entscheidung des Nutzers und steht nicht in der
    // Vorlage.
    if (erstlauf) return [{ ...neu, favorite: alt?.favorite ?? false }]
    if (!alt) return neueIds.has(neu.id) ? [{ ...neu, favorite: false }] : []
    if (alt.builtIn !== true) return []
    return [{ ...neu, favorite: alt.favorite }]
  })
}

/**
 * Haengt den Stand der Vorlage an Stoesse, die ihn noch nicht tragen.
 *
 * Betrifft Geraete, auf denen schon vor dieser Neuerung eingespielt wurde,
 * und Stoesse aus einer eingelesenen Sicherung: beide bringen keinen Stand
 * mit. Von welcher Fassung eine laengst uebernommene Uebung abstammt, laesst
 * sich nicht mehr feststellen - deshalb gelten sie ab hier als aktuell.
 * Sonst stuenden beim ersten Start auf einen Schlag Hinweise auf
 * Ueberarbeitungen da, die der Nutzer laengst kennt.
 *
 * Daraus folgt eine Bedingung an die Auslieferung: in derselben Version darf
 * keine Vorlage korrigiert werden, sonst wird genau diese Korrektur
 * stillschweigend abgehakt.
 *
 * Einen Versionszaehler braucht es nicht: nach dem ersten Lauf traegt jeder
 * betroffene Stoss einen Stand, und die Regel findet nichts mehr.
 */
async function migrateSeedStamps(): Promise<void> {
  const fresh = seedShots()
  const stored = await db.shots.bulkGet(fresh.map((s) => s.id))
  const updates = seedStampUpdates(fresh, stored)
  if (updates.length > 0) await db.shots.bulkPut(updates)
}

/**
 * Haengt die Lernstufe an mitgelieferte Uebungen, die noch keine tragen.
 *
 * Warum eine eigene Migration und nicht einfach SEED_VERSION hochzaehlen:
 * Das Einspielen der Sammlung laesst eine Fassung des Nutzers bewusst in Ruhe
 * (seedUpdates oben). Genau die bekaeme dann nie eine Stufe und fiele aus
 * jedem Filter heraus - obwohl die Stufe nichts am Stoss aendert, sondern nur
 * sagt, wo er in der Sammlung steht. Diese Regel hier erreicht beide: die
 * unberuehrte Vorlage und die uebernommene Fassung.
 *
 * Angefasst wird nur, wo noch keine Stufe steht. Wer im Baukasten eine andere
 * waehlt, behaelt sie.
 *
 * Die Stufe geht nicht in den Fingerabdruck ein (seedStamp.ts), deshalb
 * entsteht dabei kein Hinweis auf eine ueberarbeitete Vorlage.
 *
 * Einen Versionszaehler braucht es nicht: nach dem ersten Lauf traegt jede
 * betroffene Uebung eine Stufe, und die Regel findet nichts mehr.
 */
async function migrateLevels(): Promise<void> {
  const fresh = seedShots()
  const stored = await db.shots.bulkGet(fresh.map((s) => s.id))
  const updates = levelUpdates(fresh, stored)
  if (updates.length > 0) await db.shots.bulkPut(updates)
}

/**
 * Reine Form derselben Regel - ohne Datenbank pruefbar.
 *
 * @param fresh Die Uebungen der Vorlage.
 * @param stored Der gespeicherte Stand zu denselben Ids, in derselben Folge.
 */
export function levelUpdates(fresh: Shot[], stored: (Shot | undefined)[]): Shot[] {
  return fresh.flatMap((neu, i) => {
    const alt = stored[i]
    if (!alt || alt.level || !neu.level) return []
    return [{ ...alt, level: neu.level }]
  })
}

/**
 * Reine Form derselben Regel - ohne Datenbank pruefbar.
 *
 * @param fresh Die Stoesse der Vorlage.
 * @param stored Der gespeicherte Stand zu denselben Ids, in derselben Folge.
 */
export function seedStampUpdates(fresh: Shot[], stored: (Shot | undefined)[]): Shot[] {
  return fresh.flatMap((neu, i) => {
    const alt = stored[i]
    if (!alt || alt.seedStamp) return []
    return [{ ...alt, seedStamp: neu.seedStamp }]
  })
}

/**
 * Holt die Umlaute in den Texten der mitgelieferten Stoesse nach.
 *
 * Geaendert wird nur, wo der gespeicherte Text noch genau die alte
 * Umschreibung des neuen ist. Wer einen Stoss selbst umbenannt hat, behaelt
 * seinen Namen, und Favoriten bleiben erhalten - anders als beim vollen
 * Wiederherstellen ueber die Einstellungen. Dadurch braucht es auch keinen
 * Versionszaehler: nach dem ersten Lauf passt keine Zeile mehr.
 */
async function migrateDrillTexts(): Promise<void> {
  const fresh = seedShots()
  const stored = await db.shots.bulkGet(fresh.map((s) => s.id))

  const updates = fresh.flatMap((neu, i) => {
    const alt = stored[i]
    if (!alt) return []
    const patch: Partial<Shot> = {}
    if (alt.name !== neu.name && alt.name === transliterate(neu.name)) patch.name = neu.name
    if (alt.description !== neu.description && alt.description === transliterate(neu.description)) {
      patch.description = neu.description
    }
    if (alt.coachNotes !== neu.coachNotes && alt.coachNotes === transliterate(neu.coachNotes)) {
      patch.coachNotes = neu.coachNotes
    }
    const tags = alt.tags.join('|')
    if (tags !== neu.tags.join('|') && tags === transliterate(neu.tags.join('|'))) patch.tags = neu.tags
    return Object.keys(patch).length > 0 ? [{ ...alt, ...patch }] : []
  })

  if (updates.length > 0) await db.shots.bulkPut(updates)
}

/** Version des Farbschemas. Erhoehen, wenn die Standardfarben wechseln. */
export const THEME_VERSION = 1

/** Farben, die vor dem Wechsel auf das helle Design Standard waren. */
const PREVIOUS_DEFAULTS = { clothColor: '#1f6b52', railColor: '#5b3a22' }

/**
 * Stellt vorhandene Geraete einmalig auf das neue Farbschema um.
 *
 * Nur wer die Farben nie angefasst hat, wird umgestellt: eine bewusst
 * gewaehlte Tuchfarbe soll ein Update nicht ueberschreiben. Die Version wird
 * in jedem Fall hochgesetzt, damit das genau einmal geschieht.
 */
async function migrateTheme(): Promise<void> {
  const settings = await getSettings()
  if (settings.themeVersion >= THEME_VERSION) return

  const untouched =
    settings.clothColor === PREVIOUS_DEFAULTS.clothColor &&
    settings.railColor === PREVIOUS_DEFAULTS.railColor

  await updateSettings({
    themeVersion: THEME_VERSION,
    ...(untouched
      ? { clothColor: DEFAULT_SETTINGS.clothColor, railColor: DEFAULT_SETTINGS.railColor }
      : {}),
  })
}
