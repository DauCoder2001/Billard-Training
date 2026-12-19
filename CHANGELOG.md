# Änderungen

Alle nennenswerten Änderungen an Billard Training.

Die Versionsnummer steht an genau einer Stelle — in `package.json` — und erscheint
unten auf der Seite **Einstellungen** sowie auf der Fehlerseite. Schema:
`Hauptversion.Funktion.Korrektur`.

## 0.134.0 – 19.12.2026

- Auf der Seite einer Übung, die zu einer Familie gehört (etwa die Vier Amigos, Nachlauf, Rückzieher oder Schnittball), steht oben rechts „Wechsel auf:“ mit den anderen Stufen der Familie. Ein Klick öffnet die gewählte Stufe direkt, ohne Umweg über die Übungsliste.

## 0.133.0 – 19.12.2026

- Im laufenden Workout fragt „Zurück“ nur noch nach, wenn bei der aktuellen Übung schon ein Durchgang oder Versuch erfasst ist. Ohne Eintrag geht es ohne Rückfrage zurück in die Übersicht; bereits beendete Übungen sind ohnehin gespeichert.
- Der Knopf oben links im Training heißt jetzt „← Zurück“ statt „← Abbrechen“. „Abbrechen“ steht nur noch in der Rückfrage selbst.

## 0.132.0 – 19.12.2026

- Nachlauf und Rückzieher geben ihre Strecke jetzt in Diamanten an statt in Zentimetern, denn am Tisch sind die Diamanten das Maß. Ein Diamant ist ein Achtel der Spielfläche (31,75 cm). Nachlauf: ½, 1½ und 2½ Diamanten (vorher 20 cm, 50 cm und „mittel“ mit 73 cm). Rückzieher: 1 und 2 Diamanten (vorher 30 cm und 55 cm). Die Zielzonen sind entsprechend gerückt, Tempo und Effet bleiben: Mit pooltool nachgerechnet, kommt die Weiße bei allen fünf mit dem bisherigen Stoß in der neuen Zone zur Ruhe.
- Eigene Einheiten zu diesen Übungen bleiben erhalten. Wer eine eigene Fassung im Baukasten gespeichert hat, sieht den Hinweis, dass die Vorlage überarbeitet wurde.

## 0.131.0 – 19.12.2026

- Die Familie „Mitteltasche“ ist entfernt: Mitteltasche gerade, Mitteltasche aus der Entfernung und Mitteltasche im Schnitt. Auf jedem Gerät werden die drei Übungen beim nächsten Start mitsamt ihren Einheiten gelöscht. Stufe A hat in den Grundübungen jetzt 17 statt 20.

## 0.130.0 – 19.12.2026

- Drei neue Fähigkeiten: **Tempo** (die vier Geschwindigkeits-Übungen und die Zugball-Dosierung), **Gerader Stoß** (Stoß-Geradlinigkeit in drei Fassungen, Geradlinigkeit und Fokussierung 1, Referenzlinie 1) und **Abräumen** (37 Übungen, in denen ein ganzer Satz Kugeln abgeräumt wird: 4x4 Kugeln, die 2-Minuten-Challenge, die Endlos-Übungen, Bandenbälle, Über die Bande, die 8- und 9-Ball-Situationen, Großer und Kleiner Positionsbereich 1 bis 6, Bälle Press Bande 1 bis 6 und die 6-Kugeln-Positionsübung). Bei den Tempo-Übungen und beim geraden Stoß ersetzt die neue Fähigkeit die bisherige „Position“. Sie stehen im Filter der Übungsliste, im Baukasten und in der Statistik.
- „Auseinander, Weiß an die lange Bande“ wird mit Seiteneffet gespielt und trägt jetzt auch die Fähigkeit Seiteneffet.
- Die Auszeichnung „Allrounder“ verlangt jetzt alle 17 Fähigkeiten; wer sie schon hatte, bekommt sie wieder, sobald auch Tempo, Gerader Stoß und Abräumen einmal trainiert sind. Wer eine eigene Fassung von „Endloser Lauf von Ende zu Ende“ oder „Sechs Kugeln an der Bande“ gespeichert hat, sieht den Hinweis, dass die Vorlage überarbeitet wurde.

## 0.129.0 – 19.12.2026

- Die Übungsliste hat einen neuen Filter „Workouts“ neben der Stufe: Er zeigt nur die Übungen eines Workouts, mitgeliefert oder eigen, oder mit „In keinem Workout“ die Übungen, die in keinem Workout stehen. Er wirkt zusammen mit den übrigen Filtern und wird mit „Filter zurücksetzen“ zurückgestellt.

## 0.128.0 – 19.12.2026

- Die Übung „Referenzlinie 1: gerade an die kurze Bande“ ist entfernt, aus der Sammlung und aus dem Workout Referenz-Linien. Die übrigen rücken auf: Übung 1.0 ist jetzt Referenzlinie 1 an die lange Bande, dann folgen Referenzlinie 2 und 3. Auf Geräten, auf denen die Übung schon stand, verschwindet sie beim nächsten Start mitsamt ihren Einheiten; eine im Baukasten bearbeitete Fassung bleibt erhalten.

## 0.127.0 – 19.12.2026

- Das Workout Referenz-Linien ist nicht mehr leer: die drei bekanntesten Referenzlinien nach Ralph Eckert als Übung 1.0 bis 3.0, je drei Durchgänge zu fünf Stößen. Übung 1.0 und 1.1 „Referenzlinie 1“: der Weiße mit der Außenkante am Kopfpunkt, gerade an die kurze bzw. die lange Bande und auf derselben Linie zurück. Übung 2.0 „Referenzlinie 2“: Weiß auf dem Kopfpunkt, die 1 auf dem Fußpunkt in die Ecke, der Weiße über zwei Banden zurück auf die Kopflinie bei Diamant 2. Übung 3.0 „Referenzlinie 3“: genau 45° in die Mitteltasche, der Weiße weicht mit Nachlauf von der eingezeichneten Tangente nach vorn ab.
- Die Laufwege des Weißen sind gerechnet: erst auf der Tangente, dann mit dem Nachlauf nach vorn gebogen, mit Reibungswerten, die zur Tempo-Angabe der App passen.

## 0.126.0 – 19.12.2026

- Die 20 Safe-Übungen nach dem PDF „BU Exam VI – Safety Challenge“ (Übung 4.0 bis 23.0 von Safe-Sicherheitsspiel) zeigen jetzt wie im PDF ein Stoßpunkt-Symbol auf dem Tisch: der Weiße von vorn mit Fadenkreuz, der schwarze Punkt zeigt, wo der Queue trifft. Treffpunkt und Ort sind aus den Bildern des PDF gemessen; der Treffpunkt steht auch in den Angaben der Übung.
- Das Symbol erscheint auf der Übungsseite, im Training und im Baukasten, wird beim Teilen mitgeschickt und beim Spiegeln mitgespiegelt. Übungen ohne Ortsangabe zeigen keins.
- Hinweistexte an die gemessenen Stoßpunkte angeglichen: „Kurze Brücke, halbvoll versteckt“, „Kurze Brücke, voll versteckt“, „Kurze Brücke, dünn eingeklemmt“, „Auseinander, Weiß an die lange Bande“ und „Über die Bande anspielen und stehen bleiben“.

## 0.125.0 – 19.12.2026

- Die letzten fünf Safe-Übungen nach dem PDF „BU Exam VI – Safety Challenge“ (Nr. 16 bis 20) als Übung 19.0 bis 23.0 von Safe-Sicherheitsspiel: „Über die Bande anspielen und stehen bleiben“, „Mit Rückläufer verstecken“, „Stoppstoß, Weiß über zwei Banden“, „Erst Bande, dann dünn“ und „Bande, Kugel, Bande“. Damit sind alle 20 Übungen des PDF in der App.

## 0.124.0 – 19.12.2026

- Fünf weitere Safe-Übungen nach dem PDF „BU Exam VI – Safety Challenge“ (Nr. 11 bis 15) als Übung 14.0 bis 18.0 von Safe-Sicherheitsspiel: „Auseinander, Weiß an die lange Bande“, „In die Reihe der Sperrkugeln“, „Dünn verstecken“, „Lang über den Tisch, natürlicher Winkel“ und „Lang über den Tisch, mit innerem Effet gehalten“.

## 0.123.0 – 19.12.2026

- Fünf weitere Safe-Übungen nach dem PDF „BU Exam VI – Safety Challenge“ (Nr. 6 bis 10) als Übung 9.0 bis 13.0 von Safe-Sicherheitsspiel: „Gleicher Abstand, die 9 dazwischen“, „Gleicher Abstand, selbst versteckt“, „Kurze Brücke, halbvoll versteckt“, „Kurze Brücke, voll versteckt“ und „Kurze Brücke, dünn eingeklemmt“.

## 0.122.0 – 19.12.2026

- Fünf neue Safe-Übungen nach dem PDF „BU Exam VI – Safety Challenge“ (Nr. 1 bis 5) als Übung 4.0 bis 8.0 von Safe-Sicherheitsspiel: „Stoppen und verstecken“, „Drei Banden in zwei Richtungen“, „Anrollen und anschmiegen“, „Gleicher Abstand, hinter Sperrkugeln versteckt“ und „Gleicher Abstand an gegenüberliegende Banden“. Je Stoß bis zu 2 Punkte, fünf Stöße je Durchgang, drei Durchgänge.

## 0.121.1 – 19.12.2026

- Safe-Übungen: Die Felder für die Endlagen haben einen dünneren gestrichelten Rahmen und keine Aufschrift „8“ oder „Weiße“ mehr.

## 0.121.0 – 19.12.2026

- Neue Übung „Safe-Endlos: Bande gegen Bande“ als Übung 3.0 von Safe-Sicherheitsspiel: Die 8 so anspielen, dass danach beide Kugeln an gegenüberliegenden Banden liegen, und von dort immer weiter. Ein Punkt je gelungenem Stoß, der erste Fehlstoß beendet den Durchgang. Drei Durchgänge.

## 0.120.0 – 19.12.2026

- Neue Übung „Safe über drei Banden“ als Übung 2.0 von Safe-Sicherheitsspiel: Mit einem Stoppball voll auf die 8 bleibt der Weiße neben der 9 stehen, die 8 läuft über drei Banden hinter die 9. Je Stoß bis zu 2 Punkte, fünf Stöße je Durchgang, drei Durchgänge.

## 0.119.0 – 19.12.2026

- Erste Übung im Workout Safe-Sicherheitsspiel: „Safe hinter die 9“. Die 8 dünn anspielen, sodass sie über die obere Bande hinter die 9 läuft, und den Weißen dicht an der 9 liegen lassen. Je Stoß bis zu 2 Punkte, fünf Stöße je Durchgang, drei Durchgänge.

## 0.118.0 – 19.12.2026

- Neue Übung „2-Minuten-Challenge“ als Übung 7.0 von Technik-Level 0: sechs Kugeln, vier vor den Ecken und zwei vor den Mitteltaschen, in zwei Minuten der Reihe nach versenken. Die Zeit wird mit einer eigenen Uhr genommen. Drei Durchgänge.

## 0.117.0 – 19.12.2026

- Neue Übung „Mal-System kurze Bande“ im Workout Banden-Systeme, einmal in die Ecke oben rechts, einmal in die Mitteltasche oben: Startwert mal Zielwert ergibt den Treffpunkt an der linken kurzen Bande. Vier Weiße je Durchgang, fünf Durchgänge.

## 0.116.0 – 19.12.2026

- Neue Übung „Halbkreis Mitteltasche“ a und b als Übung 6.0 von Technik-Level 0: acht Kugeln (a) bzw. sieben (b) liegen auf einem Bogen vor der oberen bzw. unteren Mitteltasche und werden der Reihe nach dort versenkt. Je drei Durchgänge.

## 0.115.1 – 19.12.2026

- „Positionsübung Nach- und Rückläufer“ a und b: Die Zielkugeln 2 bis 8 liegen jetzt fest an der Bande, wie im Bild gemeint, statt gut eine halbe Kugelbreite davor.

## 0.115.0 – 19.12.2026

- Neue „Positionsübung Winkel“ a und b als Übung 5.0 von Technik-Level 0: Die 11 geht in die Ecke unten links, danach trifft der Weiße der Reihe nach eine von fünf Zielkugeln – bei a auf der Längsmitte, bei b an der oberen Bande. Je drei Durchgänge zu fünf Stößen.

## 0.114.0 – 19.12.2026

- Neue „Positionsübung Nach- und Rückläufer“ a und b als Übung 4.0 von Technik-Level 0: Kugel 1 geht in die Ecke oben links, danach trifft der Weiße mit Rückläufer (a) oder Nachläufer (b) der Reihe nach die Kugeln 2 bis 8 an der Bande. Je drei Durchgänge zu sieben Stößen.

## 0.113.0 – 19.12.2026

- Neue „Positionsübung“ als Übung 3.0 von Technik-Level 0: die 9 in die Mitteltasche oben, danach läuft der Weiße der Reihe nach durch acht Lücken zwischen sieben Kugeln. Drei Durchgänge zu je acht Stößen.

## 0.112.0 – 19.12.2026

- Das Workout „Banden-Systeme“ hat seine ersten Übungen: „Spot on the Wall“ mit 1, 2 und 3 Banden. Je fünf Weiße laufen über dieselben Banden in dieselbe Ecke; gezielt wird auf einen festen Punkt im Raum hinter der ersten Bande. Im Workout je fünf Durchgänge.

## 0.111.0 – 19.12.2026

- Technik-Level 3 hat als Übung 3.0 die acht Standardpositionen für Fortgeschrittene, je ein Durchgang zu zehn Stößen – im Buch die Kontrolle für etwa einmal im Monat.

## 0.110.0 – 19.12.2026

- Neue Übung „Über die Bande“ als Übung 2.0 von Technik-Level 3: zehn Kugeln auf der Längsmitte, alle mit angesagten Bandenbällen versenken. Punkte sind die versenkten Kugeln plus die gesparten der 20 Stöße, höchstens 20. Fünf Durchgänge.

## 0.109.0 – 19.12.2026

- Neue Übung „Zugball-Dosierung“ als Übung 1.0 von Technik-Level 3: Kugel 1 geht in die Ecke unten links, der Weiße läuft mit Zugball sechsmal zurück, jedes Mal in die nächste von sechs Zonen. Fünf Durchgänge zu je sechs Stößen.

## 0.108.0 – 18.12.2026

- Die Karten der Workouts nennen nur noch die Zahl der Übungen, etwa „10 von 10 Übungen“ oder „2 Übungen“. Die Summe der Versuche und Durchgänge dahinter ist weggefallen.

## 0.107.0 – 18.12.2026

- Neue Übung „Bälle Press Bande 6“ als Teil b von Übung 10 in SFA-Teil 3: zwölf Kugeln fest an der Bande, drei auf der Längsmitte, mit Ball in Hand der Reihe nach von 1 bis 15. Übung 10 wertet jetzt beide Teile zusammen, die Summe der sechs Durchgänge geteilt durch 6; Zielwert 10, höchstens 150 %. Damit ist SFA-Teil 3 vollständig.

## 0.106.0 – 18.12.2026

- Neue Übung „Bälle Press Bande 5“ als Übung 10 von SFA-Teil 3 (Teil a): fünfzehn Kugeln fest an der Bande, der Weiße startet auf dem Mittelpunkt, alle direkt in die Ecktaschen. Zielwert 10, höchstens 150 %.

## 0.105.0 – 18.12.2026
- SFA-Teil 3 bekommt Übung 9 „Standardpositionsbälle“: dieselben fünf Aufbauten wie in Teil 2, je drei Stöße, hier mit Zielwert 3, höchstens 100 %.
- Die Hinweise der fünf Standardpositionsbälle nennen keinen festen Zielwert mehr; den setzt jetzt der SFA-Teil.

## 0.104.0 – 18.12.2026

- Neue Übung „Bandenbälle“ als Übung 8 von SFA-Teil 3: acht Kugeln zwischen den Diamanten, je eine Kugelbreite vor den langen Banden, mit Ball in Hand nur über angesagte Bandenbälle abräumen. Zielwert 4 von 8, höchstens 200 %.
- Die Machbarkeitsprüfung im Baukasten hält eine Kugel beim Bandenball nicht mehr für ihr eigenes Hindernis: Läuft sie über eine nahe Bande fast denselben Weg zurück, meldete sie bisher „Kugel 1 verdeckt die Tasche“.

## 0.103.0 – 18.12.2026

- Neue Übung „9-Ball-Situation 4“ als Teil b von Übung 7 in SFA-Teil 3: eine feste 9-Ball-Lage, die 6 und die 7 genau eine Kugelbreite vor der Bande. Übung 7 wertet jetzt beide Situationen zusammen, die Summe der sechs Durchgänge geteilt durch 6; Zielwert 7, höchstens 129 %.

## 0.102.0 – 18.12.2026

- Neue Übung „9-Ball-Situation 3“ als Übung 7 von SFA-Teil 3 (Teil a): eine feste 9-Ball-Lage mit allen neun Kugeln, die 1 mitten in der Mündung der Ecktasche unten rechts. Abgeräumt wird nach den 9-Ball-Regeln; Zielwert 7 von 9 Punkten, höchstens 129 %.

## 0.101.0 – 18.12.2026

- Neue Übung „Lange Bälle 2“ als Teil b von Übung 6 in SFA-Teil 3: fünf Kugeln auf Diamant 2, der Weiße immer fest an der rechten Bande auf der Mitte, der Reihe nach lang in die Ecken links. Übung 6 wertet jetzt beide Teile zusammen, die Summe der sechs Durchgänge geteilt durch 6; Zielwert 4, höchstens 250 %.

## 0.100.0 – 18.12.2026

- Neue Übung „Lange Bälle 1“ als Übung 6 von SFA-Teil 3 (Teil a): fünfzehn Kugeln quer auf Diamant 6, jede gerade über den langen Weg in eine Ecke links, der Weiße jedes Mal fest an der rechten Bande dahinter. Gezählt wird bis zum ersten Fehler, höchstens 15. Zielwert 4; bis Teil b dazukommt, zählt Teil a allein.

## 0.99.0 – 18.12.2026

- Neue Übung „Winkel-Kreuz“ als Teil b von Übung 5 in SFA-Teil 3: vier Kugeln im Quadrat um die Tischmitte, jede von einem Weißen fest an der langen Bande schräg gegenüber in die nächste Ecke, alle mit demselben Schnitt. Übung 5 wertet jetzt beide Teile zusammen, die Summe der sechs Durchgänge geteilt durch 6; Zielwert 3, höchstens 183 %.

## 0.98.0 – 18.12.2026

- Neue Übung „Winkel-Reihe 1“ als Übung 5 von SFA-Teil 3 (Teil a): sieben Kugeln auf der Längsmitte, der Weiße immer vom Punkt rechts, die ungeraden in die Ecke oben links, die geraden unten links. Gezählt wird bis zum ersten Fehler, höchstens 7. Zielwert 3; bis Teil b dazukommt, zählt Teil a allein.

## 0.97.0 – 18.12.2026

- Neue Übung „Großer Positionsbereich 6“ als Teil b von Übung 4 in SFA-Teil 3: fünfzehn Kugeln auf der Längsmitte, die ungeraden links in eine der beiden linken Ecken, die geraden rechts in eine der beiden rechten. Übung 4 wertet jetzt beide Teile zusammen, die Summe der sechs Durchgänge geteilt durch 6; Zielwert 10, höchstens 150 %.

## 0.96.0 – 18.12.2026

- Neue Übung „Großer Positionsbereich 5“ als Übung 4 von SFA-Teil 3 (Teil a): fünfzehn Kugeln in zwei Spalten auf Diamant 2 und 6, der Reihe nach – die ungeraden in die Ecke unten links, die geraden in die oben rechts. Keine Banker und keine Kombinationen; berührt der Weiße eine andere Kugel, endet der Durchgang. Drei Durchgänge, Zielwert 10 von 15, höchstens 150 %.

## 0.95.0 – 18.12.2026

- Neue Übung „Kleiner Positionsbereich 6“ als Teil b von Übung 3 in SFA-Teil 3: fünfzehn Kugeln in einer Spalte quer über den Tisch auf Diamant 3, der Reihe nach in eine Ecke links oder rechts, frei wählbar. Übung 3 wertet jetzt beide Teile zusammen, die Summe der sechs Durchgänge geteilt durch 6; Zielwert 10, höchstens 150 %.

## 0.94.0 – 18.12.2026

- Neue Übung „Kleiner Positionsbereich 5“ als Übung 3 von SFA-Teil 3 (Teil a): fünfzehn Kugeln – acht auf der Längsmitte, sieben in einer Spalte eine Kugelbreite neben dem Punkt – der Reihe nach in die Ecke oben links. Berührt der Weiße eine andere Kugel, endet der Durchgang. Drei Durchgänge, Zielwert 10 von 15, höchstens 150 %.

## 0.93.0 – 18.12.2026

- Neue Übung „Rückläufer“ als Übung 2 von SFA-Teil 3: je drei Kugeln an der Linie der Mitteltaschen gehen mit Zugball in die Ecken links, der Weiße läuft von Diamant 7 zurück in die Positionszone, ohne die rechte Bande zu berühren. Drei Durchgänge, Zielwert 10 von 12 Punkten, höchstens 120 %.

## 0.92.0 – 18.12.2026

- SFA-Teil 3 bekommt seine erste Übung: „Stoß-Geradlinigkeit Speed 4“. Aufbau wie bei Speed 2 und 3, der Weiße läuft viermal durch seine Gasse und bleibt im Zielfeld rechts von Diamant 6 liegen. Vier Durchgänge, Zielwert 1,5 von 3 Punkten, höchstens 200 %.

## 0.91.0 – 18.12.2026

- Neue Übung „Spielball-Richtungsübung 2“ als Übung 7.0 von Technik-Level 2, fünf Durchgänge. Kugel A geht wie in Übung 6.0 in die Ecke oben links, danach soll der Weiße über die linke und die untere Bande der Reihe nach eine von fünf Kugeln oben rechts treffen. Höchstens 5 Punkte je Durchgang; ein festes Ziel gibt es nicht.

## 0.90.0 – 18.12.2026

- Neue Übung „Spielball-Richtungsübung 1“ als Übung 6.0 von Technik-Level 2, fünf Durchgänge. Kugel A geht jedes Mal in die Ecke oben links, danach soll der Weiße der Reihe nach eine von sieben Kugeln an der unteren und der rechten Bande treffen. Jede Karambolage mit versenkter A zählt einen Punkt, höchstens 7 je Durchgang; ein festes Ziel gibt es nicht.

## 0.89.0 – 18.12.2026

- Neu: die acht „Standardpositionen für Fortgeschrittene“ als Übung 5.0 von Technik-Level 2, je ein Durchgang zu zehn Stößen. Jede versenkte Kugel zählt einen Punkt, jede erreichte Position einen weiteren, höchstens 20 je Drill. In der Übungsliste stehen sie als eigene Familie.
- Die dreieckigen Positionszonen von Drill 1 bis 3 sind durch das größte Rechteck ersetzt, das hineinpasst.

## 0.88.0 – 18.12.2026

- Neue Übung „Endlos Press Bande“ als Übung 4.0 von Technik-Level 2, fünf Durchgänge. Vier Kugeln fest an den langen Banden auf Diamant 2 und 6, der Reihe nach 6, 7, 8, 9; nach der 9 wird neu aufgesetzt und weitergespielt. Höchstens 12 Kugeln je Durchgang; ein festes Ziel gibt es nicht.

## 0.87.0 – 18.12.2026

- Neue Übung „Alternative 9-Ball-Übung“ als Übung 3.0 von Technik-Level 2, fünf Durchgänge. Eine feste 9-Ball-Lage, die 1 und die 2 in Linie vom Weißen zu den Ecken rechts, drei Kugeln fest an der Bande. Nach den WPA-Regeln vom Weißen aus abräumen, höchstens 9 Punkte je Durchgang; ein festes Ziel gibt es nicht.

## 0.86.0 – 18.12.2026

- Neue Übung „Winkelball und Fokussierung 1“ als Übung 2.0 von Technik-Level 2, fünf Durchgänge. Je fünf Kugeln an beiden Enden, jede mit eigenem Winkel in die Ecke auf ihrer Seite; der Weiße liegt fest an der langen Bande auf Diamant 2 bzw. 6 und wird mit erhöhtem Queue gespielt. Gezählt wird bis zum ersten Fehler, höchstens 10 Kugeln je Durchgang; ein festes Ziel gibt es nicht.

## 0.85.0 – 17.12.2026

- Neue Übung „Geradlinigkeit und Fokussierung 1“ als Übung 1.0 von Technik-Level 2, fünf Durchgänge. 15 Kugeln auf der Längsmitte in drei Gruppen zu fünf; jede wird gerade versenkt, der Weiße liegt dafür jedes Mal fest an der langen Bande. Gezählt wird bis zum ersten Fehler, höchstens 15 Kugeln je Durchgang; ein festes Ziel gibt es nicht.
- Die Prüfung eines Aufbaus meldet einen Weißen an der Bande nicht mehr, wenn die Übung ausdrücklich eine Queue-Erhöhung nennt – dort ist die Enge gewollt.

## 0.84.0 – 17.12.2026

- Neue Übung „9-Ball-Situation 2“ als Übung 10 von SFA-Teil 2, drei Durchgänge. Eine neue feste 9-Ball-Lage mit allen neun Kugeln, fünf davon fest an der Bande; abgeräumt wird nach den WPA-Regeln vom Weißen aus, ohne Ball in Hand. Zielwert 6 von 9, höchstens 150 %. Damit ist SFA-Teil 2 mit allen zehn Übungen vollständig.

## 0.83.0 – 17.12.2026

- Neue Übung 09 in SFA-Teil 2: fünf „Standardpositionsbälle“, je ein Durchgang zu drei Stößen. Ein Punkt zählt nur, wenn die Kugel fällt und der Weiße die verlangte Position erreicht: über zwei Banden quer in die Tischmitte, über drei oder mehr Banden in eine Ecke und dann die zweite Kugel, ohne Berührung der kurzen Bande, gestochen gleich hinter die Kugel, und über die kurze Bande zurück ohne lange Bande. Zielwert 2 von 3, höchstens 150 %. Die dreieckigen Zonen bei Ball 2 sind als größtes Rechteck darin gezeichnet.

## 0.82.0 – 17.12.2026

- Neue Übung „Endlos-Übung“ als Übung 08 von SFA-Teil 2, drei Durchgänge. Fünf Kugeln auf der Längsmitte: 5 und 6 je eine Kugelbreite vor den kurzen Banden, 7 und 8 auf den beiden Punkten, 9 auf dem Mittelpunkt. Der Reihe nach in die angesagte Tasche, nach der 9 werden alle wieder aufgesetzt und es geht vom Weißen aus weiter; ein Fehler beendet den Durchgang, höchstens 15 Kugeln. Zielwert 7 von 15, höchstens 214 %.

## 0.81.0 – 17.12.2026

- Neue Übung „Bälle Press Bande 4“ als erster Teil von Übung 07 in SFA-Teil 2 (im Buch „7.a“), drei Durchgänge á 5 Stöße. Eine Kugel liegt fest mitten an der kurzen Bande, vier Kugeln auf der Linie zwischen den Mitteltaschen bilden fünf Gassen. Mit jedem Stoß fällt die Kugel in die nahe Ecke, und der Weiße läuft durch die nächste Gasse, ohne eine Gassenkugel zu berühren. „Bälle Press Bande 3“ ist jetzt der zweite Teil; beide werden zusammen gewertet, Zielwert 3,33, höchstens 165 %.

## 0.80.0 – 17.12.2026

- Neue Übung „Bälle Press Bande 3“ als Übung 07 von SFA-Teil 2 („Bälle Press Bande“), drei Durchgänge á 6 Kugeln. Sechs Kugeln fest an einer langen Bande, genau auf den Diamanten 7, 6, 5 und 1, 2, 3; der Weiße startet auf dem Mittelpunkt. 1 bis 3 gehen der Reihe nach in die Ecke rechts, 4 bis 6 in die Ecke links an derselben Bande. Das Bild zeigt die beiden Positionswege A über drei und B über zwei Banden. Zielwert 3,33 von 6 Punkten je Durchgang (Faktor 30), höchstens 180 %.

## 0.79.0 – 17.12.2026

- Neue Übung „Großer Positionsbereich 4“ als zweiter Teil von Übung 06 in SFA-Teil 2, drei Durchgänge á 10 Kugeln. Zehn Kugeln auf der Längsmitte: 1, 3, 5, 7 und 9 vom Fußpunkt bis kurz vor die Fußbande, 2, 4, 6, 8 und 10 vom Kopfpunkt bis kurz vor die Kopfbande. Die ungeraden gehen in eine der beiden Ecken rechts, die geraden in eine der beiden links. Beide Teile werden zusammen gewertet, Zielwert 5,5 von 10, höchstens 182 %.

## 0.78.0 – 17.12.2026

- Neue Übung „Großer Positionsbereich 3“ als Übung 06 von SFA-Teil 2 („Großer Positionsbereich“), drei Durchgänge á 10 Kugeln. Zehn Kugeln in zwei Spalten: 1, 3, 5, 7 und 9 auf dem Fußpunkt und darüber, 2, 4, 6, 8 und 10 auf dem Kopfpunkt und darunter, bis eine halbe Kugelbreite vor die lange Bande. Die ungeraden gehen in die Ecke oben rechts, die geraden in die unten links; nach einem Foul oder einer verfehlten Kugel beginnt der nächste Durchgang. Zielwert 5,5 von 10 Punkten je Durchgang, höchstens 182 %.

## 0.77.0 – 17.12.2026

- Neue Übung „Kleiner Positionsbereich 4“ als zweiter Teil von Übung 05 in SFA-Teil 2, drei Durchgänge á 10 Kugeln. Zehn Kugeln in zwei Spalten auf Diamant 3, je fünf an einer langen Bande; 1 bis 5 gehen in die ferne Ecke auf ihrer Seite, 6 bis 10 in die auf der anderen. Im zweiten Durchgang erst 6 bis 10, dann 1 bis 5. Beide Teile werden zusammen gewertet, Zielwert 6 von 10, höchstens 167 %.

## 0.76.0 – 17.12.2026

- Neue Übung „Kleiner Positionsbereich 3“ als Übung 05 von SFA-Teil 2 („Kleiner Positionsbereich“), drei Durchgänge á 10 Kugeln. Zehn Kugeln vor der Ecke oben links: 1 bis 5 auf der Längsmitte vor der Kopfbande, 6 bis 10 in einer Spalte auf Diamant 2. Alle der Reihe nach in diese Ecke, der Weiße darf jede Bande berühren, aber keine andere Kugel. Zielwert 6 von 10 Punkten je Durchgang, höchstens 167 %.

## 0.75.0 – 17.12.2026

- Neue Übung „Rücklauf in die Zone“ als Übung 04 von SFA-Teil 2 („Rücklauf-Wirkung“), drei Durchgänge á 6 Kugeln. Sechs Kugeln dicht an der langen Bande vor den beiden Ecken an der Kopfbande, oben auf Diamant 2, unten auf Diamant 1; der Weiße steht auf Diamant 5 und läuft mit Zugball weit zurück in die Positionszone ab Diamant 6½. Die Fußbande darf er berühren, muss aber nicht. Zielwert 10 von 12 Punkten je Durchgang, höchstens 120 %.

## 0.74.0 – 17.12.2026

- Neue Übung „Nachlauf in die Tasche“ als Übung 03 von SFA-Teil 2 („Nachlauf-Wirkung“), drei Durchgänge á 6 Kugeln. Sechs Kugeln vor den beiden Ecken an der Kopfbande, oben auf Diamant 2, unten auf Diamant 3; der Weiße steht jeweils drei Diamanten dahinter. Ein Punkt für den Treffer, einer für die Position – aber nur, wenn der Weiße in dieselbe Tasche nachläuft. Zielwert 10 von 12 Punkten je Durchgang, höchstens 120 %.

## 0.73.0 – 17.12.2026

- Neue Übung „Stoß-Geradlinigkeit Speed 3“ als Übung 02 von SFA-Teil 2, vier Durchgänge. Aufbau wie bei der Stoß-Geradlinigkeit aus SFA-Teil 1, aber der Weiße läuft mit Speed 3 dreimal durch die Gasse und bleibt in der Zone vor der Kopfbande liegen. Zielwert 1,5 von 3 Punkten je Durchgang, das Beste ist 3-3-3-3 (200 %).

## 0.72.0 – 17.12.2026

- SFA-Teil 2 hat seine erste Übung: Übung 01 „Stoß-Geschwindigkeit 1–4“, drei Durchgänge. Es ist dieselbe Übung wie in SFA-Teil 1, nur mit höherem Zielwert: Für 100 % müssen alle vier Kugeln in ihrem Feld liegen bleiben (4,0 statt 3,33 je Durchgang). Die Einheiten der beiden Teile werden getrennt gewertet.
- Die Hinweise zu „Stoß-Geschwindigkeit 1–4“ nennen keinen festen Zielwert mehr, sondern beide: 3,33 in Teil 1, 4 in Teil 2.

## 0.71.1 – 16.12.2026

- Technik-Level 1: Übung 7.0 und 9.0 getauscht, wie im Buch. Übung 7.0 ist jetzt die „6-Kugeln-Positionsübung 1“, Übung 9.0 die „Endlos-Position im kleinen Bereich“.

## 0.71.0 – 16.12.2026

- Neue Übung „Endlos-Position im kleinen Bereich“ als Übung 7.0 von Technik-Level 1, drei Durchgänge. Die Kugeln 7, 8 und 9 liegen dicht vor einer Ecktasche und fallen der Reihe nach alle in diese Ecke; danach wieder aufsetzen und vom Weißen aus weiterspielen, höchstens dreimal – also bis zu 9 Punkte je Durchgang.

## 0.70.0 – 16.12.2026

- Neue Übung „6-Kugeln-Positionsübung 1“ als Übung 9.0 von Technik-Level 1, drei Durchgänge. Sechs Kugeln liegen einen Diamanten vor den langen Banden, vor den vier Ecken und vor den Mitteltaschen; alle sechs versenken, Reihenfolge und Tasche frei, mit Ansage. Der erste Stoß kommt aus der Hand, höchstens 6 Punkte je Durchgang. Die Endlos-Variante für Fortgeschrittene steht in den Hinweisen.

## 0.69.0 – 16.12.2026

- Neue Übung „Treffsicherheit für Einsteiger II“ als Übung 8.0 von Technik-Level 1, ein Durchgang. Eine Kugel liegt einen Diamanten vor Kopf- und langer Bande und geht 20-mal in die Ecke daneben; der Weiße steht dabei nacheinander auf 20 Punkten, von gerade bis gut 50° geschnitten und von kurz bis über den halben Tisch. Höchstens 20 Punkte je Durchgang.

## 0.68.0 – 16.12.2026

- Neue Übung „4x4 Kugeln versenken“ als Übung 6.0 von Technik-Level 1, drei Durchgänge. Vier Gruppen zu je vier Kugeln liegen einen Diamanten vor den langen Banden; Kugel 1 geht in die Mitteltasche, die Kugeln 2 bis 4 in die Ecke ihrer Seite. Der Weiße liegt für jeden Stoß auf dem Mittelpunkt des Tisches, höchstens 16 Punkte je Durchgang.

## 0.67.3 – 16.12.2026

- Der Vermerk „Als Nächstes“ steht auf der SFA-Karte jetzt rechts neben dem Namen statt darüber. So steht „SFA-Teil …“ in einer Flucht mit den Namen der anderen Karten.

## 0.67.2 – 16.12.2026

- Auch die Karten der SFA-Teile zeigen jetzt alle Übungen statt nur der ersten vier mit „…“. Die Liste rollt ab der fünften Übung, und jede Übung lässt sich anklicken und einzeln spielen – wie bei den anderen Workouts.

## 0.67.1 – 16.12.2026

- Die Workout-Karten zeigen jetzt alle Übungen statt nur der ersten vier und
  „…“. Hat ein Workout mehr als vier, lässt sich die Liste auf der Karte
  rollen; so ist auch in Technik-Level 1 jeder Drill der Standard-Position
  einzeln anklickbar.

## 0.67.0 – 16.12.2026

- Neue Karte **Standard-Position** in der Liste der Übungen: acht Drills mit
  typischen Lagen aus dem Spiel, gewählt mit den Knöpfen 1 bis 8. Je Drill
  liegen ein Weißer und eine Kugel; der Weiße soll nach dem Treffer in eine
  Positionszone, meist in der Tischmitte. Der Hinweis nennt den Stoßpunkt
  aus der Zeichnung.
- Gewertet wird einfacher als mit dem Protokoll des Buches: ein Durchgang
  sind sieben Stöße, eingetragen wird die Summe aus versenkten Kugeln und
  erreichten Positionen, höchstens 14 Punkte.
- **Technik-Level 1** hat die acht Drills als Übung 5.0, je ein Durchgang.

**Innen.** SEED_VERSION 54. Die Lagen sind aus der Zeichnung gemessen und
liegen höchstens einen Zoll daneben; die acht Drills entstehen aus einer
Liste in aufbau.ts (`STANDARD_POSITIONEN`).

## 0.66.0 – 16.12.2026

- Neue Karte **Die Vier Amigos** in der Liste der Übungen: Stoppball,
  Austauschball, Zugball und Nachläufer auf einer Karte, die Übung wählt man
  wie beim Schnittball mit Knöpfen darunter. Drei der vier sind neu:
  - **Austauschball:** Aufbau wie beim Stoppball, der Weiße soll dort liegen
    bleiben, wo die Kugel lag.
  - **Zugball:** Aufbau wie beim Stoppball, der Weiße läuft zurück an die
    Kopfbande und von dort in die Positionszone davor.
  - **Nachläufer:** Oben wie beim Stoppball, unten eine Diamantlinie weiter
    rechts; der Weiße läuft der Kugel in eine von zwei Positionszonen nach.

  Jede versenkte Kugel zählt einen Punkt, das Ziel der Übung einen weiteren,
  höchstens 12 je Durchgang.
- **Technik-Level 1** hat jetzt alle Vier Amigos als Übung 1.0 bis 4.0, je
  drei Durchgänge.
- **Nachlauf in die Ecke** steht nicht mehr in der Liste der Übungen. Als
  Übung 03 von SFA-Teil 1 bleibt sie spielbar, mit ihrem Verlauf.

**Innen.** SEED_VERSION 53. Die Lagen sind aus den Zeichnungen gemessen;
Austauschball und Zugball stehen höchstens 0,7 Zoll neben dem Stoppball und
nutzen dessen Aufbau. Ausgeblendete Übungen stehen in `NUR_IM_WORKOUT`
(familien.ts).

## 0.65.1 – 15.12.2026

- Auf den Workout-Karten steht hinter den Übungsnamen keine Zahl mehr. Das
  „· 3“ war die Zahl der Durchgänge oder Versuche, ließ sich aber ohne
  Einheit nicht lesen. Wie viel ein Workout umfasst, steht weiter in der Zeile
  darüber, etwa „2 Übungen · 6 Durchgänge“.

## 0.65.0 – 15.12.2026

- Neue Übung **Stoppball** in der Sammlung und als Übung 1.0 von
  **Technik-Level 1**: sechs gerade Stöße in die beiden Ecken links. Die Weißen
  stehen auf der dritten Diamantlinie von rechts, ¼, ¾ und 1¼ Diamanten von der
  langen Bande. Die oberen drei Kugeln liegen etwa 25 Zoll vor ihnen, die
  unteren drei nur etwa 12,5 Zoll. Jede versenkte Kugel zählt einen Punkt, ein
  exakter Stopp gibt einen weiteren, höchstens 12 je Durchgang. Der Hinweis
  sagt, was „exakt“ heißt: Der Weiße bleibt am Treffpunkt liegen und dreht sich
  nicht mehr.
- Technik-Level 1 lässt sich damit starten.

**Innen.** SEED_VERSION 52. Die Lagen sind aus der Zeichnung gemessen und als
gerade Linie Weißer – Kugel – Zielpunkt der Tasche gebaut. Tests prüfen das und
den Abstand zur Messung (unter einem Zoll).

## 0.64.0 – 15.12.2026

- Auf der Seite **Workouts** lässt sich jede Übung einzeln starten: Ein Klick
  auf ihren Namen in der Karte, etwa „Reihenfolge und Taschen-Ansage · 3“,
  spielt nur diese Übung. Die Kopfzeile sagt dann „Übung 2 von 2“.
  **Starten** spielt wie bisher alle Übungen hintereinander. Das gilt für die
  mitgelieferten und die eigenen Workouts; die SFA-Teile haben dafür weiter
  den Knopf „Spielen“ auf ihrer Ergebnisseite.
- Übungen, die nicht mehr in der Sammlung stehen, sind nicht anklickbar.
- Das README nennt alle elf mitgelieferten Workouts.

**Innen.** Die Ablaufseite versteht `?uebung=N` jetzt bei jedem Workout, als
Stelle im Workout. Neue Tests für die Ablaufseite und den Klick auf der Karte.

## 0.63.0 – 15.12.2026

- Neue Übung **Reihenfolge und Taschen-Ansage** in der Sammlung und als Übung 2.0
  von **Technik-Level 0**: Vier Kugeln liegen je einen Diamanten von der kurzen
  und der langen Bande, eine in jeder Ecke des Tisches. Sie werden der Reihe
  nach von 1 bis 4 versenkt, zweimal diagonal über den Tisch. Die Tasche ist
  frei, wird aber vor jedem Stoß angesagt. Ball in Hand gibt es nur auf
  Kugel 1. Ein Punkt je Kugel, höchstens 4 je Durchgang, im Workout drei
  Durchgänge. Der Hinweis beschreibt auch die Endlos-Fassung mit bis zu
  12 Punkten.
- Technik-Level 0 hat damit zwei Übungen, die Karte zeigt
  „2 Übungen · 6 Durchgänge“.

**Innen.** SEED_VERSION 51.

## 0.62.2 – 15.12.2026

- Der Hinweis der **Winkel-Staffel** sagt jetzt, wie stark die Lage des Weißen
  im Feld den Schnitt verändert: Bei Kugel 5 liegt er zwischen etwa 42° (nah an
  der Bande, zur Tischmitte hin) und 84° (obere äußere Ecke des Feldes).

**Innen.** SEED_VERSION 50, damit der neue Hinweis auf jedes Gerät kommt. Ein
Test rechnet beide Werte aus den Ecken des Feldes nach.

## 0.62.1 – 15.12.2026

- Workouts mit zählenden Übungen nennen **Durchgänge** statt Versuche. Die Karte
  von Technik-Level 0 zeigt jetzt „1 Übung · 3 Durchgänge“ statt
  „3 Versuche“. Ein Workout mit beiden Arten nennt beides, etwa
  „3 Übungen · 20 Versuche · 3 Durchgänge“.
- Dasselbe gilt in der Übersicht am Ende eines Workouts und in der Rückfrage
  beim Abbrechen („erfasste Durchgänge dieser Übung werden verworfen“).

**Innen.** Neue Hilfe `umfang()` in `domain/text.ts`.

## 0.62.0 – 15.12.2026

- Neue Übung **Winkel-Staffel** in der Sammlung und als erste Übung von
  **Technik-Level 0**: Fünf Kugeln stehen quer auf der Mittellinie unter der
  Mitteltasche. Sie gehen der Reihe nach in die Mitteltasche gegenüber, mit Ball
  in Hand in einem von zwei Feldern links und rechts. Der Schnitt wird von
  Kugel 1 bis Kugel 5 immer dünner, mit dem gezeichneten Weißen etwa 31°, 37°,
  44°, 54° und 68°. Gezählt wird ein Punkt je versenkter Kugel, höchstens 5 je
  Durchgang, im Workout drei Durchgänge.
- Ein Hinweis weist darauf hin, dass der Weiße bei Kugel 1 und 2 aus der
  Feldmitte die nächste Kugel streift und deshalb weiter zur Ecke hin gehört.

**Innen.** SEED_VERSION 49. Die Abstände aus dem Buch („2 Kugelbreiten“) gelten
als Lücke, die Kugelmitten stehen also drei Kugelbreiten auseinander. Tests
prüfen Lage, Felder, Ziellinien, Schnittwinkel und den freien Weg des Weißen.

## 0.61.0 – 15.12.2026

- Unter **Weitere Workouts** gibt es vier neue Felder: **Technik-Level 0** bis
  **Technik-Level 3**, in einer eigenen Reihe unter Referenz-Linien,
  Banden-Systeme und Safe-Sicherheitsspiel. Sie sind noch leer („Übungen
  folgen.“) und werden nach und nach gefüllt.

**Innen.** Die Gruppe `technik` gehört zu den weiteren Workouts; der Abschnitt
behält über beide Reihen genau einen hervorgehobenen Starten-Knopf.

## 0.60.1 – 15.12.2026

- Die Workout-Seite markiert „Als Nächstes“ erst, wenn das Profil geladen ist. Vorher stand beim Öffnen kurz Teil 0 als nächster da, auch wenn er schon ein Abzeichen hatte (Befund 87).
- „Trainieren“ im Baukasten plant bei zählenden Übungen 5 Durchgänge statt 20 – so viele wie „Standard“ auf der Übungsseite. Das gilt für jeden Start ohne Längenangabe (Befund 88).
- Eine zurückgezogene mitgelieferte Übung verschwindet jetzt auch aus eigenen Workouts, so wie beim Löschen von Hand. Bisher blieb dort „nicht mehr in deiner Sammlung“ stehen und zählte bei den Versuchen mit (Befund 89).

**Innen.** minimatch 11.0.9 → 11.0.13 (nur in den Werkzeugen für Prüfen und Bauen); `npm audit` meldet 0, der erzeugte `sw.js` ist Zeichen für Zeichen gleich (Befund 90). Neue Tests zu allen drei Korrekturen, je mit Gegenprobe.

## 0.60.0 – 15.12.2026

- Die Workout-Seite zeigt, welcher SFA-Teil dran ist: der erste spielbare Teil ohne Abzeichen trägt „Als Nächstes“ und das hervorgehobene „Starten“. Ein Teil mit Abzeichen nennt es auf seiner Karte, etwa „Abzeichen Weiß · 640 Punkte“. Haben alle spielbaren Teile ein Abzeichen, ist keiner hervorgehoben.
- Zählende Übungen (Punkte je Durchgang, z. B. alle SFA-Übungen) bieten Kurz · 3, Standard · 5 und Intensiv · 10 Durchgänge statt 10, 20 und 30. „Frei“ fragt dort „Wie viele Durchgänge?“ und schlägt 3 vor. Auch „Kurze Einheit“ auf der Startseite plant bei ihnen 3 Durchgänge.
- Auf der Startseite ist unter „Der Coach empfiehlt“ nur noch die erste „Kurze Einheit“ bernsteinfarben hervorgehoben.
- Die Seite einer Workout-Übung, die sich nicht bewerten lässt, sagt „Abbrechen“ statt „Workout verlassen“ – mit derselben Rückfrage wie überall.

**Innen.** `naechsterSfaTeil` (WorkoutsPage) und `formatAttempts` mit `COUNT_SESSION_ATTEMPTS` (domain/types.ts) sind getestet, ebenso die Knöpfe der Übungsseite für beide Wertungsarten.

## 0.59.2 – 15.12.2026

- Auf der Seite Workouts ist je Abschnitt höchstens ein Knopf bernsteinfarben hervorgehoben: bei der SFA nur „Starten“ des ersten Teils, der sich spielen lässt, bei den eigenen Workouts nur „Neues Workout“. Gesperrte „Starten“-Knöpfe sind nicht mehr hervorgehoben.
- Auf schmalen Bildschirmen wurden in der Abzeichen-Leiter der SFA-Ergebnisseite die Namen abgeschnitten, etwa „Dunkelgrün“. Bis 560 Pixel Breite stehen sie jetzt mit Farbfeld und Punktgrenze unter der Leiter („Dunkelgrün ab 800“); auf breiteren Schirmen bleiben sie in den Stufen.

**Innen.** Neuer Test, dass je Abschnitt der Workout-Seite höchstens ein Knopf hervorgehoben ist und nie ein gesperrter; die Namen unter der Leiter sind im Test der Ergebnisseite festgehalten.

## 0.59.1 – 15.12.2026

- Einheitliche Begriffe rund um die SFA: Der Mittelwert heißt überall „Mittel“ statt „Schnitt“ – auf der Ergebnisseite, in der Zusammenfassung („Mittel je Durchgang“), beim Spielen („im Mittel beider Teile“) und in den Hinweisen der Standardbälle und der Positionsübungen.
- Auf der Ergebnisseite ist das Wort „Termin“ verschwunden: Oben steht „Es zählt jeweils, wie du die Übung zuletzt gespielt hast.“, die Kurve zeigt das „Mittel an jedem Spieltag“, die Tabelle darunter beginnt mit „Datum“, und ohne Spiel steht dort „Noch nicht gespielt“.
- Der Knopf „Ganzen Teil spielen“ heißt jetzt „Teil starten“.
- In einem laufenden Workout heißt ein „Abschnitt“ jetzt „Übung“: im Abbrechen-Dialog („Bereits beendete Übungen bleiben gespeichert“), in der Übersicht am Ende und auf der Seite einer Übung, die sich nicht bewerten lässt.

**Innen.** Die Seed-Version steigt auf 48, damit die geänderten Hinweise der mitgelieferten Übungen auch auf Geräten ankommen, auf denen die App schon lief. Ein Test hält fest, dass auf der SFA-Ergebnisseite weder „Schnitt“ noch „Termin“ steht.

## 0.59.0 – 15.12.2026

- Die Ergebnisseite eines SFA-Teils zeigt jetzt die höchsten möglichen Punkte: je Übung („höchstens 120 Punkte“), in der Summe und bei der Gesamtwertung. Für SFA-Teil 1 sind das wie in der PAT-Tabelle zusammen 1.549.
- In der Fieberkurve heißt „Maximalwert“ jetzt „höchstens … je Durchgang“, weil die Zahl die Punkte eines einzelnen Durchgangs meint und nicht die der Übung.

**Innen.** Neue Rechnungen `exerciseMaxPoints` und `levelMaxPoints` in der SFA-Wertung; ein Test vergleicht Teil 1 mit der PAT-Tabelle.

## 0.58.0 – 14.12.2026

- SFA-Teil 1 bekommt Übung 10 „9-Ball-Situation“: eine festgelegte Lage mit allen neun Kugeln, abgeräumt nach den 9-Ball-Regeln, ohne Ball in Hand. Ein Punkt je korrekt versenkter Kugel, eine Kombination auf die 9 zählt 9. Drei Durchgänge; 4,5 von 9 Punkten sind 100 %, höchstens 200 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 47.

## 0.57.0 – 14.12.2026

- SFA-Teil 1 bekommt Übung 09 „Standardbälle“ mit fünf eigenen Aufbauten: Langer gerader Ball, Langer winkliger Ball, Kugel vor der langen Bande, Kugel vor der Mitteltasche und Kugel vor der kurzen Bande. Jeder Ball wird dreimal gestoßen, abwechselnd von beiden Seiten; eingetragen wird, wie viele Stöße gelungen sind. Gewertet wird der Schnitt aus allen fünf: 2 von 3 sind 100 %, höchstens 150 %.

**Innen.** Aufbauten nach den Bildern der Übung gemessen; Vorlagen-Nummer 46.

## 0.56.0 – 14.12.2026

- SFA-Teil 1 bekommt Übung 08 „Endlos-Positionsübung“: Drei Kugeln liegen auf der Längsmitte, 7 und 8 auf den beiden Punkten, 9 auf dem Mittelpunkt. Der Reihe nach auf direktem Weg in die angesagte Tasche; sind alle drei gefallen, werden sie wieder aufgesetzt und es geht von der Stelle des Weißen weiter. Ein Punkt je Kugel, bis zu neun je Durchgang, drei Durchgänge; 4,5 Punkte sind 100 %, höchstens 200 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 45.

## 0.55.1 – 14.12.2026

- Die App erscheint nicht mehr in Suchmaschinen: Die Seite bittet Google und Co., sie nicht aufzunehmen. Das ist ein Übergang, solange es keine Anmeldung gibt, und kein Schutz – wer die Adresse kennt, kommt weiterhin hinein. An der Bedienung ändert sich nichts.

## 0.55.0 – 13.12.2026

- SFA-Teil 1, Übung 07 „Bälle Press Bande“ ist vollständig: Teil b „Bälle Press Bande 2“ kommt dazu. Zehn Kugeln liegen fest an der Bande – an den langen Banden auf den Diamanten 1, 3, 5 und 7, dazu je eine mitten an den kurzen Banden. Der Weiße startet fest in der Mitte, ohne Ball in Hand; nach einem Foul beginnt der nächste Durchgang wieder in der Ausgangsstellung. Beide Teile werden gemeinsam gewertet: sechs Durchgänge, 4 Punkte im Schnitt sind 100 %, höchstens 200 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 44.

## 0.54.0 – 13.12.2026

- SFA-Teil 1 bekommt Übung 07a „Bälle Press Bande 1“: Sechs Kugeln liegen fest an der Bande, jede auf der Höhe eines Diamanten – je zwei an den langen Banden vor der Kopfbande, zwei an der Kopfbande. In beliebiger Reihenfolge direkt in die vier Ecktaschen. Start mit Ball in Hand, danach von dort, wo der Weiße liegen bleibt. Ein Punkt je Kugel, drei Durchgänge; 3 von 6 Punkten sind 100 %, höchstens 200 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 43.

## 0.53.0 – 13.12.2026

- SFA-Teil 1, Übung 06 „Großer Positionsbereich“ ist vollständig: Teil b „Großer Positionsbereich 2“ kommt dazu. Dieselben sechs Kugeln liegen auf der Längsmitte – 1, 3 und 5 vom Fußpunkt zur Fußbande, 2, 4 und 6 vom Kopfpunkt zur Kopfbande. Der Reihe nach direkt versenken, 1, 3 und 5 in eine Ecke rechts, 2, 4 und 6 in eine Ecke links. Beide Teile werden gemeinsam gewertet: sechs Durchgänge, 3,33 von 6 Punkten im Schnitt sind 100 %, höchstens 180 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 42.

## 0.52.0 – 13.12.2026

- SFA-Teil 1 bekommt Übung 06a „Großer Positionsbereich 1“: Sechs Kugeln liegen auf zwei Querlinien – 1, 3 und 5 auf dem Fußpunkt und darüber, 2, 4 und 6 auf dem Kopfpunkt und darunter. Der Reihe nach direkt versenken, die ungeraden in die Ecke oben rechts, die geraden in die Ecke unten links. Start mit Ball in Hand, danach von dort, wo der Weiße liegen bleibt. Ein Punkt je Kugel, drei Durchgänge; 3,33 von 6 Punkten sind 100 %, höchstens 180 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 41.

## 0.51.0 – 13.12.2026

- SFA-Teil 1, Übung 05 „Kleiner Positionsbereich“ ist vollständig: Teil b „Kleiner Positionsbereich 2“ kommt dazu. Fünf Kugeln liegen aneinander auf der Längsmitte, die erste an der Kopfbande; sie werden von außen nach innen in dieselbe Ecktasche gespielt. Start mit Ball in Hand, danach von dort, wo der Weiße liegen bleibt. Beide Teile werden gemeinsam gewertet: sechs Durchgänge, 3,33 von 5 Punkten im Schnitt sind 100 %, höchstens 150 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 40.

## 0.50.0 – 13.12.2026

- SFA-Teil 1 bekommt Übung 05a „Kleiner Positionsbereich 1“: Fünf Kugeln liegen auf einem Bogen um die obere Mitteltasche und werden der Reihe nach dort hinein gespielt – ohne dass der Weiße eine Bande berührt. Start mit Ball in Hand, danach von dort, wo der Weiße liegen bleibt. Ein Punkt je Kugel, drei Durchgänge; 3,33 von 5 Punkten sind 100 %, höchstens 150 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 39.

## 0.49.0 – 12.12.2026

- SFA-Teil 1 bekommt Übung 04 „Rücklauf-Wirkung“, in der Übungsliste „Rücklauf über die Bande“ – den Namen „Rücklauf-Wirkung“ trägt schon Übung 05 von Teil 0. Derselbe Aufbau wie bei Übung 03, diesmal mit Zugball: Der Weiße läuft zurück an die kurze Bande hinter sich und von dort in die Positionszone. Ein Punkt je Treffer und einer für die Position; eine lange Bande darf der Weiße nur bei den äußeren Kugeln berühren. Drei Durchgänge, 10 von 12 Punkten sind 100 %, höchstens 120 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 38.

## 0.48.0 – 12.12.2026

- SFA-Teil 1 bekommt Übung 03 „Nachlauf-Wirkung“, in der Übungsliste „Nachlauf in die Ecke“ – den Namen „Nachlauf-Wirkung“ trägt schon Übung 04 von Teil 0. Sechs Kugeln liegen auf Diamant 3, je drei vor den beiden Ecktaschen an der Kopfbande; der Weiße steht auf Diamant 5 gerade dahinter. Ein Punkt je Treffer und einer, wenn der Weiße in der Positionszone vor der Tasche liegt oder ihr in die Tasche folgt. Drei Durchgänge, 11 von 12 Punkten sind 100 %, höchstens 109 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 37.

## 0.47.0 – 12.12.2026

- SFA-Teil 1 bekommt Übung 02 „Stoß-Geradlinigkeit“: Drei Weiße liegen auf Diamant 6, vor jedem steht auf Diamant 2 eine Gasse aus zwei Kugeln, zwei Kugelbreiten weit. Der Weiße läuft effetfrei mit Speed 2 durch die Gasse an die Kopfbande, durch dieselbe Gasse zurück und bleibt im Zielfeld am Fußende liegen. Vier Durchgänge mit 0 bis 3 Punkten; 2,5 je Durchgang sind 100 %, höchstens 120 %.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 36.

## 0.46.0 – 12.12.2026

- SFA-Teil 1 hat seine erste Übung: „Stoß-Geschwindigkeit 1–4“. Vier Kugeln liegen auf Diamant 6; Kugel 1 läuft eine Tischlänge, Kugel 4 vier. Kugel 1 und 3 sollen im linken Zielfeld liegen bleiben, 2 und 4 im rechten – beide Felder sind zwei Diamanten tief und so breit wie der Tisch, jeder Speed steht bei seinem Weg. Drei Durchgänge mit 0 bis 4 Punkten; 3,33 Punkte je Durchgang sind 100 %, höchstens 120 %.
- Zielwerte, die eine Nachkommastelle nicht fasst, stehen mit zweien da: „3,33“ statt „3,3“. Der Schnitt auf der Ergebnisseite bekommt dieselbe Stellenzahl: „Schnitt 3,33 / 3,33“.

**Innen.** Aufbau nach dem Bild der Übung gemessen. Ein Zielfeld kann mehrere Aufschriften an festen Stellen tragen (`labels`), auch beim Teilen und Spiegeln. Zielwert 10/3, damit die Prozente genau auf den Faktor 30,00 des Buches kommen. Vorlagen-Nummer 35.

## 0.45.0 – 11.12.2026

- Neue Übung „Geschwindigkeits-Kontrolle in Viertel-Schritten“ (Stufe B): Vier Kugeln liegen auf den vier Bahnen zwischen den Längs-Diamanten und laufen gerade an die Kopfbande und zurück in ihr Feld – Speed 1, 1,25, 1,5 und 1,75. Jedes Feld lässt zwei Diamanten Spiel in der Länge, aber nur einen in der Breite: Tempo und Geradlinigkeit werden zugleich geprüft.

**Innen.** Aufbau nach dem Bild der Übung gemessen; Vorlagen-Nummer 34.

## 0.44.0 – 11.12.2026

- Übungen, die dasselbe Bild in Stufen zeigen, stehen in der Liste auf einer Karte: Schnittball (10°, 15°, 20°, 30°), Nachlauf (20 cm, 50 cm, mittel), Rückzieher (30 cm, 55 cm), Mitteltasche (aus der Entfernung, gerade, im Schnitt) und Stop-Shot (nah, kurz, mittel). Die Stufe wählst du mit den Knöpfen unter dem Bild. Jede Stufe bleibt eine eigene Übung mit eigener Wertung und eigenem Verlauf.
- „Rückzieher kurz“ ist aus der Sammlung genommen: Es war derselbe Stoß wie „Rückzieher 55 cm“ – gleiches Effet, gleiches Tempo, die Weiße kommt 23 statt knapp 22 Zoll zurück. Hast du die Übung im Baukasten bearbeitet, bleibt deine Fassung stehen.

**Innen.** Die Familien stehen in `seed/drills/familien.ts`, nur für die Anzeige; Kennungen, Verlauf und Workouts bleiben unberührt. Ein Filter, der eine Stufe ausblendet, blendet auch ihren Knopf aus. Die Sammlung hat jetzt 39 Übungen.

## 0.43.0 – 11.12.2026

- Neues Workout „Safe-Sicherheitsspiel“ unter „Weitere Workouts“, neben Referenz-Linien und Banden-Systeme. Die Übungen folgen.

**Innen.** Ein weiterer Eintrag in der Liste der mitgelieferten Workouts; an der Sammlung der Übungen ändert sich nichts.

## 0.42.1 – 11.12.2026

- Die Linien auf dem Tisch – Wege der Kugeln und Ziellinien des Weißen – sind deutlich dünner (0,2 statt 0,45). Die Pfeilspitzen sind etwas größer, damit die Laufrichtung gut zu sehen bleibt.
- Winkel-Bälle: Das Feld für den Weißen heißt jetzt „Ball in Hand“ statt „Weißer frei“. Die Schrift steht unter dem Weißen, die Ziellinien laufen nicht mehr durch sie hindurch.

**Innen.** Zielfelder können ihre Beschriftung an der Bandenseite tragen (`labelAtRail`), auch beim Teilen. Vorlagen-Nummer 33.

## 0.42.0 – 10.12.2026

**8-Ball-Situation, Übung 10 von SFA-Teil 0.** Eine typische Lage kurz vor
Schluss: fünf Kugeln der eigenen Gruppe und die Acht, die an der Kopfbande
festliegt. Vom gezeichneten Platz des Weißen aus alle sechs in einer Aufnahme,
die fünf in beliebiger Reihenfolge, die Acht zuletzt, jede mit Ansage. Fällt
die Acht zu früh, zählt der Durchgang 0. Drei Durchgänge à bis zu 6 Stöße,
3 von 6 Punkten sind 100 Prozent, höchstens 200 Prozent.

Damit hat SFA-Teil 0 alle zehn Übungen, zusammen 41 Durchgänge.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 32.

## 0.41.0 – 10.12.2026

**Standardbälle, Übung 09 von SFA-Teil 0.** Fünf Aufbauten, die im Spiel oft
vorkommen, jeder mit eigenem Tischbild: gerade in die Mitteltasche vom
Fußpunkt, geschnitten in die Mitteltasche aus der Tischmitte, dünn geschnitten
in die Ecke an der kurzen Bande, zwei Kugeln vor den Ecken vom anderen
Tischende aus und die Kugel vor der kurzen Bande mit dem Weißen in der Ecke.
Jeder wird dreimal gestoßen, abwechselnd von beiden Seiten – beide Seiten
sind eingezeichnet. Die App führt durch die fünf als Teil 1 bis 5; gewertet
wird der Schnitt aller fünf, 2,0 von 3 sind 100 Prozent, höchstens
150 Prozent.

Eine Übung kann damit mehr als zwei Teile haben. Die Zielzeile sagt dann
„im Schnitt aller 5 Teile", die Ergebnisseite „3 Teile fehlen" statt immer
„ein Teil fehlt".

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 31.

## 0.40.0 – 10.12.2026

**Press-Bande, Übung 08 von SFA-Teil 0.** Vier Kugeln liegen an der Bande
fest, jede einen Diamanten vor einer Ecke, im Kreis herum: 1 an der Fußbande
vor der Ecke unten rechts, 2 unten vor der linken Ecke, 3 an der Kopfbande vor
der Ecke oben links, 4 oben vor der rechten Ecke. Der Reihe nach, jede an ihrer
Bande entlang in ihre Ecke; Ball in Hand nur auf die Eins. Drei Durchgänge à 4
Stöße, 3 von 4 Punkten je Durchgang sind 100 Prozent, höchstens 133 Prozent.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 30.

## 0.39.0 – 10.12.2026

**Großer Positionsbereich – endlos, der zweite Teil von Übung 07.** Vor den
drei Taschen an der unteren langen Bande liegt je eine Kugel, an denselben
Stellen wie im ersten Teil. Der Reihe nach: 1 in die rechte Ecke, 2 in die
linke, 3 in die Mitteltasche. Sind alle drei gefallen, werden sie wieder
aufgesetzt, und es geht vom Weißen aus weiter – höchstens dreimal, also bis zu
9 Punkte je Durchgang.

**Übung 07 wird jetzt aus beiden Teilen gewertet**, wie der Kleine
Positionsbereich: der Schnitt aller sechs Durchgänge, 5,0 Punkte sind
100 Prozent, höchstens 7,5 und damit 150 Prozent. Bisher galt der vorläufige
Zielwert 4,0 aus dem ersten Teil allein. SFA-Teil 0 hat damit 30 Durchgänge.

Im Hinweistext des Kleinen Positionsbereichs – endlos bleibt das
Prozentzeichen jetzt bei seiner Zahl, wie überall sonst.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 29.

## 0.38.0 – 10.12.2026

**Großer Positionsbereich, Übung 07 von SFA-Teil 0.** Vor jeder der sechs
Taschen liegt eine Kugel, einen halben Diamanten von den Banden – an den Ecken
auf der Winkelhalbierenden, an den Mitteltaschen genau davor. Alle sechs
sollen in einer Aufnahme fallen, der Reihe nach von 1 bis 6, jede in die
Tasche, vor der sie liegt. Die Reihenfolge zieht den Weißen im Zickzack über
den ganzen Tisch. Start mit Ball in Hand; drei Durchgänge à 6 Stöße, 4 von 6
Punkten je Durchgang sind 100 Prozent.

Das Datenblatt kündigt einen zweiten Teil an. Kommt er dazu, wird die Übung
wie der Kleine Positionsbereich aus beiden Teilen gewertet, dann mit dem
Zielwert 5,0.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 28.

## 0.37.0 – 10.12.2026

**Kleiner Positionsbereich – endlos, der zweite Teil von Übung 06.** Drei
Kugeln auf einer Senkrechten, einen halben Diamanten vor der Kopfbande: Kugel
1 und 2 in die Ecktasche auf ihrer Seite, Kugel 3 in eine der beiden Ecken am
Kopf, angesagt. Fallen alle drei in einer Aufnahme, werden sie wieder
aufgesetzt und es geht von dort weiter, wo der Weiße liegen blieb – bis zu
dreimal abräumen, also höchstens 9 Punkte je Durchgang. Kugel 1 und 2 haben
ihren Weg eingezeichnet, Kugel 3 beide zur Wahl.

**Übung 06 wird jetzt aus zwei Teilen gewertet.** So steht es im Buch: der
Schnitt aus allen sechs Durchgängen beider Teile mal 25,00, und 25,00 ist
100 geteilt durch 4. Der Zielwert der Übung ist deshalb 4,0 Punkte je
Durchgang statt bisher 2,0 – die beiden Teile haben verschiedene Höchstwerte,
3 und 9 Punkte, zusammen also höchstens 6,0 im Schnitt und damit 150 Prozent.
Beim Spielen heißt der zweite Teil „Teil 2 von 2". SFA-Teil 0 hat jetzt 24
Durchgänge.
Beim Spielen sagt die Zielzeile jetzt, woran der Zielwert misst: „4,0 Punkte
je Durchgang im Schnitt beider Teile sind 100 % – hier sind bis zu 3
möglich". Vorher stand dort „4,0 von 3 Punkten je Durchgang", also eine Zahl,
die in diesem Teil gar nicht zu erreichen ist.

**Innen.** Die Prüfung der Workouts misst den Zielwert jetzt am gewichteten
Mittel der Höchstwerte aller Teile statt an jedem Teil einzeln. Die Vorlage
der mitgelieferten Übungen steht auf 27.

## 0.36.2 – 10.12.2026

**Das Prozentzeichen bleibt bei seiner Zahl.** In der schmalen Spalte neben dem
Tisch brach das Ziel „3,0 von 4 Punkten je Durchgang sind 100 %" so um, dass
das Prozentzeichen allein in der nächsten Zeile stand. Zwischen Zahl und
Zeichen steht jetzt überall ein geschütztes Leerzeichen – im Ziel beim
Spielen, in der Wertung, in den Erfolgen, in der Statistik, in den
Einstellungen und im Baukasten.

**Innen.** Ein Werkzeug `prozent()` setzt den Wert und das Zeichen zusammen,
statt beides an achtzehn Stellen einzeln zu schreiben. In der Tabelle der
Statistik stand bei einer nie geübten Übung bisher ein Prozentzeichen ohne
Zahl; die Zelle bleibt jetzt leer. Die Vorlage der mitgelieferten Übungen
steht auf 26, weil derselbe Satz im Text einer Übung steht.

## 0.36.1 – 10.12.2026

**Der Rückweg bei der Rücklauf-Wirkung ist zu erkennen.** Hin- und Rückweg des
Weißen sind dieselbe Gerade. Bisher waren beide gezeichnet – zwei Strichelungen
übereinander, deren Lücken die jeweils andere ausfüllt, zu sehen war eine
durchgezogene Linie ohne Hin und Zurück. Jetzt steht dort eine einzige
gestrichelte Linie vom Kontaktpunkt an der Kugel abwärts an die Bande, mitten
durch den Weißen, mit dem Pfeil dort, wo der Weiße am Ende liegt. So zeigt es
auch die Zeichnung im Buch. Das Auffächern von 0,9 Zoll entfällt, die Linie
endet wieder genau an der richtigen Stelle – beim mittleren Ball im Mittelloch
unten.

**Innen.** Dieser Weg hängt an keinem Ball, er beginnt frei am Kontaktpunkt;
die Prüfung der mitgelieferten Übungen lässt solche Wege jetzt zu. Die Vorlage
der mitgelieferten Übungen steht auf 25.

## 0.36.0 – 10.12.2026

**Kleiner Positionsbereich, Übung 06 von SFA-Teil 0.** Drei Kugeln auf der
Längsmitte vor der Fußbande: die erste auf dem Fußpunkt, die dritte eine
Kugelbreite vor der Bande, die zweite genau dazwischen. Alle drei sollen in
einer Aufnahme fallen – Reihenfolge und Taschen wählt der Spieler selbst und
sagt sie vorher an. Deshalb zeigt die Übung keine Laufwege: es gibt nicht den
einen richtigen. Der Weiße liegt da, wo ihn das Buch zeichnet; gestartet wird
mit Ball in Hand auf dem ganzen Tisch. Drei Durchgänge à 3 Stöße, 2 von 3
Punkten je Durchgang sind 100 Prozent.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 24.

## 0.35.0 – 10.12.2026

**Rücklauf-Wirkung, Übung 05 von SFA-Teil 0.** Derselbe Aufbau wie Übung 04 –
fünf Kugeln quer vor dem oberen Mittelloch, zu jeder ein Weißer auf der
Geraden dahinter –, diesmal mit Zugball: die Kugel fällt ins Mittelloch, der
Weiße läuft gegen seine Stoßrichtung zurück an die untere Bande. Der Rückweg
ist gezeichnet; er fächert ein kleines Stück neben dem Hinweg auf, sonst
lägen beide übereinander. Bei den vier äußeren Kugeln gibt es bis zu zwei
Punkte, bei der mittleren drei – nur deren Gerade endet unten in der
Mitteltasche, die anderen treffen die Bande. Drei Durchgänge à 5 Stöße,
7 von 11 Punkten je Durchgang sind 100 Prozent.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 23. Die Bausteine
der Reihe vor dem Mittelloch heißen jetzt neutral `reihe…`, weil beide
Übungen sie benutzen.

## 0.34.1 – 10.12.2026

**Beim Zählen heißt die Zahl jetzt „Punkte", nicht „Treffer".** Bei den
SFA-Übungen zählt man keine Treffer, sondern Punkte – bei der
Nachlauf-Wirkung gibt es für einen einzigen Stoß bis zu drei davon. Die
Knöpfe am Tisch, der Satz darüber („wie viele Punkte er gebracht hat"), die
Zielzeile („9,0 von 15 Punkten je Durchgang sind 100 %") und die Texte auf
der Übungsseite und im Baukasten sagen es jetzt so. Bei einem Punkt steht
„1 Punkt eintragen", nicht „1 Punkte eintragen".

Auf der Ergebnisseite einer gezählten Einheit steht die Summe als „Punkte
gesamt". Die Wertung der App, die dort bisher daneben als „Punkte" stand,
fällt bei diesen Übungen weg: zwei verschiedene Zahlen unter demselben Wort
wären nur verwirrend, und sie sagt dasselbe wie das Ergebnis in Prozent.

Wo „Treffer" wirklich einen Treffer meint – die Trefferquote, die Frage „Was
zählt als Treffer" im Baukasten –, bleibt das Wort stehen.

## 0.34.0 – 10.12.2026

**Nachlauf-Wirkung, Übung 04 von SFA-Teil 0.** Fünf Kugeln liegen quer vor dem
oberen Mittelloch, die mittlere auf dem Mittelpunkt des Tisches, mit je einer
Kugel Abstand – die Lücken sind als gestrichelte Kugeln gezeichnet, wie im
Buch. Zu jeder Kugel steht ein Weißer auf der Geraden dahinter, einen
Diamanten zurück: Weißer, Kugel und Mitteltasche in einer Linie. Mit Nachlauf
sollen beide Kugeln in dieselbe Tasche fallen. Je Stoß gibt es bis zu drei
Punkte – einen fürs Einlochen mit sichtbarem Nachlauf, zwei, wenn der Weiße
die Gegenbande erreicht, drei, wenn er hinterherfällt. Drei Durchgänge à
5 Stöße, 9 von 15 Punkten je Durchgang sind 100 Prozent.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 22.

## 0.33.0 – 10.12.2026

**Winkel-Bälle, Übung 03 von SFA-Teil 0.** Fünf Kugeln stehen in einer Reihe
eineinhalb Diamanten vor der Kopfbande, mit je einer Kugel Abstand. Der Weiße
wird vor jedem Versuch frei in einem Feld von einem Diamanten aufgesetzt; die
Kugeln kommen der Reihe nach in dieselbe Ecktasche. Von Kugel 1 bis Kugel 5
wird der Schnitt immer dünner. Gezeichnet sind beide Fächer: die Ziellinien
vom Weißen, die jeweils eine Kugelbreite vor der Kugel enden – auf dem
Geisterball, nicht auf der Kugel –, und die Wege der Kugeln in die Ecke.
Drei Durchgänge à 5 Stöße, 3 Treffer je Durchgang sind 100 Prozent.

**Innen.** Die Vorlage der mitgelieferten Übungen steht auf 21; wer die App
schon gestartet hat, bekommt die neue Übung beim nächsten Start dazu.

## 0.32.0 – 10.12.2026

**Beschreibung und Ziel stehen beim Spielen neben dem Tisch.** Bis jetzt
zeigte die Erfassung nur den Tisch; worum es in der Übung geht und wann ein
Versuch zählt, stand allein auf der Übungsseite — also dort, wo man während
eines Durchgangs nicht ist. Jetzt steht rechts neben dem Tisch ein Kasten mit
der Beschreibung und einer mit dem Ziel. Im Ziel steht bei einer SFA-Übung
zuerst die Zahl, die 100 Prozent bringt („2,0 von 3 Treffern je Durchgang sind
100 %"), darunter der Hinweis des Coachs mit den Regeln. Auf schmalen Geräten
rutscht der Text unter den Tisch, statt ihn klein zu drücken. Hat eine Übung
weder Beschreibung noch Hinweis und keinen Zielwert, bleibt der Kasten ganz
weg und der Tisch bekommt die ganze Breite.

**Innen.** Die Zahlenschreibweise mit deutschem Komma stand zweimal im Code;
sie steht jetzt als `dezimal` in `domain/text.ts`.

## 0.31.0 – 10.12.2026

**Übung 02 von SFA-Teil 0: „Geschwindigkeits-Kontrolle vom Kopffeld“.** Drei
Gassen aus je zwei Kugeln stehen einen Diamanten vor der Fußbande, jede zwei
Kugelbreiten weit, auf den drei Längs-Diamanten-Linien. Der Weiße startet im
Kopffeld, läuft durch die Gasse, an die Fußbande, durch dieselbe Gasse zurück
und soll im Zielfeld liegen bleiben — das reicht von einem Diamanten vor den
Gassen bis zur Kopfbande. Drei Stöße je Durchgang, vier Durchgänge, ein Punkt
je gelungenem Stoß. Die Übung steht in SFA-Teil 0 an zweiter Stelle.

**Innen.** `SEED_VERSION` steht auf 20, damit die neue Übung auch auf Geräten
ankommt, die schon einmal eingespielt haben.

## 0.30.1 – 06.12.2026

**Legende nur mit dem, was zu sehen ist.** Unter dem Tisch auf der
Übungsseite standen immer „Weiße“, „Weg der Objektkugel“ und „Weg der
Weißen“ – auch bei Übungen ohne Weiße wie der Geschwindigkeits-Kontrolle.
Jetzt nennt die Legende nur, was das Bild zeigt (Befund 86).

## 0.30.0 – 06.12.2026

**Kugel statt Ball.** Die App spricht jetzt von Kugeln: die Weiße,
Objektkugel, Störkugel, Geisterkugel, „Kugel 3“, „Kugeln am Stück“. Das gilt
in Baukasten, Training, Auswertung, Einstellungen und in den Texten der
mitgelieferten Übungen. Fünf Übungen heißen deshalb anders: „Kugel an der
Bande“, „Kugel an der Bande gerade“, „Kombination aus zwei Kugeln“, „Safe
hinter die Kugel“ und „Sechs Kugeln an der Bande, der Reihe nach“. Die
festen Fachbegriffe bleiben: Schnittball, Bandenball, „Ball in Hand“ und
gerader, halber oder dünner Ball.

Mitgelieferte Übungen, die du nicht selbst geändert hast, bekommen die neuen
Texte beim nächsten Start. Hast du eine davon im Baukasten gespeichert,
bleibt deine Fassung; die Übungsseite meldet dann, dass die Vorlage
überarbeitet wurde.

**Übung 01 nach den Regeln.** Die Geschwindigkeits-Kontrolle spielt jetzt
vier nummerierte Objektkugeln direkt mit dem Queue, ohne Weiße. Der
Coach-Hinweis nennt die Regeln: Bandenberührungen für Kugel 2 bis 4, was als
Foul zählt, dass gespielte Kugeln liegen bleiben und wie weit die Kugeln
verlegt werden dürfen. Es bleibt bei 5 Durchgängen.

## 0.29.0 – 06.12.2026

**SFA-Teil 0: Übung 01 ist da.** „Geschwindigkeits-Kontrolle“ kommt mit
der App: Vier nummerierte Weiße liegen zwei Bälle vor der unteren Bande,
jeder soll in seinem Feld liegen bleiben (Speed 0,5 bis Speed 2).
Zielwert 3,0, höchstens 4 Treffer je Durchgang, 5 Durchgänge. SFA-Teil 0
lässt sich damit starten, und die Ergebnisseite zählt die Übung mit.

**Spiegeln nimmt die Sperrzone mit.** Bisher blieb die Sperrzone beim
Spiegeln einer Übung auf der alten Seite stehen, nur die Zielzone wanderte
mit (Befund 85).

## 0.28.0 – 06.12.2026

**Zielfelder im Baukasten.** Das neue Werkzeug „Zielfeld“ legt ein
durchscheinendes, gestricheltes Rechteck auf den Tisch, zum Beispiel für
Tempo-Übungen wie „Speed 1“ bis „Speed 2“. Antippen setzt ein Feld von
2 × 1 Diamanten, Aufziehen eine eigene Größe. Unter dem Tisch stehen
Beschriftung, Breite und Tiefe in Diamanten; verschieben durch Ziehen,
entfernen mit der Entf-Taste. Die Felder erscheinen auch beim Trainieren,
auf der Übungsseite, beim Teilen und beim Spiegeln.

**Mehrere Weiße.** Eine Übung kann jetzt mehrere Weiße haben. Ab dem
zweiten tragen sie Nummern (1, 2, 3 …), damit die Reihenfolge klar ist.

**Abstand zur Bande.** Für einen gewählten Ball gibt es „frei“, „1 Ball“,
„2 Bälle“ und „3 Bälle“. Der Ball rückt dann genau so weit an die nächste
Bande, und die Bälle dazwischen sind gestrichelt gezeichnet.

**Laufweg mit Pfeil.** Neue Art für gezeichnete Wege: eine dünne schwarze
Linie mit Pfeilspitze, gedacht für den Weg des Weißen hin und zurück. In
der Legende der Übungsseite stehen Laufweg und Zielfelder, sobald es sie gibt.

## 0.27.1 – 06.12.2026

**Serie behält ihre Zielmarke.** Beim Teilen einer Übung und beim
Einspielen einer Sicherung ging bei der Wertungsart „Serie“ die Zahl
verloren, ab der es volle Punkte gibt; sie stand danach wieder auf 12.

**Läufe überstehen eine Sicherung.** Beim Einspielen einer Sicherung
gingen die Länge jedes Laufs und die Angabe „Cluster offen“ verloren.
Die Punkte blieben, aber „Längster Lauf“ zeigte 0. Beides bleibt jetzt
erhalten. Einheiten, die schon früher aus einer Sicherung kamen, bleiben
ohne Lauflängen.

## 0.27.0 – 06.12.2026

**SFA-Wertung.** Die vier SFA-Teile rechnen jetzt wie der Papierbogen.
Jeder Teil hat zehn Übungen, jede mit einem Zielwert, und eine Übung kann
aus zwei Teilübungen bestehen. Gewertet wird so:

- Nach jedem Durchgang wird eingetragen, wie viele Treffer er gebracht
  hat – ein Knopf je mögliche Zahl, von 0 bis zum Maximalwert.
- Schnitt geteilt durch Zielwert ergibt die Prozent, ohne Obergrenze:
  Bei Zielwert 3,0 bringt der Maximalwert 4,0 also 133.
- Bei zwei Teilübungen zählen alle Durchgänge beider Teile zusammen.
- Es zählt der letzte Termin jeder Übung. Eine nicht gespielte Übung
  zählt 0.
- Die Summe der zehn Übungen ist die Gesamtwertung; 1.000 Punkte sind
  der Richtwert, keine Obergrenze.
- Dazu gibt es das Abzeichen des Levels, von Weiß bis Gold. Über 999
  bleibt es beim obersten.

**Ergebnisseite je SFA-Teil.** Über „Ergebnis“ auf der Karte zu
erreichen. Sie zeigt die Gesamtwertung mit Abzeichen und eine Leiste, wo
man zwischen den Abzeichen steht. Darunter stehen die zehn Übungen mit
Balken: grün ab 100 %, orange ab 80 %, rot darunter. Die Fieberkurve der
angetippten Übung zeigt die Linien bei 100 % und 80 %, darunter die
Tabelle der Durchgänge je Termin. Jede Übung lässt sich dort einzeln
spielen, oder der ganze Teil am Stück.

**Neue Wertungsart „Treffer zählen je Durchgang“** im Baukasten, mit
einstellbarem Maximalwert. Gezählte Treffer bleiben beim Teilen und beim
Einspielen einer Sicherung erhalten.

Die Teile heißen jetzt „SFA-Teil 0“ bis „SFA-Teil 3“, mit Leerzeichen.
Die Übungen selbst folgen.

## 0.26.0 – 06.12.2026

**Sechs mitgelieferte Workouts.** Die Seite Workouts zeigt jetzt oben die
Gruppe „SFA – Spieler-Fähigkeits-Aufbau“ mit SFA-Teil0 bis SFA-Teil3, die
aufeinander aufbauen und darum immer in dieser Reihenfolge stehen.
Darunter stehen unter „Weitere Workouts“ Referenz-Linien und
Banden-Systeme, ganz unten wie bisher die eigenen Workouts mit dem Knopf
„Neues Workout“.

Die sechs kommen mit der App und werden nach und nach mit Beschreibung
und Übungen gefüllt; jede Füllung erreicht das Gerät mit dem nächsten
Update. In der App lassen sie sich nur starten, nicht bearbeiten oder
löschen. Solange eines leer ist, steht dort „Übungen folgen.“ und
„Starten“ ist gesperrt. Sie liegen nicht in der Datenbank, stehen darum
nicht in Sicherungen und bleiben bei „Alles löschen“ erhalten.

**Beschreibungen mit Absätzen.** Die Beschreibung eines eigenen Workouts
wird jetzt in einem mehrzeiligen Feld eingegeben, und die Karte zeigt
die Absätze so an. Fehlt eine Übung, die ein Workout aufführt, steht auf
der Karte „nicht mehr in deiner Sammlung“ statt „Unbekannte Übung“.

## 0.25.3 – 05.12.2026

**Ein Ball an der Bande liegt jetzt sichtbar an der Bande.** Bisher lag
die Bande als 1,35 Zoll breiter Streifen auf der Spielfläche, und ein Ball
an der Bande verschwand zu 1,35 von 2,25 Zoll darunter – Ball 3 der
Karambolage und alle sechs Bälle in „Sechs Bandenbälle, der Reihe nach"
sahen aus, als lägen sie in der Bande. An den Übungen war nichts falsch:
Diese Bälle liegen mit ihrem Rand genau an der Bandennase.

Jetzt liegt die Bande **neben** der Spielfläche, so wie am echten Tisch,
wo die 254 × 127 cm zwischen den Bandennasen gemessen werden. Sie ist so
breit wie das Bandengummi im Profil K-55 (26,2 mm, 1,03 Zoll). Taschen,
Diamanten und Holzrahmen rücken um dieselbe Breite nach außen; der Tisch
wird im Bild dadurch etwas größer, sieht aber aus wie bisher: Die Bande
läuft mit derselben Abschrägung in die Taschen, und ihre Enden hören am
Rand der Taschen auf. Die Ecktasche ist zwischen den Bandennasen 4,5 Zoll
weit, die Diamanten sitzen 90 mm hinter der Nase. Die Mitteltasche bleibt
gezeichnet, wie sie war.

Bälle, Wege, Zielpunkte und Wertungen ändern sich nicht. Eine neue
Prüfung hält fest, dass die Bande nirgends auf der Spielfläche und
nirgends in einer Tasche liegt.

## 0.25.2 – 04.12.2026

**Die Tischzeichnung ist wieder die von 0.24.0.** `TableSvg.tsx` und
`geometry.ts` sind Zeichen für Zeichen auf den Stand vor 0.24.1
zurückgesetzt: Die Bande liegt wieder innen auf dem Tuch, die Diamanten
sitzen wieder 2,5 Zoll von der Bandenlinie, die Ecktasche ragt wieder eine
halbe Zoll über ihre Mündung, die Mitteltasche wieder 1,6 Zoll ins Tuch,
und die Schattenlinie an der Nase ist weg. Die drei Prüfungen, die den
neuen Zuschnitt festhielten, sind mit entfernt.

Die Zeichnung ist damit wieder eine Ansichtssache und keine Messgröße. Was
davon bleibt: **Ein Ball, der an der Bande liegt, ist zu 1,35 von 2,25 Zoll
von der Bandengrafik verdeckt** – bei den sechs Bandenbällen und beim
Störball 3 der Karambolage. An den Ballkoordinaten ändert das nichts, sie
waren nie außerhalb der Spielfläche.

Unberührt bleiben die Übung „Sechs Bandenbälle, der Reihe nach" (0.24.0)
und die Rasterweite Sechzehntel Diamanten (0.25.0).

## 0.25.1 – 04.12.2026

**Die Taschen lagen auf dem Tuch.** Seit die Bande nach außen gezeichnet
wird, deckt sie die Taschen nicht mehr zu – und damit wurde sichtbar, dass
beide zu weit in die Spielfläche ragten. Nachgemessen an der
Vorlagengrafik: dort endet die Mitteltasche genau an der Bandenlinie und
die Ecktasche schneidet die Tuchecke nur so weit an, wie ihre Mündung
breit ist. In der App war es anders:

- **Mitteltasche:** Das gezeichnete Loch saß 1 Zoll hinter der Bandenlinie
  bei 2,6 Zoll Radius – es ragte also 1,6 Zoll ins Tuch. Jetzt liegt sein
  Mittelpunkt eine halbe Mündungsbreite dahinter und es berührt die
  Bandenlinie, mehr nicht.
- **Ecktasche:** Die Raute ragte eine halbe Zoll über ihre Mündung hinaus.
  Jetzt ist ihre dem Tuch zugewandte Kante genau die Mündungslinie zwischen
  den beiden Backen. Dafür reicht sie weiter nach außen, bis unter die
  Bande – vorher stand sie als kleine Raute in einer hellen Ecke, am Tisch
  reicht die Öffnung aber hinter die Bande.

**Der Schatten an der Bandennase.** Eine feine dunkle Linie auf der
Bandenlinie, wie in der Vorlage. Ohne sie gehen Tuch und Bande bei hellen
Farben ineinander über.

**Gemessen statt geschätzt:** Die Vorlagengrafik wurde Pixel für Pixel
ausgewertet – Bandenbreite 1,05 Zoll (App: 1,14), Bandenspiegel 3,95 Zoll
bis zum Diamanten-Ende (App: 3,54), Diamanten 3,07 Zoll von der Nase
(App: 3,0), Mitteltasche ohne Überstand (App jetzt ebenso).

**Innen:** eine weitere Prüfung in `TableSvg.test.tsx` hält die Taschen
hinter der Mündungslinie fest.

## 0.25.0 – 04.12.2026

**Feinere Rasterweite im Baukasten.** Zur Auswahl steht jetzt auch
**Sechzehntel Diamanten** – 0,781 Zoll statt bisher mindestens 1,563. Das
Einrasten bleibt absolut gerechnet, die Stufe halbiert nur den Schritt.

Gemessen: In der feinsten Stufe zeichnet das Raster 8001 Punkte. Das
Diagramm wird trotzdem in jedem Bild neu gemalt, ohne aus dem Takt zu
fallen – Mittelwert 16,7 ms je Bild, Höchstwert 18,1 bei 60 Bildern je
Sekunde. Die Punkte entstehen nur neu, wenn sich die Weite ändert
(`GridLayer` ist gemerkt), das Ziehen eines Balls rührt sie nicht an.

Was die feinere Stufe **nicht** erreicht: die Lage „eine Kugelbreite vor
der Bande" (46,625 Zoll). Sie ist kein Vielfaches irgendeiner Rasterweite,
weil sie vom Rand aus gemessen wird und nicht vom Nullpunkt. Fest an der
Bande geht dagegen in jeder Stufe – dort greift nach dem Einrasten die
Klemmung auf 1,125 Zoll.

## 0.24.1 – 04.12.2026

**Die Bande lag auf dem Tuch.** Gezeichnet wurde sie bisher nach innen:
Das Tuch-Rechteck ist genau die Spielfläche (100 × 50 Zoll), und darüber
lag ein 1,35 Zoll breites Band. Ein Ball an der Bande – seine Mitte liegt
1,125 Zoll vor der Kante – verschwand dadurch zu 1,35 von 2,25 Zoll
darunter und sah aus, als läge er **in** der Bande. Betroffen waren sieben
Bälle in zwei Übungen: die sechs Bandenbälle und der Störball 3 der
Karambolage.

Die Spielfläche wird zwischen den Bandennasen gemessen (WPA: 254 × 127 cm
zwischen den Bandenspitzen). Die Nase ist damit die Kante der Fläche, und
das Gummi gehört dahinter in den Bandenspiegel – der ist im Diagramm 5 Zoll
breit, die 1,35 passen mit Reserve. Die Bande wird jetzt nach außen
gezeichnet, die Gehrung an den Taschen entsprechend andersherum: hinter der
Nase wird die Mündung breiter, so wie am Tisch.

**An den Bällen hat sich nichts geändert, und es war auch nichts zu
rechnen.** Nachgemessen über alle 40 Übungen: kein einziger Ball lag je
außerhalb der Spielfläche. `clampBall` und `resolveOverlaps` klemmen jede
Lage auf 1,125 bis 48,875 fest, beim Setzen wie beim Ziehen. Der Fehler war
allein das Bild.

**Diamanten.** Sie saßen 2,5 Zoll von der Bandennase; die Norm verlangt 70
bis 90 mm. Jetzt 3 Zoll (76 mm) – und damit sichtbar neben der nach außen
gerückten Bande statt auf ihr.

**Innen:** eine neue Prüfung (`TableSvg.test.tsx`) hält beides fest – kein
Punkt einer gezeichneten Bande liegt in der Spielfläche, und zu einem Ball
an jeder der vier Banden hält jede Bandenkante mindestens einen Radius
Abstand.

## 0.24.0 – 04.12.2026

**Neue Übung: „Sechs Bandenbälle, der Reihe nach" (Stufe C).** Alle sechs
Bälle liegen fest an einer Langbande, je drei oben und unten – oben auf
12,5 / 25 / 37,5, unten auf 62,5 / 75 / 87,5. Gespielt wird 1 bis 6 in
einem Lauf, Start mit Ball in Hand. Die Nummern springen nach jedem Ball
auf die andere Bande **und** in die andere Tischhälfte: der Weiße muss
jedes Mal quer über den Tisch und dort so ankommen, dass der nächste
Bandenball überhaupt zu spielen ist. Gewertet wird wie beim endlosen
Lauf die Länge der Serie, volle Punktzahl bei sechs Bällen. Als
Steigerung steht im Hinweis, alle sechs eine Kugelbreite von der Bande
wegzulegen.

**Ein Ball an der Bande braucht die Backe, nicht die Taschenmitte.** Auf
die Mitte der Eckmündung gerechnet ist ein Ball, der an der Langbande
festliegt, überhaupt nicht in die Ecke zu spielen: Die Mündungsmitte
liegt 0,47 Zoll unterhalb der Ballmitte, die Ziellinie fällt also leicht
vom Rand weg, und der Geisterball käme 0,03 bis 0,10 Zoll außerhalb der
Spielfläche zu liegen. Übungen können den Zielpunkt in der Mündung
deshalb jetzt selbst angeben (`cheat` in `build.ts`, im Baukasten seit
jeher als Regler „Tasche anschneiden"). Das ist keine Ausweichlösung,
sondern die Art, wie ein Bandenball gespielt wird: an der Bande entlang
in die nahe Backe. Die neue Übung zielt auf -0,8, alle übrigen bleiben
bei 0 – ihre Fingerabdrücke ändern sich nicht.

Die Sammlung steht damit auf **17** und bei **40 Übungen**.

## 0.23.2 – 04.12.2026

**Die Korrektur von 0.23.1 kam auf dem Gerät nicht an.** Die Übung lag
dort schon aus 0.23.0 in der Datenbank, und eingespielt wird die
Sammlung nur, wenn ihre Versionsnummer gestiegen ist – sie stand
unverändert auf 15. Auf dem Bildschirm stand deshalb weiter „Der
endlose Lauf" mit den sechs Bällen in zwei Reihen. Die Sammlung trägt
jetzt die 16, damit erreicht die richtige Fassung jedes Gerät.

Die Regel dazu steht seit jeher im Quelltext (`SEED_VERSION` in
`bootstrap.ts`): **jede Änderung an einer mitgelieferten Übung braucht
eine höhere Nummer**, sobald die alte Fassung einmal ausgeliefert war.
Bei 0.23.1 war das übersehen worden; ein Test wacht darüber nicht, weil
die Nummer nichts über den Inhalt weiß.

## 0.23.1 – 04.12.2026

**Der endlose Lauf war falsch aufgebaut.** Die sechs Bälle lagen in zwei
Reihen längs des Tisches, je eine vor einer Langbande. Richtig ist: **je
drei Bälle an den beiden Enden**, 12,5 Zoll vor der Kopf- und vor der
Fußbande, quer auf den Diamantlinien 12,5 / 25 / 37,5. Die Reihenfolge
wechselt nach jedem Ball das Ende, zwischen zwei Bällen liegen also immer
75 Zoll Tischlänge – der Weiße muss jedes Mal hinüber, und wer gerade
stehenbleibt, kommt nicht mehr weg.

Die beiden **mittleren** Plätze sind die schweren: Sie liegen von der
anderen Seite aus hinter den beiden äußeren. Deshalb tragen sie die 5 und
die 6 und kommen zuletzt.

**Name und Texte.** Die Übung heißt jetzt **„Endloser Lauf von Ende zu
Ende"** statt „Der endlose Lauf" – der alte Name sagte nicht, worum es
geht. Kurzbeschreibung und Hinweis sind kürzer: der Hinweis von sechs auf
vier Sätze.

**Befund 82: ein Ball galt als sein eigenes Hindernis.** Die
Machbarkeitsprüfung meldete „Ball 1 steht im Weg des Weißen" – über den
Objektball, auf den gespielt wird. Er steht genau einen Balldurchmesser
hinter dem Geisterball, also haargenau auf der Grenze, an der die Prüfung
abschneidet: gerechnet kam für denselben Abstand einmal
2,250000000000001 heraus (zum Geisterball, damit nicht übersprungen) und
einmal 2,249999999999999 (zur Strecke, damit im Weg). Welche Übung es traf,
entschied die sechzehnte Nachkommastelle. Endet das erste Stück des Weißen
am Geisterball, bleibt der Objektball jetzt außen vor. Beim Kick endet es an
der Bande – dort steht ein Objektball davor wirklich im Weg und wird
weiterhin gemeldet. Geprüft über einen Fächer von 61 Schnittwinkeln.

## 0.23.0 – 04.12.2026

**Eine neue Übung: „Der endlose Lauf".** Sechs Bälle liegen auf dem
Diamantraster, abwechselnd auf den beiden Reihen 12,5 Zoll vor den
Langbanden. Gespielt wird 1 bis 6 der Reihe nach – von Ball zu Ball sind es
12,5 Zoll der Länge nach und 25 quer, also jedes Mal einmal über den Tisch.
Wer die Reihe spielt, muss sechsmal die Seite wechseln und darf nie gerade
stehenbleiben. Nach der 6 werden die sechs Bälle neu aufgelegt und es geht
weiter: die Übung hört erst beim Fehler auf.

**Dafür zählt die App zum ersten Mal eine Serie statt einzelner Treffer.**
Alle bisherigen Wertungsarten fragen „ja oder nein" – diese fragt „wie
viele". Ein Versuch ist ein ganzer Lauf, und am Tisch wird Ball für Ball
mitgezählt: ein großer Knopf **Ball gefallen**, daneben **Einen zurück**
für den Verzähler, darunter **Lauf mit … eintragen**. Nach dem Eintragen
fängt der Zähler wieder bei null an.

Zwölf Bälle am Stück geben die volle Punktzahl – zwei fehlerfreie
Durchgänge. Daraus wird eine Leiter, die am Tisch nachvollziehbar ist: ein
Durchgang sind 50 Prozent, sieben bis acht Bälle 60 („Sicher"), zehn 80
(„Fortgeschritten"). Nach oben gedeckelt, denn die Übung ist endlos – ohne
Deckel höbe ein einziger langer Lauf eine ganze Einheit über 100 Prozent.

In der Auswertung stehen statt Trefferquote und Kratzern die beiden Zahlen,
die bei dieser Übung etwas sagen: **längster Lauf** und **Bälle gesamt**.
Auf der Seite der Übung steht der Rekord. Ein Kratzer beendet den Lauf, er
löscht ihn nicht – wer sieben Bälle legt und beim achten den Weißen
versenkt, hat sieben gespielt.

**Innen:** Neue Wertungsart `run` mit einer eigenen Zielmarke
(`scoring.runTarget`, Vorgabe 12) und einem neuen Feld im Versuch
(`Attempt.balls`). Beide Felder fehlen, wo sie nicht gebraucht werden –
sonst änderte sich der Fingerabdruck jeder mitgelieferten Übung. Im
Baukasten lässt sich die Zielmarke einstellen. Zehn neue Prüfungen, jede
gegengeprüft, dazu die Gegenprobe im Browser: zwei Läufe mit 3 und 2 Bällen
ergeben 25 Prozent, 5 von 20 Punkten, längster Lauf 3.

## 0.22.0 – 03.12.2026

**Eine Leiste mit allen Bällen im Baukasten.** Unter dem Tischbild stehen
jetzt der Weiße und die fünfzehn Nummern beieinander, in denselben Farben
wie im Diagramm. Bisher vergab der Baukasten die Nummer selbst — immer die
kleinste freie. Wer die 9 auf den Tisch legen wollte, musste acht Bälle
davor legen oder „Rack 9" nehmen und den Rest wieder wegräumen.

Ein Tippen in der Leiste bedeutet zweierlei, je nachdem, wo der Ball ist:

- **Er liegt noch nicht** → er ist der nächste, der gelegt wird. Das
  Werkzeug springt auf „Objektball", der nächste Tipp aufs Tuch setzt genau
  diesen Ball. Steht links „Störball" an, bleibt es dabei: die Leiste sagt
  die Nummer, die Werkzeuge links sagen die Art.
- **Er liegt schon** → er wird ausgewählt, mit demselben Ring wie beim
  Antippen im Diagramm. So lässt sich jeder Ball einzeln und in beliebiger
  Reihenfolge fassen — auch einer, der dicht an einem anderen liegt.

Was schon auf dem Tisch liegt, ruht in der Leiste auf einem stillen
Hintergrund. Doppelt vergeben werden kann eine Nummer damit nicht mehr;
bisher fing die Zählung nach dem fünfzehnten Ball wieder bei 1 an, und es
lagen zwei Einser auf dem Tisch.

**Innen:** Die Entscheidung steckt in einem Stück im Store (`ballWaehlen`),
nicht in der Leiste — so stehen beide Fälle an einer Stelle und lassen sich
prüfen. Zehn neue Prüfungen, dazu die Gegenprobe im Browser: Ball 9 gewählt
und gelegt, der nächste Tipp bringt wieder die 1, und ein Tippen auf die 9
wählt den liegenden Ball aus.

## 0.21.8 – 02.12.2026

**Auswertung, Erfolge und Einstellungen kommen jetzt nach.** Sie lagen im
Hauptbündel, obwohl der erste Weg nach dem Start zur Übersicht oder in die
Sammlung führt. Gemessen am Build: das Hauptbündel fällt von 549,82 auf
365,50 kB und damit unter die Warnschwelle von 500 kB, die bei jeder
Auslieferung gemeldet wurde. Beim Start geladen werden seither 514,88 statt
549,82 kB, gepackt 163,33 statt 174,96 kB. Offline bleibt alles verfügbar —
der Offline-Vorrat nimmt die nachkommenden Teile mit auf.

**Innen:** Die Kennzahlen je Übung stehen jetzt in einer Klammer
(`useShotStats`). Sie gaben bei jedem Zeichnen eine neue Tabelle zurück, und
weil genau die in der Abhängigkeitsliste der Sammlung steht, rechnete das
Filtern und Sortieren jedes Mal neu — die Klammer dort war ohne Wirkung. Bei
38 Übungen war davon nichts zu spüren; bei den geplanten 100 wäre es das.

Dazu 15 neue Prüfungen für die Fortschreibung der Fähigkeits-Ratings
(`domain/skills.ts`). Das Modul schreibt dauerhaft ins Spielerprofil und
hatte als einziges im Rechenteil keine eigene Prüfung. Festgehalten sind nun
die beiden ungleichen Schrittweiten (0,35 nach oben, 0,2 nach unten), dass
ein Ergebnis ab 90 Prozent ein Rating nie senkt, und die Schwierigkeit als
Faktor zwischen 0,55 und 1,0.

## 0.21.7 – 02.12.2026

**Innen:** Zwei verwundbare Werkzeuge der Entwicklung sind abgelöst.
`cross-spawn` 7.0.6 (als kritisch geführt: Befehlseinschub unter Windows beim
Starten von Batch-Dateien) kam über ESLint, `terser` 5.51.2 (mittel: die
`sourcesContent`-Angabe einer Eingabe-Sourcemap gibt Quelltext preis) über
Vite und den PWA-Baustein. Was ausgeliefert wird, enthielt beides nicht —
betroffen war der Entwicklungsrechner.

Behoben wie schon bei `glob`: nicht durch einen Rückschritt eines Pakets,
sondern durch zwei Festlegungen in `overrides` (`cross-spawn: ^7.1.2`,
`terser: ^5.51.4`). Beide liegen in der Spanne, die die Pakete selbst
verlangen. `npm audit` meldet jetzt 0, und der erzeugte `dist/sw.js` ist vor
und nach der Umstellung Zeichen für Zeichen derselbe.

## 0.21.6 – 02.12.2026

**Ein gelöschtes Profil zieht nicht mehr das aktive mit.** Nach dem Löschen
wurde immer auf das älteste Profil umgeschaltet, egal welches weg war. Wer
bei drei Profilen das dritte löschte, trainierte danach als erstes — ohne
dass es jemand gesagt hätte, und mit den Ergebnissen beim falschen Spieler.
Eingesprungen wird jetzt nur, wenn das aktive Profil selbst gelöscht wurde.

**Eine geteilte leere Übung kommt leer an.** Seit 0.21.0 fängt eine neue
Übung auf leerem Tisch an, und „Teilen" ist dabei nicht gesperrt. Der
Empfänger bekam dafür die Standardaufstellung: Weißer und Ball 1 in
Grundlage — zwei Bälle, die der Absender nie gesetzt hat. Jetzt kommt an,
was abgeschickt wurde. Fehlt die Ballliste in einem Link dagegen ganz, weil
er beschädigt ist, gilt weiter die Standardaufstellung.

**Eine gelöschte Übung verschwindet auch aus den Workouts.** Bisher blieb
ihr Eintrag für immer stehen: in der Übersicht stand „Unbekannte Übung",
seine Versuche zählten in der Summe mit, und „Starten" blieb frei und führte
in die Sackgasse „Dieses Workout enthält keine vorhandenen Übungen mehr".
Wegbekommen ließ sich der Eintrag nicht. Jetzt wird er beim Löschen der
Übung mitgestrichen — das Workout selbst bleibt.

**Innen:** Vier neue Prüfungen, jede gegengeprüft: ohne die Korrektur fallen
sie durch.

## 0.21.5 – 02.12.2026

**Eine eingespielte Sicherung verstellt nicht mehr das Tempo aller Übungen.**
Beim Prüfen einer Sicherungsdatei wurden zwei von drei Versionszählern
gelesen, der dritte nicht: die Sperre der Tempo-Umrechnung. Sie stand danach
auf 0, und die App rechnete beim nächsten Schritt jedes gespeicherte Tempo
ein zweites Mal um — nachgerechnet 31 der 38 mitgelieferten Übungen. Aus dem
Touch-Ball mit 0,5 Tischlängen wurde einer mit 1,0, aus 2,25 Längen 2,0, aus
3,25 Längen 2,5. Betroffen waren selbstgebaute Übungen genauso, denn es ist
dasselbe Feld. Der Zähler wird jetzt mitgelesen. Fehlt er in der Datei, weil
die Sicherung von vor 0.19.2 stammt, läuft die Umrechnung wie bisher — dort
gehört sie hin.

**Innen:** Die Einstellungen einer Sicherung werden nicht mehr über die
Standardwerte gespreizt, sondern Feld für Feld aufgeführt. Genau das Spreizen
hatte den fehlenden Zähler verdeckt: der Standardwert füllte die Lücke, und
die Typprüfung sah nichts. Jetzt fällt sie durch, wenn ein Feld fehlt. Zwei
neue Prüfungen halten alle drei Zähler fest.

## 0.21.4 – 02.12.2026

**„Zurücksetzen" räumt den Tisch jetzt leer.** Bisher legte es Weißen und
Objektball in Standardlage zurück auf den Tisch und rührte die Sperrzone gar
nicht an. Seit 0.21.0 fängt eine neue Übung leer an — „Ausgangszustand" hieß
damit an zwei Stellen zweierlei. Entfernt werden nun Bälle, Wege, Zielzone
und Sperrzone; die Zieltasche fällt auf die Ecke unten rechts zurück, denn
ohne Tasche hätte der Stoß kein Ziel.

Stehen bleibt, was nicht auf dem Tisch liegt: Name, Beschreibung, Stufe,
Stoßart, Tempo, Schwellen, Hinweis des Coachs und Schlagworte. Der
Rückfragetext sagt das jetzt auch so.

## 0.21.3 – 02.12.2026

**Die Entf-Taste nimmt jetzt auch Ziel- und Sperrzone weg.** Bisher kannte
sie nur Bälle und Wege; die Zonen gingen allein über die Knöpfe unter
„Bewertung". Jetzt gilt überall dasselbe: antippen, dann Entf — oder das
Werkzeug ✕ links, das sich dafür ebenfalls freigibt. Eine angetippte Zone
bekommt denselben Ring wie ein angetippter Ball, damit man sieht, was die
Taste treffen würde. Die Knöpfe unter „Bewertung" bleiben, wo sie sind.

Dazu zwei Kleinigkeiten unter der Haube: Das Antippen wählt eine Zone
jetzt auch dann, wenn sich der Tischpunkt nicht ausrechnen lässt — gewählt
ist gewählt, gezogen wird erst danach. Und `clientToTable` prüft, ob es
`getScreenCTM` überhaupt gibt, statt nur auf null zu prüfen; ohne das warf
das Antippen in der Testumgebung einen Fehler mitten im Zeigerereignis.

## 0.21.2 – 02.12.2026

**Der Rahmen um die Bälle ist weg.** Hinter jedem Ball lag eine Scheibe,
einen halben Zoll größer als er selbst, in Schwarz auf 28 % — gedacht als
Schatten. Weil sie eine harte Kante hat, sah sie nicht nach Schatten aus,
sondern nach einem Rahmen: auf blauem Tuch (78/147/212) ein dunkelblauer
Ring (56/106/153). Sie ist gestrichen.

Die vollen Bälle bekommen dafür dieselbe dünne helle Kontur, die der Weiße
und die Halben schon hatten. Ohne sie verschwände ein dunkelgrüner Ball
auf grünem Tuch. Der Geisterball gewinnt doppelt: Unter seinem
gestrichelten Ring lag bisher die dunkle Scheibe, jetzt sieht man das Tuch.

## 0.21.1 – 02.12.2026

**Der leere Tisch wird nicht mehr als Fehler gemeldet.** Seit 0.21.0 fängt
jede neue Übung leer an — und wurde prompt mit einer roten Zeile begrüßt:
„Ohne Objektball und ohne Zielzone gibt es nichts zu bewerten." Sachlich
stimmte das, aber ein leerer Tisch ist keine fehlerhafte Übung, sondern
eine noch nicht begonnene. Die Machbarkeitsprüfung schweigt jetzt,
solange weder Ball noch Zone noch Weg da ist; mit dem ersten davon gelten
alle Regeln wieder, die Meldung eingeschlossen.

Am Training ändert das nichts: Dort entscheidet weiterhin `isScorable`,
und das nimmt eine Übung ohne Objektball und ohne Zielzone nicht an.

## 0.21.0 – 02.12.2026

**Eine neue Übung fängt auf leerem Tisch an.** Bisher lagen Weißer und
Objektball schon in Standardlage da, dazu eine Zielzone an der Fußbande.
Wer etwas anderes bauen wollte, musste erst aufräumen. Jetzt ist das
Spielfeld leer: keine Bälle, keine Zielzone, kein Weg — nur die
Markierungen, die in den Einstellungen angehakt sind.

Die Einstellungen wirken weiter: Die Schwellen für die Einstufung kommen
beim Anlegen aus ihnen, der Radius der Zielzone greift in dem Augenblick,
in dem mit dem Werkzeug eine Zone gesetzt wird.

Unberührt bleibt „Zurücksetzen" im Baukasten: Es legt wie bisher Weißen
und Objektball in Standardlage zurück auf den Tisch.

## 0.20.8 – 02.12.2026

**Das Anstoßfeld war gut die Hälfte zu breit.** Gezeichnet wurde es von
Diamant zu Diamant, also 12,5 Zoll nach jeder Seite der Längsachse —
zusammen 25 Zoll. Das Regelwerk der World Nineball Tour nennt dafür keine
Zahl, es zeigt nur ein Bild („is marked as below"); im ganzen Text steht
kein Maß zur Break Box. Das Bild nachgemessen: Die beiden Kastenlinien
liegen 55,5 Pixel von der Mitte, die Diamanten der Kopfbande stehen
85,5 Pixel auseinander. Das sind 12,5 Zoll, also **8,11 Zoll je Seite**
und **16,2 Zoll** insgesamt.

Das Feld ist jetzt **16 Zoll breit** und liegt mittig auf der Längsachse,
von y = 17 bis y = 33 Zoll. Längs bleibt alles, wie es war: von der
Kopfbande bis zur Kopflinie, 25 Zoll — das stimmte mit dem Regelbild
überein. Die Breite steht als `TABLE.breakBoxWidth` an einer Stelle.

## 0.20.7 – 01.12.2026

**Der Hinweis am Werkzeug „Entfernen" sagt jetzt, wo die Zonen weggehen.**
Das ✕ links nimmt nur Bälle und Wege und bleibt grau, solange nichts davon
angetippt ist — Ziel- und Sperrzone kennt es nicht. Wer sie loswerden wollte,
fand den Weg dorthin nirgends beschrieben. Der Hinweis lautet nun:
„Markiertes entfernen (erst einen Ball oder Weg antippen). Ziel- und
Sperrzone löschst du über die eingeblendeten Angaben unter „Bewertung"."

## 0.20.6 – 01.12.2026

**Die Zieltasche steht jetzt auf der Registerkarte „Stoß".** Mit dem Ring aus
0.20.5 verschwand das letzte Zeichen, das die gewählte Tasche benannte, solange
der Objektball noch keinen Weg hat — bei einer frisch angelegten Übung zeigte
das Diagramm also kein Ziel. Unter „Stoßart" steht nun eine Zeile „Zieltasche"
mit dem Namen der Tasche („Ecke unten rechts") oder „Keine gewählt" samt dem
Hinweis, dass ein Tippen im Diagramm sie wählt. Gewählt wird sie unverändert
im Diagramm.

## 0.20.5 – 01.12.2026

**Der Ring um die Zieltasche ist weg.** Im Editor lag ein bernsteinfarbener
Kreis um die gewählte Tasche. Daneben endet der Weg des Objektballs mit
einer Pfeilspitze genau dort, und zwar in derselben Farbe — zwei Zeichen
für dieselbe Aussage, und Bernstein heißt im Diagramm sonst „Weg des
Objektballs".

Die Taschen bleiben Schaltflächen: Ein Tippen wählt die Zieltasche wie
bisher, nachgesehen im Editor. Welche es ist, steht als Satz unter
„Erweitert" — „Zieltasche: Ecke unten rechts", und ohne Wahl „Noch keine
Zieltasche gewählt. Tippe im Diagramm auf eine Tasche." Auf der
Registerkarte „Stoß" steht sie nicht; der Weg des Objektballs zeigt sie.

## 0.20.4 – 01.12.2026

**Die Ziellinie zeigt beim Bandenball dorthin, wo der Ball hinläuft.** Im
Editor klebte der Geisterball am Objektball und ließ sich nicht
verschieben. Der Grund: Diesen Punkt gab es nicht. Der gestrichelte Kreis
war eine Anzeige, die bei jedem Bild neu aus der **Zieltasche** gerechnet
wurde — `aimPoint()` gab immer den Punkt in der Tasche zurück, und die
Ebene, die ihn zeichnet, nimmt keine Eingaben an.

Beim Bandenball läuft der Objektball aber nicht zur Tasche, sondern zur
Bande. Bei „Bandenball über die Langbande" lag der Geisterball dadurch auf
(58,24 / 33,40) statt auf (58,84 / 30,07): **3,38 Zoll daneben**, anderthalb
Ballbreiten, die Richtung um **97,5 Grad** verdreht. Die gestrichelte Linie
zur Ecke zeigte einen Weg, den der Ball nie nimmt.

### Der Schnittwinkel kam aus derselben Quelle

Und er wurde beim Speichern festgeschrieben: `saveShot` ruft `touchShot`,
das den Winkel neu rechnet. Wer eine dieser Übungen im Editor öffnete und
sicherte — ohne etwas am Aufbau zu ändern —, bekam die falsche Zahl in die
Übung geschrieben:

| Übung | gebaut mit | Editor zeigte |
|---|---|---|
| Bandenball über die Langbande | 0° | **102,3°** |
| Bandenball über die Kurzbande | 0° | **159,6°** |
| Kick über eine Bande | 20° | **6,8°** |
| Kombination aus zwei Bällen | 0° | 0,7° |
| Karambolage / Safe | 40° / 55° | 40° / 55° |

### Zwei Punkte, beide aus dem Stoss selbst

Sie standen längst da — in den Wegen, die jede Übung mitbringt:

- **Wohin der Objektball zielt** (`objectAimPoint`): der erste Punkt seines
  eigenen Weges. Beim geraden Einlocher ist das die Tasche, beim Bandenball
  der Punkt an der Bande, bei einer Kombination der Kontaktpunkt am zweiten
  Ball. Nur ohne gezeichneten Weg bleibt die Tasche übrig. Läuft das erste
  Stück gebogen, zählt sein Kontrollpunkt, denn dorthin geht der Ball
  zuerst.
- **Von wo der Weiße kommt** (`cueApproachPoint`): die letzte Bande vor dem
  Treffer. Was im Weg des Weißen hinter dem Geisterball steht, ist sein
  Lauf *nach* dem Stoß — eine Bande dort zählt nicht mit, sonst stünde die
  Anspiellinie bei der Karambolage auf dem Kopf.

Über die ganze Sammlung gerechnet stimmt der Winkel damit bei **allen 38
Übungen** auf 0,05 Grad mit dem überein, mit dem sie gebaut wurden. Genau
das prüft jetzt ein Test in `drills.test.ts`; die Regel selbst steht in
`shot.test.ts`.

**Verschieben lässt sich der Punkt über den Weg.** Der Bandenpunkt ist ein
Punkt des Objektballweges: im Auswahlmodus den gelben Weg antippen, dann
erscheinen die Griffe. Die Ziellinie folgt ihm jetzt.

Die Übungen selbst sind unverändert — es waren die Anzeige und die
Rechnung. `SEED_VERSION` bleibt deshalb bei 14.

## 0.20.3 – 30.11.2026

**„Cluster öffnen" wertet beide Hälften seiner Aufgabe.** Die Beschreibung
verlangt seit der ersten Fassung beides — „Ball einlochen und dabei zwei
zusammenliegende Bälle trennen" —, Punkte gab es bis 0.20.2 nur für das
Einlochen. Damit war der Cluster der einzige Teil der Sammlung, der eine
Aufgabe stellte und nichts dafür gab. Das ist die Frage, die 0.20.2 noch
ausdrücklich offen gelassen hat.

Neue Wertungsart **`pocket+breakout`** („Einlochen und Cluster öffnen"): fünf
Punkte für den gefallenen Ball, fünf für den geteilten Cluster, unabhängig
voneinander. Am Tisch stehen dafür drei Knöpfe statt einem — „Gelocht,
Cluster offen" als Hauptaktion, dazu „Nur gelocht" und „Nur Cluster offen";
„Verfehlt" zählt beides als nicht erfüllt. Nach der Lage des Weißen fragt
die Übung weiter nicht, denn eine Zielzone hat sie seit 0.19.2 nicht mehr.

### Das Tempo geht zurück auf 2,25 Tischlängen

Eine Wertung ist nur so viel wert wie das, was sie verlangt. Gemessen mit
den Störbällen im Spiel, 2250 Versuche je Tempo über neun Zufallsstartwerte:

| Tempo | gelocht | Cluster offen | beides | Weißer fällt |
|---|---|---|---|---|
| 2,50 (bisher) | 27 % | **96 %** | 26 % | 0,5 % |
| **2,25** | 27 % | **71 %** | 21 % | 4 % |

Bei 2,5 Längen ist die zweite Hälfte geschenkt: Wer den Ball locht, öffnet
den Cluster so gut wie immer mit. Eine Wertung hätte dort in 96 von 100
Versuchen Punkte für etwas verteilt, das von allein geschieht. Bei 2,25
verlangt jede Hälfte etwas, und beides zusammen gelingt in einem von fünf
Versuchen.

Nach unten ist 2,25 die Kante, nicht eine Wahl unter mehreren: Fehlerfrei
gestoßen liegen die beiden Bälle danach 15,2 Zoll auseinander, bei 2,125
noch 2,3 — sie haben sich nicht bewegt. Eine Stufe tiefer wäre die Aufgabe
nicht schwer, sondern nicht zu erfüllen. Der Weiße fällt dafür in 4 %
statt 0,5 % der Versuche; das ist in der Güte abgezogen. Die Schwierigkeit
bleibt bei 8, die Stufe bei C — im Bericht fällt die Güte von 29 auf 23 %,
und das Band 6 bis 8 hält weiter.

**Alte Einheiten verlieren nichts.** Kein gespielter Versuch trägt die neue
Angabe, und „nicht erfasst" gilt deshalb als getrennt — sonst verlöre jede
Einheit, die vor heute gespielt wurde, nachträglich die halbe Punktzahl.

`SEED_VERSION` steigt auf **14**: 13 ist mit 0.20.2 noch nicht
veröffentlicht, aber die Übung ändert Wertungsart und Tempo, und ohne
Erhöhung bliebe ein Gerät bei der halben Aufgabe stehen.

### Die Nachrechnung kennt den Cluster jetzt auch

Bisher prüfte „Geht die Übung bei fehlerfreiem Stoß auf?" nur, ob der Ball
fällt. Bei dieser Übung heißt fehlerfrei jetzt: Ball gefallen **und**
Cluster offen (über 4,5 Zoll Abstand, aus 2,5 gestartet). Die Meldung „Alle
38 Uebungen gelingen" deckt damit wirklich beide Hälften. In die Güte geht
die Clusterquote mit ein, wo die App sie wertet, und der Bericht hat eine
Spalte „Cluster offen" mehr.

### Zwei Zahlen aus 0.20.1 waren falsch

`korrelation.py` hat die Zahl der Versuche geraten — 250 stand im Skript,
der Bericht läuft mit 100 je Übung. Der Abzug für gefallene Weiße war damit
um das Zweieinhalbfache zu klein. Jetzt schreibt `nachrechnen.py` die Zahl
in `bericht.json`, und das Skript hört auf, wenn sie fehlt. Richtig
gerechnet:

| | n | 0.20.1 stand | richtig | heute (0.20.3) |
|---|---|---|---|---|
| Zielen ist die Aufgabe | 32 | −0,74 | **−0,76** | **−0,80** |
| Punkt vorgegeben | 6 | +0,62 | **+0,53** | **+0,53** |

Die Aussage bleibt dieselbe. Im Code, im README und im Abschnitt 0.20.1
stehen jetzt die nachgerechneten Zahlen.

Dazu im Abschnitt 0.20.2 berichtigt: „Cluster öffnen" trägt die Fähigkeiten
`breakout` und `position`, nicht `position` und `stun`.

## 0.20.2 – 30.11.2026

**„Mitteltasche im Schnitt" trägt nur noch die Fähigkeit „Schnittball".**
Die Stellungsfähigkeit stand seit 0.19.2 ohne Grund dabei: Damals hat die
Übung ihre Zielzone verloren, weil die Ruhelage des Weißen um 16 Zoll
streute und keine Zone etwas verlangt hätte. Die Fähigkeit blieb stehen.

Das ist nicht nur ein Schild. Die Fähigkeiten einer Übung heben das Rating
(`skills.ts`) und steuern, was der Coach vorschlägt (`coach.ts`). Ohne Zone
fragt die Wertung aber nur, ob der Ball fällt — wer die Übung traf, bekam
eine Stellungsfähigkeit gutgeschrieben, die kein einziger Versuch geprüft
hat. Kommt die Zone zurück, kommt die Fähigkeit mit ihr.

`SEED_VERSION` steigt auf **13**: 12 ist mit 0.20.1 veröffentlicht worden,
und auf einem Gerät, das sie geladen hat, schriebe die Übung sonst weiter
gut, was sie nicht prüft.

### Der zweite Fall bleibt stehen

Dieselbe Lage hat **„Cluster öffnen"**: Fähigkeiten `breakout` und
`position`,
Zielzone seit 0.19.2 keine — dort streut die Ruhelage nach dem Aufbrechen um
23 bis 27 Zoll, bei jedem Effet und jedem Tempo. Die Übung ist nicht
angefasst, weil sie anders liegt als die Mitteltasche: Ihre Aufgabe *ist*
zur Hälfte eine Stellungsaufgabe — den Weißen so durch den Cluster schicken,
dass er aufgeht —, und genau das wertet die App heute gar nicht, weder über
eine Zone noch über die Trefferquote. Dort ist die Fähigkeit nicht zu viel,
sondern die Wertung zu wenig. Das ist dieselbe Frage, die beim Kick zur
Wertungsart „Nur Berührung" geführt hat, und sie steht weiter offen.

## 0.20.1 – 30.11.2026

Zwei Übungen wechseln die Stufe. Es sind die beiden, die die Prüfung in
0.20.0 als Letzte gemeldet hat und die sie selbst nicht mehr auflösen
konnte: Beide standen am Rand des Bandes 4 bis 6, und die Messung ordnete
sie außerhalb ein. Danach meldet die Prüfung **nichts mehr** — weder beim
fehlerfreien Stoß noch bei der Einstufung.

| | von | nach | Schwierigkeit | gemessene Güte |
|---|---|---|---|---|
| Mitteltasche im Schnitt | B | **A** | 4 → **3** | 90 % |
| Schnittball 45 Grad | B | **C** | 6 → **7** | 25 % |

Die Sammlung bleibt bei 38 Übungen, die Verteilung ist jetzt **A 21, B 5,
C 12**. Stufe B nutzt ihr Band weiter aus: 4, 5 und 6 kommen alle vor.

### Die beiden Fälle liegen nicht gleich

**„Mitteltasche im Schnitt" nach A.** Hier sagen Messung und Thema dasselbe.
Die Güte liegt bei 90 %, das Trefferfenster mit 1,15 Grad ist das breiteste
aller Schnittbälle — der Objektball hat nur 17 Zoll bis zur Tasche, und
nicht der Schnittwinkel macht die Genauigkeit, sondern die Länge. Damit
steht sie neben „Mitteltasche gerade" (1,28 Grad, Schwierigkeit 3). Und das
Thema spricht nicht dagegen: Stufe B ist die Kontrolle des Weißen, diese
Übung hat seit 0.19.2 keine Zielzone mehr und fragt genau das nicht. Was
bleibt, ist ein Anschnitt ohne Bande auf mittlerer Entfernung, mittig
getroffen — das Thema der Stufe A.

**„Schnittball 45 Grad" nach C.** Hier folgt die Stufe der Zahl und nicht
dem Thema, und das ist bewusst so entschieden. Die Messung ist eindeutig:
Das Trefferfenster von 0,23 Grad ist dasselbe wie beim „Rückzieher lang" und
beim „Cluster öffnen" — beide mit 8 bewertet —, und als die Prüfung sie
meldete, lagen ihre 18 % Güte unter dem Feld, das zwei Stufen schwerer
bewertet ist (24 %). Gegen den Wechsel
stand: Diese Übung **hat** eine Zielzone, fragt also genau das, worum es in
Stufe B geht, und ein 45-Grad-Schnitt ist für sich keine Spielsituation.
Dafür stand: Die Stufe C hält mit 60 und 75 Grad die beiden schwereren
Schnitte schon, und damit ist die Reihe 45 / 60 / 75 beisammen.

Der Grundsatz des Konzepts — *das Thema bestimmt die Stufe, die
Schwierigkeit ordnet innerhalb der Stufe* (3.1) — ist damit in einem Fall
nicht angewendet. Das steht so im Code und in 3.3, samt dem, was daraus
folgt: Der Plan führte „Schnitt 40°, 50°, 60°" bei Stufe B; die 60 Grad
stehen längst in C, und die 50 würden es nach derselben Messung auch.

### Was die Prüfung jetzt sagt

Der Bericht nach dem Wechsel (38 Übungen, je 100 Versuche):

> Alle 38 Uebungen gelingen.
>
> Keine Uebung faellt aus ihrem Feld.

Das ist der erste Lauf seit es diese Prüfung gibt, der beide Fragen ohne
Befund beantwortet.

### Die Sammlung erreicht die Geräte nur über eine neue Fassung

`SEED_VERSION` steigt von 11 auf **12**. 11 ist heute mit 0.20.0
veröffentlicht worden — der Pages-Lauf ging um 17:14 Uhr durch —, also schon
ausgeliefert. Ohne Erhöhung behielte ein Gerät, das sie geladen hat, die
alten Stufen und Zahlen.

Dazu ein Punkt, der vorher nie auffiel: `migrateLevels` setzt eine Stufe nur
dort ein, wo noch keine steht. Eine **geänderte** Stufe erreicht ein Gerät
darüber nicht — das ist die erste, die sich ändert, und sie reist deshalb
über `SEED_VERSION`. Wer eine eigene Fassung einer der beiden Übungen
übernommen hat, behält seine Stufe und seine Zahl; darauf weist der Hinweis
auf die überarbeitete Vorlage hin.

**Was die Stufe heute tut:** Sie ordnet die Sammlung — Filter, Sortierung und
das Schild an der Übung. Die Schranke „frei ist genau Stufe A" (Konzept E2)
gibt es im Code noch nicht; heute bekommt jedes Gerät alle 38 Übungen. Wenn
sie kommt, ist „Mitteltasche im Schnitt" ohne Anmeldung dabei und
„Schnittball 45 Grad" nicht mehr.

### Eine Zahl, die niemand nachrechnen konnte

Im Code und im README stand, dass die Schwierigkeit der gemessenen Güte
entgegenläuft (r = −0,57), bei den Übungen mit vorgegebenem Punkt aber mit
ihr (r = +0,58). Das Skript, das diese beiden Zahlen gerechnet hat, lag nie
im Projekt — nachrechnen ließ sich also keine von beiden.

Jetzt liegt es da: `scripts/pooltool/korrelation.py` rechnet sie aus
`bericht.json`, mit derselben Güte-Formel wie der Bericht und über Ränge
(Spearman). Gemessen:

| | n | r |
|---|---|---|
| Zielen ist die Aufgabe | 32 | **−0,76** |
| Punkt vorgegeben | 6 | **+0,53** |

Die Aussage bleibt dieselbe und wird deutlicher. Dieselbe Rechnung auf den
Bericht von 0.20.0 gibt −0,77 und +0,53 — der Wechsel der beiden Übungen
verschiebt also nur die zweite Stelle. Woher die −0,57 kamen, ist nicht
mehr zu sagen; es waren auch nicht „vier" Übungen mit vorgegebenem Punkt,
sondern sechs (zwei Bandenbälle, Kombination, Safe, Karambolage, Kick).

### Was offen bleibt

- **„Mitteltasche im Schnitt" trägt weiter die Fähigkeit `position`**, obwohl
  sie seit 0.19.2 keine Zielzone hat. Das war in Stufe B schon so und wirkt
  auf das Rating (`skills.ts`): Die Übung hebt eine Fähigkeit, die sie nicht
  prüft. Entweder die Fähigkeit fällt weg, oder die Übung bekommt die Zone,
  die seit 0.20.0 wieder stellbar wäre (Streuung 6,9 Zoll, Ruhelage
  64,8 / 42,1). Welche Zone das wäre, ist nicht gemessen.
- **Der Plan in Konzept 3.3 führt die Schnittbälle noch bei Stufe B.** Nach
  dieser Entscheidung gehören 50 und 60 Grad nach C und nur die 40 nach B.
  Nachgezogen ist der Satz, die Liste nicht — sie steht ohnehin unter E6 und
  wird nicht in einem Zug abgearbeitet.

## 0.20.0 – 30.11.2026

Sieben Übungen, bei denen die Messung einen Fehler im Aufbau zeigte und nicht
nur eine hohe Schwierigkeit — und eine Prüfung, die solche Fehler künftig von
selbst meldet. Drei der sieben hat sie gleich selbst gefunden, und zwei
Schwierigkeitszahlen hat sie auf die gemessene Stelle gerückt.

### Der Kick

Im Hinweis zu „Kick über eine Bande" steht seit der ersten Fassung: „Zählt
schon als Treffer, wenn der Objektball sauber getroffen wird." Gewertet wurde
trotzdem nur das Einlochen. Und das ist an dieser Übung nicht zu leisten:

| | |
|---|---|
| Fünf fehlerfreie Stöße — gleiche Richtung, gleiches Tempo, gleicher Treffpunkt | **0 von 5 gefallen**, 5 von 5 berührt |
| Von 161 Stoßrichtungen in 0,05-Grad-Schritten lochen ein | **genau zwei** |
| Breite des Trefferfensters | **0,05 Grad** |
| Abstand der gerechneten Richtung davon | **0,38 Grad** — sieben Fensterbreiten |

Zum Vergleich: Dieselben fünf fehlerfreien Stöße lochen beim 75-Grad-Schnitt,
bei der Karambolage, beim Cluster und beim langen Rückzieher 5 von 5 ein. Der
Kick war die einzige Übung, die auch bei perfektem Stoß nicht aufgeht.

Der Grund steckt im Aufbau: `spiegelRichtung` spiegelt die Stoßrichtung an der
Bande. Eine echte Bande spiegelt nicht. Gemessen kommt der Weiße unter 132,4
Grad an und geht unter 43,1 Grad ab, wo die Spiegelung 47,6 Grad verlangt — 4,5
Grad daneben. Der Objektball geht dadurch rund 16 Grad neben der Linie zur
Tasche ab. Die 7 % Trefferquote im Bericht waren Zufallstreffer der Streuung.

### Neu

- **Wertungsart „Nur Berührung".** Sie wertet, dass der Objektball getroffen
  wurde, nicht ob er fällt — die Fähigkeit, die ein Kick wirklich übt, und die
  Art, wie ein Kick im Spiel beurteilt wird. Im Baukasten steht sie als vierte
  Wahl neben „Nur Einlochen", „Nur Position des Weißen" und „Einlochen und
  Position". Am Tisch heißen die Knöpfe „Getroffen" und „Verfehlt"; nach der
  Lage des Weißen wird nicht gefragt, weil sie in keine Punkte eingeht.
- **Der Kick nutzt sie.** Seine gemessene Güte steigt damit von 7 % auf 88 %.

### Behoben

- **Die Wertung einer Übung gilt auch ohne Zielzone.** `build.ts` setzte
  `mode: zone === null ? 'pocket' : …` — die fehlende Zielzone gewann über die
  Angabe der Übung. Der Kick trug dadurch „Nur Einlochen", obwohl er eine
  Wertung verlangt, die gar keine Zone braucht. Jetzt gewinnt die Angabe, und
  die Zielzone entscheidet nur dort, wo keine gemacht wurde. An den übrigen 37
  Übungen ändert sich nichts.
- **„Gewertet wird …" kennt alle vier Arten.** Der Satz auf der Stoßseite kam
  aus einer Kette von Fragezeichen, deren letzter Zweig „Treffer und Lage des
  Weißen" sagte — die Berührung wäre dort stillschweigend falsch beschrieben
  worden. Jetzt steht eine Tabelle über alle Wertungsarten, die das Typprüfen
  vollständig hält.
- **Die Nachrechnung misst, was die App wertet.** `nachrechnen.py` prüfte bei
  jeder Übung außer der Safe die Tasche. Beim Kick maß sie damit ein 0,05 Grad
  breites Trefferfenster, also Glück statt Können.

### Der Weiße fällt zu oft

Vier Übungen schicken den Weißen in über 20 % der Versuche selbst ins Loch.
Nachgemessen wurde bei allen vier, in welche Tasche er fällt und nach wie
vielen Banden — bei zwei davon ist die Ursache ein Fehler im Aufbau, der sich
ohne jeden Verlust beheben lässt.

- **„Mitteltasche im Schnitt" spielt 2,25 statt 2,75 Tischlängen.** Die 2,75
  waren ein Rest aus der Zeit, als die Übung noch eine Zielzone hatte; die
  wurde in 0.19.2 entfernt, das Tempo blieb stehen. Der Weiße folgte dem Ball
  hinterher in die Ecke unten rechts — zu 81 % dorthin, in 28 von 58 Fällen
  ohne jede Bande.

  | | 2,75 Längen | 2,25 Längen |
  |---|---|---|
  | Trefferquote | 88 % | **88 %** |
  | Weißer gefallen | 66 von 250 | **1 von 250** |
  | Güte | 65 % | **88 %** |
  | Streuung der Ruhelage | 15,7" | **6,9"** |

  Die Trefferquote ändert sich nicht — nur der Kratzer verschwindet. Bei 1,75
  und 1,25 Längen gilt dasselbe mit noch weniger Streuung.

- **Die „Karambolage" spielt 2,25 Längen mit einem Hauch Rückzieher.** Der
  zweite Ball liegt 5,8 Zoll vor der Mitteltasche oben, an der Bande: Der
  gerechnete Punkt auf der Stun-Tangente liegt 0,5 Zoll außerhalb des Tisches
  und wird auf die Bande geschoben. Die Tangente zeigt damit an ihm vorbei ins
  Loch — der Weiße fiel in 59 von 250 Versuchen, zu 75 % in genau diese
  Tasche und in 55 von 73 Fällen ohne jede Bande.

  Dabei fiel auf, dass der Bericht diese Übung nie an ihrer eigenen Aufgabe
  geprüft hat: Er zählt den gefallenen Objektball, die Aufgabe ist aber „Der
  Weiße springt vom ersten Ball ab und trifft den zweiten." Eigens gezählt, je
  250 Versuche:

  | | mit Stun (2,5) | 2,25 mit −0,35 |
  |---|---|---|
  | Zweiter Ball getroffen | 44 % | **72 %** |
  | Weißer gefallen | 29 % | **8 %** |
  | Ganze Aufgabe gelungen | 8 % | **23 %** |

  Der Hinweis verlangte bisher Stun — und genau Stun schickt den Weißen ins
  Loch. Jetzt steht dort, dass ein Hauch Rückzieher ihn von der Tangente
  nimmt. Den zweiten Ball näher zu legen hilft nicht: Bei den Abständen 18 und
  16 wird er in 72 bzw. 82 % getroffen, aber der Weiße prallt von ihm in die
  Mitteltasche ab (82 bzw. 87 % Kratzer). Geprüft wurden die Abstände 12 bis 22
  und die Tempi 2,0 bis 2,5 mit Drall 0 bis −0,5.

- **„Schnittball 45 Grad" spielt 1,25 statt 2,25 Tischlängen, mit neuer
  Zielzone.** Der Weiße lief über die untere Bande in die Mitteltasche — zu
  97 % dorthin, nach genau einer Bande.

  | | 2,25 Längen | 1,25 Längen |
  |---|---|---|
  | Trefferquote | 21 % | **21 %** |
  | Weißer gefallen | 67 von 250 | **0 von 250** |
  | In der Zielzone | 49 % | **83 %** |
  | Güte | 8 % | **18 %** |
  | Streuung der Ruhelage | 4,7" | **3,5"** |

  Gemessen in Stufen von 1,0 bis 2,25 Längen, je 250 Versuche: Ab 1,125 Längen
  ist die Trefferquote konstant bei 26 %, der Kratzer wächst von 0 über 22 auf
  30 %. Jede Stufe mehr Tempo kauft also **keinen einzigen Treffer** und
  bezahlt nur den Weißen. Nach unten gibt es eine echte Kante bei 1,0 Längen:
  Dort fällt nur noch in 8 %, obwohl der Objektball ankommt — die Fehlversuche
  bleiben im Mittel 4,8 Zoll vor der Tasche liegen (bei 2,25 Längen sind es 45
  Zoll), er hängt in den Backen. 1,25 Längen liegen eine Stufe darüber.

  Die Zielzone wandert von (40 / 30) auf **(57 / 18) mit Radius 6** — dorthin,
  wo der Weiße bei diesem Tempo wirklich zur Ruhe kommt, 20 Zoll von der
  nächsten Tasche entfernt. Der Hinweis sagt jetzt, wofür das Tempo da ist:
  genug, damit der Ball ankommt, aber keins darüber.

  Der Radius ist gemessen gewählt, nicht geschätzt. Ein einzelner
  Zufallsstartwert trügt hier — zwei Läufe gaben bei Radius 8 einmal 91 und
  einmal 100 %. Über sechs Startwerte zu je 250 Versuchen (1500 Versuche, 384
  gelocht, kein einziger gefallener Weißer) läuft die Kurve so:

  | Radius | r3 | r4 | r5 | **r6** | r7 | r8 |
  |---|---|---|---|---|---|---|
  | In der Zielzone | 55 % | 69 % | 79 % | **86 %** | 92 % | 95 % |

  85 % ist der Median aller 23 Übungen mit Zielzone — Radius 6 trifft ihn.
  Mit Radius 8 hätte die Zone nichts mehr gefragt.

### Zwei Fragen, die auseinanderfallen

Bei der Safe ist die Tasche reine Konstruktion — der Ball soll nicht fallen,
deshalb steht dort seit 0.19.5 keine „Zieltasche" mehr. Beim Kick wird auf die
Tasche gespielt, die Punkte gibt es nur schon vorher. Die Zieltasche bleibt
also stehen, die Trefferquote wird zum Strich. Dafür gibt es jetzt zwei
getrennte Fragen im Code: `pocketCounts` („gibt das Einlochen Punkte?") und
`pocketIsAim` („ist die Tasche das Ziel?").

### Der Bericht prüft sich selbst

Die Nachrechnung meldet jetzt von selbst, was anzusehen ist — in einem
Abschnitt **„Anzusehen"** unter der Tabelle und in einer Zeile auf der
Konsole.

- **Geht die Übung bei fehlerfreiem Stoß auf?** Ein Versuch ohne jede
  Streuung. Was dort misslingt, ist nicht schwer, sondern falsch aufgebaut.
  Genau so ist der Kick aufgefallen — und genau so hätte er beim ersten Lauf
  auffallen müssen. Gegengeprüft: Mit der alten Wertung „Einlochen" meldet
  die Prüfung ihn wieder.
- **Schwierigkeit gegen Messung.** Jede Übung gegen das Feld, das zwei
  Stufen leichter oder schwerer bewertet ist. Kick, Bandenball, Karambolage,
  Kombination und Safe bleiben außen vor: Dort bekommt die Nachrechnung den
  Punkt vorgegeben, den ein Mensch erst finden muss. Gemessen über alle 38
  Übungen läuft die Schwierigkeit dort der Messung **entgegen** (r = +0,58),
  während sie ihr sonst folgt (r = −0,57).

Der erste Lauf meldet vier Übungen zur Ansicht — und **zwei, die bei
fehlerfreiem Stoß nicht aufgehen**:

- **„Mitteltasche aus der Entfernung"** (Stufe A, Schwierigkeit 4) steht auf
  0,5 Tischlängen. Dort fallen 30 %, und die Fehlversuche bleiben im Median
  4,4 Zoll vor der Tasche liegen — der Ball kommt an und hängt in den
  Backen. Bei 0,75 Längen fallen **95 %**. Über ±2 Grad Zielabweichung lochte
  bei 0,5 Längen keine einzige Richtung ein: Die 32 % im Bericht sind
  Zufallstreffer der Tempostreuung.
- **„Bandenball über die Langbande"** (Stufe B, Schwierigkeit 5) hat sein
  Trefferfenster bei −0,15 bis −0,05 Grad. Die gezeichnete Ziellinie liegt
  bei 0 Grad — also **außerhalb des eigenen Fensters**. Wer genau dorthin
  zielt, wohin die App zeigt, locht nie ein.

Beide sind behoben:

- **„Mitteltasche aus der Entfernung" spielt 0,75 statt 0,5 Tischlängen**,
  und die Zielzone wandert von (50 / 16,25) auf (50 / 11,75) mit. Sie ist
  damit die Übung, die sich am stärksten ändert:

  | | 0,5 Längen | 0,75 Längen |
  |---|---|---|
  | Trefferquote | 32 % | **99 %** |
  | Güte | 32 % | **99 %** |
  | Abstand Zone ↔ Ruhelage | 2,2" | **0,2"** |

  1,0 Längen lochen ebenso in 95 %, lassen den Weißen aber nur noch 4,9 Zoll
  vor der Tasche liegen statt 11,7; bei 1,25 fällt er in 41 % selbst.

- **„Bandenball über die Langbande": der Objektball liegt auf (60 / 32)
  statt (60 / 36).** Die Geometrie war nicht falsch — gespiegelt wird seit
  0.19.1 richtig an der Umkehrlinie. Eine echte Bande spiegelt aber nur bei
  einem bestimmten Einfallswinkel sauber. Gemessen bei 2,25 Tischlängen, je
  nach Abstand des Balles von der Bande:

  | Objektball | Abstand zur Bande | Einfall | Mitte des Trefferfensters |
  |---|---|---|---|
  | y = 26 | 24" | 61,3° | +0,140° |
  | y = 30 | 20" | 59,9° | +0,045° |
  | **y = 32** | **18"** | **59,1°** | **0,000°** |
  | y = 36 (bisher) | 14" | 57,4° | −0,105° |
  | y = 43 | 7" | 54,2° | −0,325° |

  Bei rund 59 Grad Einfall spiegelt diese Bande wirklich. Die Lage in der
  Breite ändert daran fast nichts (x von 48 bis 72 gemessen: −0,075 bis
  −0,115 Grad) — es ist der Winkel, nicht die Stelle. Auf (60 / 32) liegt
  die gezeichnete Ziellinie genau in der Mitte ihres eigenen Fensters.

  **Die Trefferquote ändert das nicht** (19 % vorher, 18 % nachher, das ist
  Rauschen). Das Fenster ist mit 0,17 Grad das zweitengste der Sammlung, und
  gegen 0,35 Grad Zielstreuung kommt auch eine mittige Lage nicht weiter.
  Behoben ist etwas anderes: Wer genau dorthin zielt, wohin die App zeigt,
  hatte vorher die schlechteste Aussicht und hat jetzt die beste. Der Hinweis
  sagt dazu jetzt auch die Richtung — weniger Kraft lässt den Ball länger
  herauskommen, nicht nur mehr Kraft kürzer.

Nach beiden Änderungen bestehen **alle 38 Übungen** den fehlerfreien Stoß.

### Die Einstufung

Die zweite Prüfung hatte fünf Übungen gemeldet. Nachgemessen wurde jede
einzeln, und jede hat einen anderen Grund: Bei zwei war die Zahl falsch, bei
zwei verbietet das Band der Stufe die richtige Zahl, und bei einer war nicht
die Zahl das Problem, sondern die Zielzone.

Danach meldet die Prüfung nur noch die zwei, bei denen sie selbst dazusagt,
dass eine andere Zahl sie nicht auflöst.

**Geändert:**

- **„Mitteltasche aus der Entfernung" steht auf 2 statt 4.** Mit dem
  berichtigten Tempo hat sie das zweitbreiteste Trefferfenster der ganzen
  Sammlung — 1,48 Grad, hinter „Gerader Ball nah" (1,68 Grad,
  Schwierigkeit 1) und vor „Mitteltasche gerade" (1,28 Grad,
  Schwierigkeit 3). Die Güte liegt mit 99 % gleichauf mit dem geraden Ball
  nah. Eine 4 stand über dem ganzen Feld, das zwei Stufen leichter bewertet
  ist (56 %).
- **„Ball an der Bande gerade" steht auf 3 statt 4.** Güte 67 %, Fenster
  1,03 Grad — beides im oberen Drittel der Stufe A. Keine 2, weil die Bande
  eine eigene Fähigkeit ist: Der Ball wirkt voller, als er ist, und das
  misst die Nachrechnung nicht mit.

Bei dieser Übung ist dabei eine alte offene Frage beantwortet. Die Mitte
ihres Trefferfensters liegt bei **+0,38 Grad**, also nicht auf der
gezeichneten Linie — das sah nach demselben Fehler aus wie beim Bandenball.
Es ist das Gegenteil. Gemessen mit dem Objektball in verschiedenen Abständen
zur Bande:

| Lücke zur Bande | Fenster | Mitte | von … bis |
|---|---|---|---|
| **1,38" (wie gebaut)** | **1,03°** | **+0,38°** | −0,13 … +0,88 |
| 2,38" | 0,93° | +0,30° | −0,15 … +0,75 |
| 3,88" | 0,62° | +0,15° | −0,15 … +0,45 |
| 4,88" | 0,48° | +0,05° | −0,18 … +0,28 |
| 8,88" | 0,38° | +0,00° | −0,18 … +0,18 |

Nach unten endet das Fenster immer bei rund −0,15 Grad, ganz gleich wo der
Ball liegt. Was die Bande hinzugibt, liegt **allein auf der vollen Seite**:
Wer zu voll trifft, dem führt sie den Ball trotzdem in die Tasche. Je näher
der Ball an ihr liegt, desto mehr — von 0,38 auf 1,03 Grad, also fast das
Dreifache. Genau das meint der Hinweis mit „Hier hilft die Bande", und jetzt
steht die Zahl dazu.

**Nicht geändert, weil das Band es nicht trägt:**

- **„Mitteltasche im Schnitt" bleibt 4**, obwohl die Messung für 3 spricht:
  88 % Güte und mit 1,15 Grad das breiteste Fenster aller Schnittbälle,
  gleichauf mit „Mitteltasche gerade" (1,28 Grad, Schwierigkeit 3).
- **„Schnittball 45 Grad" bleibt 6**, obwohl die Messung für 7 spricht: Sein
  Fenster von 0,23 Grad ist dasselbe wie beim „Rückzieher lang" und beim
  „Cluster öffnen" — beide mit 8 bewertet —, und 18 % Güte liegen unter dem
  Feld, das zwei Stufen schwerer bewertet ist (24 %).

Stufe B trägt 4 bis 6 (Konzept 3.1), und beide stehen schon am Rand ihres
Bandes: die eine unten, die andere oben. Tiefer oder höher ginge nur mit
einem Wechsel der Stufe, und das ist eine Frage an den Aufbau der Sammlung,
nicht an diese Zahl. **Der Bericht sagt das jetzt selbst dazu** — eine
Meldung mit dem Zusatz „steht schon am Rand ihres Bandes" ist keine
Einstufungsfrage mehr.

**Die Zahl bleibt, die Übung ist geändert:**

**„Schnittball 15 Grad" behält seine 3, spielt aber 2,0 statt 4,25 Längen,
und die Zielzone wandert von (60 / 12) r8 auf (82 / 34) r5,5.** Die Prüfung
hatte sie als zu leicht bewertet gemeldet (16 % Güte gegen 20 % im Feld zwei
Stufen höher). Die Ursache lag nicht in der Einstufung, sondern in der Zone.

Die ganze Tempoleiter, je 250 Versuche:

| Tempo | Treffer | In der Zone | Güte | Weißer fällt |
|---|---|---|---|---|
| 1,0 | **43 %** | 0 % | 0 % | 0 |
| 1,5 | 29 % | 0 % | 0 % | 0 |
| 2,0 | 33 % | 0 % | 0 % | 0 |
| 2,5 | 37 % | 0 % | 0 % | 7 |
| 3,0 | 31 % | 0 % | 0 % | 87 |
| 3,5 | 32 % | 0 % | 0 % | **125** |
| 4,0 | 32 % | 27 % | 7 % | 29 |
| **4,25 (bisher)** | 37 % | 47 % | **16 %** | 14 |
| 4,5 | 33 % | 35 % | 11 % | 13 |

**Die Trefferquote hängt nicht am Tempo** — sie liegt über die ganze Leiter
zwischen 29 und 43 %. Die alte Zone dagegen wurde unter 3,75 Längen von
keinem einzigen Versuch erreicht; sie allein erzwang das höchste Tempo der
ganzen Stufe A, und dazwischen liegt ein Tal, in dem die Hälfte der Weißen
selbst fällt (125 von 250 bei 3,5 Längen).

**Der Aufbau war nie das Problem.** Das Trefferfenster ist bei jeder Stufe
von 1,0 bis 2,5 Längen 0,33 Grad breit, voll und genau mittig — daraus
folgen die Trefferquoten, und die Familie steht damit in einer Reihe:

| Übung | Fenster | Trefferquote |
|---|---|---|
| Schnittball 10 Grad | 0,43° | 46 % |
| Schnittball 20 Grad | 0,38° | 41 % |
| Schnittball 15 Grad | 0,33° | 34 % |

Nicht der Winkel macht die Reihenfolge, sondern die Länge: Der 15-Grad-Ball
hat den weitesten Anlauf und den längsten Weg zur Tasche. Erst ab 3,5 Längen
löst sich sein Fenster auf — bei 4,25 ist es über eine Spanne von 3,75 Grad
**zu 85 % durchlöchert**. Was dort einlochte, traf nicht, weil gezielt
wurde, sondern weil der Ball irgendwo absprang.

**Warum 2,0 Längen und nicht sanfter.** Die Güte liegt auf jeder Stufe von
1,0 bis 2,5 bei 30 bis 33 % — sie entscheidet nichts. Entschieden hat, ob
die Zone die Tempostufen überhaupt auseinanderhält. Je Stufe die Zone auf
die gemessene Ruhelage gelegt, den Radius genommen, der 85 % trägt, und dann
dieselbe Zone gegen *alle* Stufen gehalten (je 750 Versuche):

| Zone | gebaut für | trifft dort | nächstbeste Stufe |
|---|---|---|---|
| (90 / 31) r3,5 | 1,0 | 86 % | **1,75: 89 %** |
| (89 / 30) r3,5 | 1,75 | 90 % | **1,0: 85 %** |
| (94 / 30) r3 | 1,5 | 94 % | 1,25: 32 % |
| **(82 / 34) r5,5** | **2,0** | **86 %** | **13 %** |

Bei 1,0 und 1,75 Längen liegt der Weiße an derselben Stelle — er läuft
dazwischen an die kurze Bande und kommt zurück. Eine Zone dort verlangt
nichts, weil zwei verschiedene Tempi sie treffen. Bei 2,0 ist sie eindeutig.

Gegengerechnet mit anderen Startwerten als bei der Suche (je 750 Versuche):

| | 4,25 Längen, (60 / 12) r8 | 2,0 Längen, (82 / 34) r5,5 |
|---|---|---|
| Trefferquote | 38 % | 37 % |
| In der Zone | 51 % | **86 %** |
| Weißer fällt | **49** | **0** |
| Falsche Tasche | 23 | 3 |
| Güte | 18 % | **32 %** |

Der fehlerfreie Stoß endet auf (82,3 / 33,6) — mitten in der neuen Zone. Der
Hinweis sagt jetzt auch, was das Tempo tut: Der Weiße läuft an die kurze
Bande und von dort zurück, ein Viertel mehr und er landet an der oberen
Bande.

### Was offen bleibt

- **Ob zwei Übungen in Stufe B richtig stehen**, ist offen: „Mitteltasche im
  Schnitt" misst sich wie eine 3, „Schnittball 45 Grad" wie eine 7, und
  beide stehen am Rand des Bandes 4 bis 6. Das zu lösen hieße, sie in eine
  andere Stufe zu stellen — eine Frage an den Aufbau der Sammlung.
- **Das Trefferfenster des Bandenballs bleibt 0,17 Grad breit.** Gegen
  0,35 Grad Zielstreuung sind das rund 19 % Trefferquote, und daran ändert
  die Lage nichts. Ob eine Übung, deren Fähigkeit das Finden des
  Bandenpunktes ist, am Einlochen gemessen werden soll, ist dieselbe Frage,
  die beim Kick zur Wertungsart „Nur Berührung" geführt hat.

- **„Position in die Kitchen" behält ihre 21 % Kratzer.** Sie sind der Preis
  der Aufgabe: Die Tangente des 20-Grad-Anschnitts zeigt fast genau auf die
  Mitteltasche oben (83 % der Kratzer gehen dorthin, 42 von 53 ohne Bande),
  und über 30 Zoll Anlauf ist der Rückzieher so weit aufgebraucht, dass der
  Stoß wie Stun läuft. Jede gemessene Alternative verliert an der Zielzone
  mehr, als sie am Kratzer gewinnt: 3,5 Längen mittig kommen auf 2 % Kratzer,
  aber 28 % Zonenquote statt 81 %, und die Güte fällt von 23 auf 11 %.
- **Die 21 % Trefferquote beim Schnittball 45 Grad sind kein Fehler.** Der
  Aufbau ist sauber: Fehlerfrei gestoßen fällt der Ball 5 von 5, und das
  Trefferfenster liegt mittig bei +0,00 Grad. Es ist nur 0,23 Grad breit,
  gegen 0,35 Grad Streuung in der Stoßrichtung — daraus folgen die 21 %.
  Nicht der Schnittwinkel macht das, sondern die Länge: Gemessen über die
  Sammlung hat „Mitteltasche im Schnitt" mit 35 Grad das breiteste Fenster
  aller Schnittbälle (1,15 Grad), weil ihr Objektball nur 17 Zoll zu laufen
  hat statt 34.
- **Gewertet wird bei der Karambolage der gefallene Objektball**, und der
  fällt bei jeder gemessenen Variante nur in 22 bis 29 %. Die Aufgabe der
  Übung ist aber der Karambol — dieselbe Frage, die beim Kick zur Wertungsart
  „Nur Berührung" geführt hat.
- **Eine Zielzone für „Mitteltasche im Schnitt" ist wieder denkbar.** Der Satz
  „Diese Übung ist nicht zu stellen" stand auf 16 Zoll Streuung; bei 2,25
  Längen sind es 6,9 Zoll, Ruhelage (64,8 / 42,1). Welche Zone das wäre, ist
  nicht gemessen.
- **Die Schwierigkeit 8 bleibt stehen**, obwohl die gewertete Berührung mit
  91 % die höchste Quote der Stufe C ist. Die Nachrechnung bekommt den
  Bandenpunkt vorgegeben und streut nur um ihn herum — sie misst das
  Ausführen, nicht das Finden. Genau das Finden ist hier aber die Fähigkeit.
  Die 91 % sagen deshalb nichts darüber, wie schwer die Übung für einen
  Menschen ist; klären würde das nur ein Vergleich mit echten Ergebnissen.
- **Der gezeichnete Weg des Objektballs** führt weiter bis in die Ecke oben
  rechts. Anders als bei der Safe widerspricht das keinem Hinweis — dorthin
  wird gespielt. Die gerechnete Richtung liegt aber 0,38 Grad neben der, die
  wirklich einlocht. Das zu berichtigen hieße, den Bandenrückprall über alle
  Tempostufen zu messen, denn er hängt an Tempo und Drall.
- **Der Erfolg „Schweres Kaliber"** verlangt 80 % auf einer Übung der
  Schwierigkeit 8 oder höher. Mit dem Kick ist das erstmals erreichbar; die
  übrigen vier Übungen ab 8 liegen gemessen bei 12 %, 22 %, 24 % und 27 %.

### Hinweis für eigene Fassungen

Der Fingerabdruck des Kicks ändert sich — Wertung und Hinweis gehören zu den
überwachten Bereichen. Wer ihn abgewandelt gespeichert hat, sieht beim nächsten
Start „Vorlage überarbeitet". An den Ballpositionen ändert sich nichts.

## 0.19.5 – 27.11.2026

Das Bild einer Übung soll sagen, was die Übung verlangt. Beim „Safe hinter
den Ball" sagte es das Gegenteil: ein bernsteinfarbener Pfeil führte den
Objektball bis in die Ecke unten rechts, und darunter stand „Zieltasche:
Ecke unten rechts" — direkt über dem Hinweis „Der Objektball soll leben
bleiben, nicht fallen."

Nachgemessen, 250 Versuche mit dem ausgelieferten Aufbau:

| | |
|---|---|
| Objektball fällt | **0 von 250** |
| Weg, den er zurücklegt | **4,0 Zoll** |
| Mittlere Ruhelage | (63,5 / 23,0), Streuung 1,8 Zoll |
| Gezeichneter Weg bis dahin | **rund 44 Zoll**, bis in die Tasche |

### Behoben

- **Der Weg des Objektballs endet dort, wo der Ball liegen bleibt.** Der
  Bauplan einer Übung kennt dafür jetzt `objectRoll`: die Strecke in Zoll,
  die der Ball rollt. Angegeben wird die Strecke und nicht der Punkt, weil
  die Richtung aus dem Geisterball folgt — der Mittelwert einer Messwolke
  liegt leicht daneben, beim Safe 0,12 Zoll, und das sind bei 4 Zoll Weg
  schon 1,7 Grad im angesagten Schnittwinkel. Die übrigen 37 Übungen
  bleiben unverändert.
- **„Zieltasche" steht nicht mehr da, wo das Einlochen nicht zählt.** Der
  Schnittwinkel von 55° bleibt stehen, und die gestrichelte Ziellinie zeigt
  weiter die Anspielrichtung. Aus der Tasche werden Geisterball, Ziellinie
  und Schnittwinkel gerechnet — sie ist bei einer Safe die
  Konstruktionslinie, kein Ziel, und wird deshalb nicht mehr als eines
  bezeichnet.

### Neu

- Vier Prüfungen: dass keine Übung, bei der das Einlochen nicht zählt,
  ihren Objektball in eine Tasche schickt; dass der Safe genau die
  gemessenen 4,0 Zoll zeichnet; und dass die Stoßseite die Zieltasche bei
  einer gewöhnlichen Übung nennt und bei einer Safe verschweigt.

### Hinweis für eigene Fassungen

Der Fingerabdruck des Safes ändert sich — der Weg gehört zum Bereich
„layout". Wer ihn abgewandelt gespeichert hat, sieht beim nächsten Start
„Vorlage überarbeitet". An den Ballpositionen ändert sich nichts, nur an
der gezeichneten Linie.

## 0.19.4 – 27.11.2026

„Safe hinter den Ball" sagt in seinem Hinweis: „Der Objektball soll leben
bleiben, nicht fallen." Bewertet wurde bisher das Gegenteil. Nachgerechnet
mit dem echten Aufbau, der Weiße genau im Mittelpunkt der Zielzone
(71,1/39,9, Radius 6):

| Fall | bis 0.19.3 | ab 0.19.4 |
|---|---|---|
| **Objektball liegt** — der gelungene Safe | 0 Punkte | **10 Punkte** |
| **Objektball gefallen** — die Aufgabe verfehlt | 10 Punkte | **0 Punkte** |
| Kratzer | 0 Punkte | 0 Punkte |

Am Tisch gab es für den gelungenen Safe gar keinen Knopf: nur „Eingelocht",
„Verfehlt" und „Kratzer". Wer die Übung richtig spielte, musste also
„Eingelocht" drücken, um überhaupt gewertet zu werden.

Der Widerspruch steckte seit dem ersten Commit (06.09.2026) in der Übung und
wurde in 0.6.0 durch einen Test festgeschrieben, der den Treffer-Zwang für
Übungen mit Objektball ausdrücklich erhalten sollte.

### Behoben

- **Der Modus „Nur Position des Weißen" hält jetzt, was sein Name sagt.**
  Mit Objektball ist er die Safe: gewertet wird allein die Lage des Weißen,
  ein gefallener Objektball ist der Fehlversuch. Betroffen ist eine der 38
  mitgelieferten Übungen — und jede selbst gebaute, die diesen Modus wählt.
- **Die Trefferquote steht bei einer Safe nicht mehr da wie ein schlechtes
  Ergebnis.** Auf der Detailseite, in der Zusammenfassung einer Einheit und
  in der Statistik über alle Übungen steht dort ein Strich mit dem Grund
  „Einlochen zählt nicht", so wie bisher schon bei Übungen ohne Objektball
  („nichts einzulochen"). Eine Safe zieht die Trefferquote über alle
  Übungen damit nicht mehr nach unten.

### Geändert

- **Die Knöpfe am Tisch heißen bei einer Safe anders:** „Ball liegt" (der
  gelungene Versuch, in Bernstein), „Ball gefallen", „Nicht getroffen" und
  „Kratzer". Die beiden mittleren brauchen keine erfasste Lage — sie geben
  ohnehin null Punkte. Bei allen anderen Übungen bleibt es bei „Eingelocht"
  und „Verfehlt".

### Neu

- **Ein Versuch kann festhalten, ob der Objektball überhaupt berührt
  wurde** (`touched`). Ohne das brächte ein völlig verfehlter Ball volle
  Punkte, sobald der Weiße zufällig günstig liegen bleibt. Erfasst wird es
  nur, wo es über die Punkte entscheidet — bei einer Safe. Bei den anderen
  Übungen sagt der gefallene oder verfehlte Ball schon alles, was die
  Wertung braucht, und ein vierter Knopf wäre nur ein Knopf mehr.
- Sechs neue Prüfungen: die drei Ausgänge einer Safe, die alten Versuche
  ohne das Feld, die echte Übung aus der Sammlung, und dass es bei genau
  einer Übung bleibt, bei der das Einlochen nicht zählt.

### Hinweis für bereits gespielte Einheiten

Alles bleibt, wie es ist. Die Punkte eines Versuchs stehen in der Einheit
und werden nie neu gerechnet; ein Versuch ohne das neue Feld gilt als
„Objektball berührt" und behält damit seine Punktzahl. Auch eine eingelesene
Sicherung aus einer älteren Fassung verliert nichts.

### Offen

„Schweres Kaliber" verlangt 80 Prozent auf einer Übung der Schwierigkeit 8
oder höher und bleibt unentschieden. Mit der richtigen Wertung erreicht der
gerechnete Spieler beim Safe mindestens 79 Punkte — die Zonenquote, und
Ruhelagen knapp daneben zählen noch mit. Genau das war die Lücke, die
0.19.3 geschlossen hat: der Safe trägt jetzt die 6 und zählt nicht mehr
mit. Von den fünf Übungen, die es noch tun, schließt die beste
(Karambolage) mit 28 Punkten ab. Entweder die Punktschwelle sinkt, oder der
Erfolg hängt künftig an der Stufe statt an der Zahl.

## 0.19.3 – 27.11.2026

Die Schwierigkeit ist keine Verzierung: sie multipliziert das Spieler-Rating
(`skills.ts`, Faktor 0,5 + 0,05 × Schwierigkeit) und sagt dem Coach, für
welches Niveau eine Übung gedacht ist (`coach.ts`, Schwierigkeit × 10). Gegen
die gemessene Güte aus 0.19.2 gehalten, trug die Zahl in Stufe B gar keine
Information und in Stufe C fast keine. Geändert wurden nur die Ausreißer.

### Geändert

- **Stufe B aufgefächert.** Alle sieben Übungen trugen die 6, obwohl ihre
  gemessene Güte von 65 % bis 8 % reicht — Faktor acht. Jetzt nach Güte
  geordnet im vorgesehenen Band 4 bis 6: Mitteltasche im Schnitt (65 %) und
  Ball an der Bande (47 %) auf **4**, Position in die Kitchen (24 %),
  Stop-Shot lang (21 %) und Bandenball Langbande (19 %) auf **5**,
  Schnittball 45 Grad und Kombination (je 8 %) bleiben auf **6**.
- **Safe hinter den Ball von 8 auf 6.** Mit 79 % Güte geht er von allen
  C-Übungen am leichtesten auf — dreimal so leicht wie die nächste (Cluster
  öffnen, 27 %). Mit der 8 hob gerade die leichteste Übung der Sammlung das
  Rating am stärksten. Dass ein Safe Urteil verlangt, trägt die Stufe C,
  nicht die Schwierigkeit (Konzept 3.1: das Thema bestimmt die Stufe, die
  Schwierigkeit ordnet innerhalb der Stufe).

### Neu

- Eine Prüfung hält die Stufen B und C in ihren Bändern (4–6 und 6–8) und
  verlangt, dass B sein Band ausnutzt. Die eine gewollte Ausnahme ist
  festgeschrieben: der sehr dünne Schnitt mit 75 Grad behält seine 9.

### Gemessen

| Stufe | Rangkorrelation Schwierigkeit/Güte | |
|---|---|---|
| A | −0,54 | unverändert gelassen |
| B | nicht berechenbar (alle sieben auf 6) | → jetzt geordnet |
| C | −0,07 | nur der Safe geändert |

### Offen, bewusst nicht angefasst

- **Die Reihenfolge innerhalb der Stufe C.** Von Cluster öffnen (27 %) bis
  Kick (7 %) tragen zehn Übungen die 7, 8 oder 9, ohne Bezug zur Messung.
  Zwei dieser Zahlen stehen aber selbst in Frage: beim Cluster sieht die
  Nachrechnung nur das Einlochen, nicht ob der Cluster aufgeht, und der Kick
  mit 7 % Treffern ist eher falsch aufgebaut als schwer.
- **Schnittball 15 Grad** ist mit 16 % Güte die schwerste Übung der Stufe A,
  behält aber seine 3. Das Problem ist dort nicht die Schwierigkeit, sondern
  das Tempo: ein 15-Grad-Anschnitt braucht 4,25 Tischlängen — Anstoßtempo —
  weil die Zielzone auf (60/12) liegt. Das ist eine Frage an den Aufbau.
- **„Schweres Kaliber"** verlangt 80 Prozent auf einer Übung der
  Schwierigkeit 8 oder höher. Nach dem Umzug des Safes sind das fünf
  Übungen, deren beste der gerechnete Spieler mit 28 Punkten abschließt.
  Der Erfolg war auch vorher nur über den Safe erreichbar — und dort nur,
  weil die Wertung eines Safes Punkte an das Einlochen bindet, was die
  Übung ausdrücklich nicht will (`scoring.ts`, Fall `position`). Beides
  gehört zusammen entschieden.
- **Der Weiße fällt zu oft** bei Schnittball 45 Grad (27 %), Mitteltasche im
  Schnitt (26 %), Karambolage (24 %) und Position in die Kitchen (21 %).
  Aufbaufehler, keine Schwierigkeit.

### Hinweis für eigene Fassungen

Sechs Vorlagen ändern ihren Fingerabdruck. Wer eine davon abgewandelt
gespeichert hat, sieht beim nächsten Start „Vorlage überarbeitet". Am Aufbau
ändert sich nichts — nur die Schwierigkeit. Bereits erspielte Ratings bleiben,
wie sie sind: sie werden am Ende einer Einheit geschrieben und nie neu
gerechnet. Die neue Schwierigkeit wirkt also erst auf die nächste Einheit.

## 0.19.2 – 27.11.2026

Die Nachrechnung von 0.19.0 hat zwölf Zielzonen als unerreichbar gemeldet.
Nachgemessen wurde dann **warum** — und die Antwort war meist nicht „die Zone
liegt falsch", sondern „die Übung beschreibt den Stoß nicht, der dorthin
führt". Acht Zonen sitzen jetzt anders, sieben Übungen haben den Drall
bekommen, den ihr eigener Hinweis schon verlangte, und das Tempo bedeutet
endlich etwas. In 250 gerechneten Versuchen je Übung wird jetzt **jede**
Zielzone erreicht; vorher waren 20 von 25 unerreichbar. Die Fälle einzeln in
[Zielzonen-Entscheidungen.md](docs/Zielzonen-Entscheidungen.md).

### Geändert
- **Das Tempo steht in Tischlängen.** Bisher war es eine Zahl von 1 bis 10
  ohne Einheit — belegt bedeutungslos: „Stop-Shot kurz" und „Nachlauf 20 cm"
  standen beide auf 4 und verlangten gemessen 3,2 gegen 0,4 m/s. Jetzt ist
  Tempo die Strecke, die der Weiße von der Kopflinie aus **allein** über den
  Tisch rollen würde: 1 ist eine Tischlänge (sanft), 2 zwei
  (Stellungsspiel), 3 drei (langer Rückzieher), 4 und mehr ist Break-Tempo,
  0,5 der Touch-Ball. Das ist die Skala, die am Tisch ohnehin gezählt wird.
  Der Schieber im Baukasten läuft von 0,5 bis 5 in Viertel-Längen; die
  Übungsseite schreibt „2,25 Tischlängen · mittel".
- **Alle 38 Tempo-Angaben neu gemessen.** Jede Übung wurde die Leiter von
  0,5 bis 4,5 Tischlängen in Vierteln hinaufgespielt, 150 Versuche je
  Stufe. Genommen wurde die **sanfteste** Stufe, die an die beste Güte
  heranreicht — Güte ist der Anteil der Versuche, in denen der Ball fällt
  **und** der Weiße in seiner Zielzone zur Ruhe kommt. Neun knappe Fälle
  wurden mit 250 Versuchen und drei Saaten nachgeprüft; acht bestätigten
  die Wahl, bei **Position in die Kitchen** hatte das Rauschen eine
  Viertel-Länge daneben gelegen (3,00 bringt 42 bis 47 % Zonentreffer,
  3,25 bringt 81 bis 83 %).
- **Sieben Übungen haben den Drall bekommen, den ihr Hinweis schon
  verlangte.** Sie standen auf mittigem Treffpunkt — und ein Stop-Shot über
  18, 32 oder 55 Zoll Anlauf kann mit mittigem Treffpunkt nicht
  stehenbleiben, er rollt in den Vorwärtslauf: **Stop-Shot kurz** (−0,2),
  **Stop-Shot mittel** (−0,2), **Stop-Shot lang** (−0,35), **Mitteltasche
  gerade** (−0,35), **Lange Gerade** (−0,2) und **Dünner Schnitt 60 Grad**
  (−0,5) bekommen Rückwärtsdrall, **Schnittball 30 Grad** Nachlauf (+0,5).
  Bei einer achten, **Rückzieher 30 cm**, war der Drall mit −0,6 zu stark
  und steht jetzt auf −0,5.
- **Acht Zielzonen sitzen anders:**
  - **Rückzieher kurz** und **Rückzieher lang** verlangten 30 bzw. 35 Zoll
    Rückweg. Beide rechnen ihre Zone jetzt aus der Stoßlinie (`cueAfter`),
    über 23 bzw. 7 Zoll — das, was messbar erreichbar ist.
  - **Stop-Shot kurz** hatte seine Zone als Zahlenpaar (72,7 / 25) und
    sollte damit den Geisterball bezeichnen. Die Stoßlinie läuft aber nicht
    waagerecht, sondern zur Ecke, und der Geisterball liegt auf
    (73,41 / 26,59) — 1,7 Zoll weiter. Jetzt rechnet die App die Zone
    selbst, wie beim großen Geschwisterstoß.
  - **Mitteltasche im Schnitt** wird nur noch nach dem Loch gewertet. Der
    Ball fällt in 88 % der Versuche, bei jedem Treffpunkt und jedem Tempo —
    aber die Ruhelage des Weißen streut um 16 Zoll, und mehr als 27 %
    Zonentreffer waren auf dem ganzen Fächer aus sechs Treffpunkten und
    fünfzehn Tempostufen nicht zu holen.
  - **Seiteneffet über die Bande**: (25 / 12) → (18,1 / 42).
  - **Enge Position**: (55 / 34) → (88,6 / 31,3).
  - **Safe hinter den Ball**: Der Sperrball lag auf (30 / 30), die Zone auf
    (24 / 30) — der Weiße kam dort in 660 gerechneten Versuchen nie an.
    Sperrball und Zone sind mitgewandert, auf (67,7 / 31,3) und
    (71,1 / 39,9).
  - **Cluster öffnen** wird nur noch nach dem Loch gewertet
    (`mode: 'pocket'`): Nach dem Aufbrechen ist der Weg des Weißen nicht zu
    steuern — 27 Zoll Streuung. Außerdem lag der Cluster gar nicht auf
    seinem Weg; in 540 Versuchen wurde er nicht einmal berührt. Er liegt
    jetzt auf (62 / 31) und (64,3 / 31). Sein Tempo steht als einziges
    nicht auf dem Wert, den die Nachrechnung nennt: Die zählt nur gelochte
    Bälle, und das ist hier die halbe Aufgabe. Eigens gemessen geht der
    Cluster unter 2,25 Tischlängen **gar nicht** auf (0 bis 1 %), bei 2,25
    in 65 % und ab 2,50 in 95 bis 100 % der Versuche — bei über die ganze
    Leiter gleicher Trefferquote. Gesetzt sind 2,50.

### Neu
- **`src/domain/tempo.ts`** — eine Stelle für alles, was das Tempo angeht:
  Grenzen, Schrittweite, die Texte („2,25 Tischlängen", „mittel") und die
  Überführung alter Werte.
- **`scripts/pooltool/tischlaengen.py`** — misst die Umrechnung
  Tischlängen ↔ m/s, statt sie anzunehmen: legt den Weißen auf die
  Kopflinie, stößt ihn 48-mal mit steigender Geschwindigkeit an und zählt
  den gerollten Weg. Eine Länge braucht 0,68 m/s, zwei 1,40, drei 2,42,
  vier 3,68.

### Behoben
- **Eigene Übungen behalten ihr Tempo.** Wer eine Fassung selbst gespeichert
  hat, hat dort noch einen Wert der alten Skala stehen. Eine Migration
  rechnet ihn beim nächsten Start über die gemessene Kurve um (alt 1 → 1,5
  Längen, alt 5 → 3,25, alt 10 → 4,75). Sie hängt an einem Zähler
  (`speedScaleVersion`) und nicht an einer Prüfung des Werts, denn am Wert
  allein ist nicht zu erkennen, ob schon gerechnet wurde: alt 2 ergibt
  genau 2 Längen.
- **Geteilte Links von früher werden mitgerechnet.** Die Nutzlast hat jetzt
  die Fassung 2; eine Übung aus Fassung 1 trägt ein Tempo der alten Skala,
  und das wird beim Einlesen umgerechnet. Ohne das wäre aus „Tempo 8" ein
  auf 5 Tischlängen gedeckelter Wert geworden und aus „Tempo 2" ein Stoß
  halb so weit, wie der Absender ihn meinte.
- Die Übungsseite rundete das Tempo auf eine Nachkommastelle und zeigte
  damit „2,3 Tischlängen" — einen Wert, den der Schieber nicht annimmt.
- Die Namen der Stöße saßen schief: „sanft" reichte bis 1,75 Tischlängen,
  obwohl 1,75 näher an zwei Längen („mittel") liegt. Die Grenzen liegen
  jetzt in der Mitte zwischen den ganzen Längen.

### Gemessen
Alle 38 Übungen vorher und nachher durchgerechnet, mit derselben Streuung
eines geübten Spielers (0,35 Grad in der Richtung, 4 % im Tempo, 0,04
Ballradien im Treffpunkt). „Güte" ist der Anteil der Versuche, in denen der
Ball fällt **und** der Weiße in seiner Zielzone zur Ruhe kommt, abzüglich
falscher Taschen und gefallener Weißer — also das, was die App wertet.

| | 0.19.1 | 0.19.2 |
|---|---|---|
| Zielzonen in der Sammlung | 25 | 23 |
| davon in der Nachrechnung **nie** getroffen | **20** | **0** |
| mittlere Zonenquote | 4 % | **79 %** |
| mittlerer Abstand Ruhelage ↔ Zone | 24,5" | **2,6"** |
| Zonen weiter entfernt, als sie Radius haben | 23 von 25 | **0 von 23** |
| Trefferquote im Mittel | 43 % | 45 % |
| **Güte im Mittel** | 14 % | **37 %** |
| falsche Tasche oder Weißer gefallen | 12,9 % | **4,4 %** |
| Schwierigkeit ↔ Trefferquote | r = −0,650 | r = −0,511 |
| Schwierigkeit ↔ Güte | r = −0,452 | r = −0,538 |

Die Trefferquote bleibt also praktisch gleich: Die Zielzonen sind erreichbar
geworden, ohne dass das Einlochen schwerer wurde. Einzelne Übungen in
`scripts/pooltool/bericht.md`, die Tempo-Leiter in `tempo.md`.

Die vier deutlichsten Einzelfälle:

| Übung | Zonenquote vorher | nachher | was fehlte |
|---|---|---|---|
| Stop-Shot kurz | 23 % | **99 %** | Drall, und die Zone saß 1,7" neben dem Geisterball |
| Nachlauf 20 cm | 0 % | **100 %** | Tempo (0,75 statt 4 ohne Einheit) |
| Dünner Schnitt 60 Grad | 0 % | **86 %** | Rückwärtsdrall |
| Position in die Kitchen | 3 % | **87 %** | Tempo, auf ein Viertel genau |

### Hinweis für eigene Fassungen
Alle 38 Fingerabdrücke der Vorlagen ändern sich. Wer eine eigene Fassung
einer mitgelieferten Übung gespeichert hat, sieht beim nächsten Start
„Vorlage überarbeitet" — zu Recht: Tempo, Drall oder Zielzone sind andere
geworden. Die eigene Fassung bleibt unangetastet.

## 0.19.1 – 27.11.2026

Die eindeutigen Korrekturen aus der Nachrechnung von 0.19.0 — die Fälle, in
denen nichts zu entscheiden war, sondern etwas falsch gerechnet wurde.
Belege im Nachtrag von `docs/Nachrechnung-mit-pooltool.md`.

### Behoben
- **Bandenwege werden an der richtigen Linie gespiegelt.** Ein Ball kehrt
  eine Ballbreite vor der Bande um, nicht an der Bandenfläche. Der Aufbau
  spiegelte an der Fläche und zielte dadurch daneben: 0,95 Grad über die
  Langbande, 0,16 Grad über die Kurzbande, 5,21 Grad beim Kick. Vier
  Übungen ändern ihre Lage: **Bandenball über die Langbande**, **Bandenball
  über die Kurzbande**, **Kick über eine Bande**, **Ball an der Bande**.
- **„Ball an der Bande" ist spielbar.** Der Objektball lag auf y = 48,9 —
  weiter an der Bande, als eine Ballmitte überhaupt kommt (48,875). Der
  Weiße hätte im Augenblick des Treffens 0,05 Zoll **außerhalb** der
  Spielfläche stehen müssen und fiel in 100 von 100 gerechneten Versuchen. Jetzt
  steht der Ball 2,5 Zoll von der Bande, wie sein gerades Gegenstück in
  Stufe A. Gerechnet fallen bei 1,4 m/s 50 %, und der Weiße kommt 0,6 Zoll
  an seiner Zielzone zur Ruhe.
- Dass `castToRail` einen Strahl bis zur Bandenfläche verfolgt, ist für
  einen Strahl richtig. Für einen **Ball** gehört die Ballbreite dazu, und
  die Funktion nimmt sie jetzt als Angabe entgegen.

### Neu
- **Achte Prüfung im Machbarkeitstest: `ghostOnTable`.** Sie meldet, um wie
  viel der Weiße im Augenblick des Treffens außerhalb der Spielfläche stehen
  müsste. Genau der Fall von „Ball an der Bande", den die sieben bisherigen
  Prüfungen durchgelassen haben.

### Gemessen
Alt gegen neu, beide Fassungen unter denselben Bedingungen durchgespielt
(60 Versuche je Tempostufe, 11 Stufen, gleiche Saat), beste Trefferquote
auf der Leiter:

| Übung | alt | neu |
|---|---|---|
| Bandenball über die Langbande | 27 % | 22 % |
| **Ball an der Bande** | **0 %** | **60 %** |
| Bandenball über die Kurzbande | 33 % | 35 % |
| Kick über eine Bande | 3 % | 7 % |

Die beiden Bandenbälle liegen innerhalb des Rauschens (±5,9 Prozentpunkte
bei 60 Versuchen) — begründet ist die Korrektur nicht durch sie, sondern
dadurch, dass die gespiegelte Linie die falsche war. Der Kick bleibt
unzuverlässig: Ein Lauf ohne jede Streuung trifft den Objektball nur bei
einer von sechs Geschwindigkeiten. Der Zielfehler ist weg, die Bande selbst
bleibt — eine echte Bande spiegelt nicht, sie gibt nach, und wie weit, hängt
vom Tempo ab. Dafür bräuchte die Übung ein Bandenmodell.

Die Berichte unter `scripts/pooltool/` sind mit der neuen Geometrie neu
gerechnet. Übungen, die bei keinem Tempo aufgehen: 1 statt 2. Zielzonen
außer Reichweite: 12 von 25 statt 13.

### Hinweis für bestehende Installationen
`SEED_VERSION` steht auf 7. Vier Vorlagen ändern ihre Lage; wer eine davon
selbst bearbeitet hat, behält seine Fassung und sieht „Vorlage überarbeitet".

## 0.19.0 – 26.11.2026

### Neu
- **Nachrechnung mit pooltool.** Unter `scripts/pooltool/` liegen Werkzeuge,
  die jede mitgelieferte Übung mit einer echten Physik-Simulation
  durchspielen und die drei Fragen aus Abschnitt 5.2 des Konzepts
  beantworten: Geht die Übung auf? Liegt die Zielzone dort, wo der Weiße
  hinkommt? Passt die Schwierigkeit zur Trefferquote?
- Sie laufen **außerhalb der App** und ändern nichts an ihr. Sie schreiben
  einen Bericht; was daraus folgt, entscheidet ein Mensch. An der App selbst
  ist mit dieser Fassung nichts geändert.
- Der Fahrplan hat die Nachrechnung dafür vorgezogen — sie stand als 0.21.0
  am Ende. Nach 0.18.3 war belegt, dass mindestens eine Zielzone falsch war
  und die App nicht sagen konnte, welche. Weitere Übungen auf diesem
  Fundament zu bauen hätte den Fehler nur vervielfacht.

### Befunde
Vollständig in `docs/Nachrechnung-mit-pooltool.md`, die Tabellen in
`scripts/pooltool/bericht.md` und `tempo.md`. Gerechnet wurden 8360 plus
3800 Simulationen.

- **Zwei Übungen gehen bei keiner Geschwindigkeit auf.** „Ball an der Bande"
  verlangt den Weißen 0,027 Zoll innerhalb der Bande — dort kann kein Ball
  stehen; der Weiße fällt in 100 von 100 Versuchen. „Kick über eine Bande"
  zielt 5,21 Grad daneben.
- **Bandenbälle werden an der falschen Linie gespiegelt.**
  `build.ts:40` spiegelt die Zieltasche an der Bandenfläche; ein Ball kehrt
  aber eine Ballbreite früher um. Fehler: 0,95 Grad über die Langbande,
  0,16 Grad über die Kurzbande, 5,21 Grad beim Kick.
- **13 von 25 Zielzonen liegen weiter weg, als sie Radius haben.** Die
  Stellungshälfte der Wertung ist dort nicht zu holen. Zonen, die aus der
  Stoßlinie gerechnet sind, liegen im Mittel 4,0 Zoll daneben, von Hand
  gesetzte 13,7 Zoll.
- **Die Zone von „Seiteneffet über die Bande" ist 24,3 Zoll daneben.** Damit
  ist die Frage aus 0.18.3 beantwortet: Von den beiden widersprüchlichen
  Zonen war keine richtig.
- **Die Schwierigkeit trägt.** Zwischen Schwierigkeit und bester
  Trefferquote liegt r = −0,672. Sieben Übungen sind Ausreißer.
- **Das Tempo trägt nicht.** Zwischen der Angabe 1..10 und der gemessenen
  Geschwindigkeit liegt r = 0,367. „Stop-Shot kurz" und „Nachlauf 20 cm"
  stehen beide auf Tempo 4 und verlangen 3,2 gegen 0,4 m/s.
- Der Machbarkeitstest der App meldet zu keiner dieser Übungen etwas. Er
  prüft nicht, ob der Geisterball auf dem Tisch liegt.

### Technisches
- `aufloeser.mjs` und `haken.mjs` lassen Node die TypeScript-Quellen der App
  direkt ausführen (Pfad-Alias `@/` und Importe ohne Endung). Das erspart
  `tsx` oder `vite-node` als Abhängigkeit.
- `uebungen-ausgeben.ts` liest die Anspiellinie aus der App heraus, statt sie
  nachzubauen — bei Bandenball, Kombination und Kick aus dem gespeicherten
  Weg der Übung.
- Die Python-Umgebung steht in `.gitignore`. Die Einrichtung braucht zwei
  pip-Läufe, weil pooltool `panda3d` auf eine Version festnagelt, die es für
  Python 3.14 nicht gibt; Begründung im README.
- An `src/` ist keine Zeile geändert. 362 Tests in 28 Dateien, unverändert.

## 0.18.3 – 26.11.2026

### Entfernt
- **„Seiteneffet rechts" ist raus.** Der Aufbau war das Spiegelbild von
  „Seiteneffet links" bis auf die vierte Nachkommastelle — Weißer, Objektball
  und Zieltasche fallen an der Mittellinie aufeinander (Abweichung 0,0000"),
  und das Effet ist mitgespiegelt (seit −0,70 gegen +0,70). Damit ist auch
  der Weg des Weißen das Spiegelbild, und die Zielzone müsste es sein. Sie
  war es nicht: die eine lag 30,81" neben dem Spiegelbild der anderen. Es
  konnte höchstens eine von beiden stimmen.
- Die verbliebene heißt jetzt **„Seiteneffet über die Bande"** — ohne
  Richtung im Namen, so wie die Schnittbälle seit 0.18.1. Der Hinweis nennt
  beide Seiten: das Effet auf der anderen Seite der Pomeranze und den Aufbau
  spiegelverkehrt. Stufe C hat damit 11 Übungen, die Sammlung 38.

### Behoben
- **Die Ausnahme im Spiegeltest war der Fehler.** Der Test aus 0.18.1 hat die
  Zielzone mitverglichen, ausdrücklich damit dieses Paar durchkommt — „gleiche
  Lage, andere Aufgabe". Das hält nicht: Tempo (6) und Effetstärke (0,70)
  sind bei beiden gleich, es gibt nichts, was den einen Weg länger macht als
  den anderen. Die abweichende Zone war kein zweiter Inhalt, sondern ein
  Widerspruch. Der Test vergleicht jetzt nur noch die Lage und meldet jedes
  Spiegelpaar.
- Beim Schreiben nachgesehen, ob er auch anschlägt: ein wieder eingesetztes
  Spiegelbild mit abweichender Zone wird gemeldet.

### Technisches
- Die ganze Sammlung nach Spiegelpaaren abgesucht — dieses war das einzige
  unter 39.
- Der Slug bleibt `seiteneffet-links`, obwohl die Übung keine Richtung mehr
  im Namen trägt: die Id hängt am Slug, und mit ihr gespeicherte Einheiten
  und Favoriten.
- Sammlungsversion 6, damit Name und Hinweis die Geräte erreichen. Der
  Fingerabdruck der Übung ändert sich dadurch — wer eine eigene Fassung
  gespeichert hat, sieht „Vorlage überarbeitet".
- 362 Tests in 28 Dateien.

### Offen
- **Welche der beiden Zielzonen richtig war, ist nicht entschieden.** Die App
  rechnet für diese Übung keinen Weg des Weißen aus — gespeichert ist nur der
  Weg des Objektballs, die Zone ist von Hand gesetzt. Die behaltene Zone
  bleibt eine Schätzung, bis die Nachrechnung mit pooltool kommt (0.21.0).

## 0.18.2 – 26.11.2026

### Entfernt
- **„Durch die enge Lücke" ist raus.** Sie war „Durch die Lücke" mit einem
  engeren Tor: gleicher Objektball, gleiche Tasche, gleicher Winkel, nur die
  Störbälle standen dichter. Ein Regler, keine zweite Übung. Die Abstufung
  steht jetzt als **Variante im Hinweis** des Originals — *„Klappt das
  sicher, die beiden Störbälle enger zusammenstellen."* Stufe A hat damit 20
  Übungen, die Sammlung 39.

### Technisches
- **Ein zweiter Wächter**, nach dem gegen Spiegelbilder aus 0.18.1: Zwei
  Übungen mit demselben Objektball, derselben Tasche, demselben
  Schnittwinkel, gleich vielen Bällen und gleicher Zielzone sind dieselbe
  Übung an einem anderen Regler. Der Abstand des Weißen zählt dabei
  ausdrücklich nicht als Unterschied — er *ist* der Regler.
- Beim Schreiben hat der Wächter zuerst „Stop-Shot kurz" und „Durch die
  Lücke" angeklagt: gleicher Objektball auf dem Fußpunkt, gleiche Tasche.
  Sie sind trotzdem zwei Übungen — der einen stehen zwei Störbälle im Weg,
  die andere hat eine Zielzone für den Weißen. Beide Bedingungen gehören
  deshalb in den Vergleich.
- Sammlungsversion 5, damit der erweiterte Hinweis die Geräte erreicht.
- 362 Tests in 28 Dateien.

## 0.18.1 – 26.11.2026

### Entfernt
- **Vier Spiegel-Übungen sind wieder raus.** „Schnittball 10/15/20/30 Grad
  nach links" waren ihre Gegenstücke, an der Mittellinie gespiegelt: dasselbe
  Bild, dieselbe Aufgabe, nur seitenverkehrt. Als eigene Einträge haben sie
  die Sammlung aufgebläht, ohne etwas Neues zu zeigen. Stufe A hat damit 21
  Übungen, die Sammlung 40.
- **Ein Satz im Hinweis sagt dasselbe:** *„Die Übung auch spiegelverkehrt
  aufbauen und von der anderen Seite spielen – fast jeder trifft eine
  Richtung besser als die andere, und das merkt man erst im Vergleich."* Er
  steht jetzt bei allen sieben Schnittbällen, auch bei 45, 60 und 75 Grad.
- Die zwei verbliebenen heißen wieder **„Schnittball 10 Grad"** und
  **„Schnittball 20 Grad"** – ohne Richtung im Namen, wie die übrigen. Damit
  ist auch der offene Punkt aus 0.18.0 erledigt, dass ein Teil der
  Schnittbälle beschriftet war und der andere nicht.

### Behoben
- **Eine zurückgezogene Übung verschwindet jetzt auch vom Gerät.** Das
  Einspielen schreibt nur und löscht nie — die vier Spiegelbilder wären auf
  jedem Gerät stehen geblieben, das sie schon bekommen hat, ohne dass sich
  noch jemand erklären könnte, woher sie kommen. Weggeräumt wird nur die
  unberührte Vorlage: wer eine davon im Baukasten bearbeitet hat, behält sie.

### Geändert
- **Die 25 Übungen je Stufe sind ein Richtwert, kein Soll.** Die Sammlung
  wächst von hier an Stück für Stück und nicht mehr in einem Zug auf eine
  Zielzahl. Der Fahrplan ist entsprechend umgeschrieben.

### Technisches
- **Die Sammlungsversion steht auf 4.** Der geänderte Hinweis erreicht ein
  Gerät nur so — beim Nachsehen im Browser stand dort zuerst noch der alte
  Text, obwohl der neue längst im Quelltext war. Das Wegräumen der vier
  Spiegelbilder läuft über eine eigene Regel und braucht die Erhöhung nicht.
- Ein Test findet Spiegelpaare an den Zahlen statt am Namen — und zwar erst
  dann, wenn auch die **Zielzone** gespiegelt ist. Ohne diese Bedingung hätte
  er „Seiteneffet links" und „Seiteneffet rechts" zu Unrecht angeklagt: die
  stehen zwar gespiegelt, verlangen aber Verschiedenes, einmal den Weißen zu
  verlängern und einmal ihn kurz zu halten.
- 361 Tests in 28 Dateien.

## 0.18.0 – 26.11.2026

### Hinzugefügt
- **Stufe A ist vollständig: 19 neue Übungen, zusammen 25.** Die Stufe, die
  jeder ohne Anmeldung bekommt, ist damit für sich allein ein Training und
  kein Querschnitt mehr. Der Weg durch die Stufe: zwei gerade Bälle nur zum
  Lochen, zwei weitere Stop-Shots, Nachlauf über 20 und 50 cm, Rückzieher über
  30 und 55 cm, Schnitte von 10 und 20 Grad nach **beiden** Seiten, die
  Spiegelbilder der vorhandenen 15- und 30-Grad-Schnitte, die Mitteltasche aus
  der Entfernung, ein Ball dicht an der Langbande, zwei Lagen „durch die
  Lücke" und die **wachsende Linie**.
- **Die Schwierigkeit nutzt jetzt das ganze Band der Stufe** (1 bis 4). Vorher
  begann Stufe A bei 2; der leichteste Ball am Tisch fehlte.
- **„Durch die Lücke":** Zwei Störbälle stehen auf dem Weg des Weißen, und er
  muss zwischen ihnen durch. Gerechnet wird das Tor, nicht gesetzt — zwischen
  den Ballkanten bleiben gemessene 4,15 bzw. 3,15 Zoll bei einem Ball von
  2,25 Zoll.

### Geändert
- **Zwei Abstände stehen anders da als im Konzept vorgeschlagen.**
  Nachgemessen an den vorhandenen Übungen: „Nachlauf mittel" schickt den
  Weißen 73 cm weiter, „Rückzieher kurz" holt ihn 77 cm zurück. Die
  vorgeschlagenen 80 cm wären also beide Male fast dieselbe Übung geworden.
  Gewählt sind darum Abstände, die mit den vorhandenen eine Folge bilden:
  **20 / 50 / 73 cm** beim Nachlauf, **30 / 55 / 77 cm** beim Rückzieher.
- **Links und rechts stehen im Namen** — bei den neuen Schnittbällen. Welche
  Seite das ist, war nicht zu raten: gemessen am Kreuzprodukt von Anlauf- und
  Laufrichtung liegen die vorhandenen Schnitte alle **nach rechts**. Die
  neuen Gegenstücke sind echte Spiegelbilder an der Mittellinie, Ecke unten
  rechts wird Ecke oben rechts. Ohne diese Spiegelung läge der Weiße in der
  oberen Langbande.

### Behoben
- **Eine neue mitgelieferte Übung kam auf einem benutzten Gerät nie an.** Die
  Regel beim Einspielen lässt eine gelöschte Übung gelöscht — und am Bestand
  allein ist eine neue Übung von einer gelöschten nicht zu unterscheiden,
  beide fehlen. Bis 0.17.0 fiel das nicht auf, weil jede Erhöhung der
  Sammlungsversion nur vorhandene Vorlagen korrigierte. Die Beschreibung
  trägt jetzt die Angabe `since`: wer schon eingespielt hat, bekommt genau
  das, was es auf seinem Gerät noch nie gab.

### Technisches
- **Eine Datei je Stufe** (`src/data/seed/drills/stufe-a.ts` bis `stufe-c.ts`),
  die Rechnung in `build.ts`, zusammengeführt in `index.ts`. Bei 100 Übungen
  wäre eine Datei mit 1700 Zeilen nicht mehr zu überblicken. Der Umzug hat
  **keinen der 25 Fingerabdrücke verändert** — der Test aus 0.17.0 hält das
  fest.
- **Zielzonen werden gerechnet, nicht gesetzt.** Die Angabe `cueAfter` sagt,
  wie weit der Weiße nach dem Treffer weiterläuft oder zurückkommt; die Zone
  folgt daraus. Nur beim geraden Stoß ist das die Wahrheit — bei einem Schnitt
  geht der Weiße auf die Tangente —, und genau das hält ein Test fest.
- **Fünf neue Prüfungen**, jede an einer absichtlich falsch gebauten Übung
  erprobt: die Richtung im Namen gegen die Lage der Bälle, das Tor gegen die
  Breite eines Balls, `cueAfter` nur beim geraden Stoß, die Zielzone eines
  Nachlaufs mit Abstand zur Tasche, und die Schwierigkeit der Stufe A im Band
  1 bis 4.
- **Die Gegenprobe mit der Machbarkeitsprüfung** aus 0.16.0 läuft jetzt über
  alle 44 Übungen und wächst mit jeder Stufe von allein mit: keine einzige
  meldet einen Hinweis.
- 356 Tests in 28 Dateien.

## 0.17.0 – 26.11.2026

### Hinzugefügt
- **Reihen-Generator im Baukasten.** Der Knopf *Reihe erzeugen* baut aus dem
  aktuellen Aufbau eine Folge von Übungen: derselbe Objektball, dieselbe
  Tasche, nur der **Schnittwinkel** oder der **Abstand des Weißen** wandert in
  Stufen. Zwei bis zwölf Übungen, die Schwierigkeit lässt sich über die Reihe
  verteilen.
- **Die Vorschau zeigt die Reihe, bevor sie angelegt wird** — mit Namen,
  Schwierigkeit und, je Übung, dem Ergebnis der Machbarkeitsprüfung aus
  0.16.0. Wer sieht, dass zwei der acht Übungen den Weißen an die Bande
  klemmen, zieht die Grenzen enger, statt hinterher in der Sammlung
  aufzuräumen.
- **Einen klaren Grund statt einer falschen Reihe:** Ist für den Weißen ein
  eigener Weg gezeichnet (Kick, Karambolage), sagt der Dialog das und legt
  nichts an. Der gezeichnete Weg würde beim Verschieben des Weißen nicht
  mitwandern.

### Geändert
- Die neuen Übungen einer Reihe bekommen **keine Lernstufe mit**. Eine Reihe
  verändert gerade das, was über die Stufe entscheidet: Der 60-Grad-Schnitt
  aus einer Stufe-A-Übung ist in der Sammlung ein dünner Schnitt und damit
  Stufe C. Eine geerbte Stufe wäre hier dasselbe wie eine geratene.

### Technisches
- **Die Anspiel-Rechnung ist nach `src/domain/aim.ts` umgezogen.** Sie stand
  in `data/seed/drills.ts` und baute nur die mitgelieferten Übungen; der
  Generator braucht dieselbe Rechnung. Gerechnet wird rückwärts — aus
  Objektball, Zielpunkt, Winkel und Abstand folgt die Lage des Weißen. Steht
  „30°“ im Namen, ist es ein 30-Grad-Schnitt, nicht 28.
- **Der Umzug durfte keine Ballposition verschieben**, denn jede Änderung an
  einer Vorlage hätte allen mit einer eigenen Fassung den Hinweis „Vorlage
  überarbeitet“ eingebracht. Gemessen: alle 25 Fingerabdrücke identisch.
  **Seither nagelt ein Test sie fest** (`drills.test.ts`) — schlägt er an,
  ist das eine Frage, keine Panne: War die Änderung gewollt?
- 346 Tests, davon 22 neue zur Reihe.

## 0.16.1 – 26.11.2026

### Behoben
- **Der Build lief nicht durch.** `TABLE` steht unter `as const`, damit hat
  `TABLE.ballDiameter` den Typ `2.25` und nicht `number`. Eine daraus
  abgeleitete Variable nahm keinen anderen Wert mehr an
  (`src/domain/feasibility.ts`). Jetzt ist der Typ dort ausdrücklich
  angegeben.
- Der Fehler kam durch, weil die Prüfung vorher mit `npx tsc --noEmit` lief.
  Das nimmt `tsconfig.json` — eine reine Verweisdatei ohne eigene Dateien,
  die nichts prüft und trotzdem erfolgreich meldet. Die Prüfung des Projekts
  ist `npm run typecheck` (`tsc -b`), und daneben `npm run lint`,
  `npm run test` und `npm run build`.

## 0.16.0 – 26.11.2026

### Hinzugefügt
- **Machbarkeitsprüfung im Baukasten.** Während du einen Aufbau baust, sagt
  ein Streifen über den Angaben, was am echten Tisch nicht aufgeht. Sieben
  Prüfungen: Bälle, die ineinander liegen; der Weiße zu dicht an der Bande
  für das Queue; ein Ball in der Sichtlinie; ein Schnittwinkel über 85°; ein
  Ball im Weg des Objektballs; ein Ball vor der Tasche; und eine Übung ohne
  Maßstab, die das Training ohnehin nicht annimmt.
- **Hinweise, keine Verbote.** Ein Trickshot darf unmöglich aussehen, und wer
  eine Übung absichtlich hart baut, soll sie bauen dürfen. Nur die Übung ohne
  Maßstab ist rot ausgezeichnet — sie ist das Einzige, was die App selbst
  ablehnt. Alles andere steht in Orange da, und das Zeichen davor sagt
  dasselbe wie die Farbe, für alle, die Farben nicht unterscheiden.

### Technisches
- `src/domain/feasibility.ts`: eine reine Funktion über die Übung, keine
  Simulation — gerechnet werden Abstände und Winkel. Dieselbe Geometrie
  prüft seit Längerem die mitgelieferten Übungen im Test; hier steht sie für
  die Aufbauten des Nutzers.
- **Die Gegenprobe steht im Test:** keine der 25 mitgelieferten Übungen
  meldet einen einzigen Hinweis. Ein Hinweis, der ohne Grund kommt, kostet
  das Vertrauen in alle anderen — wer dreimal grundlos gewarnt wird, liest
  den vierten nicht mehr.
- Der Streifen liegt **außerhalb** des klappbaren Angabenbereichs. Die Lagen,
  um die es geht, entstehen beim Schieben der Bälle, und dabei sind die
  Angaben oft eingeklappt. Bewusst ohne `aria-live`: die Hinweise rechnen
  sich bei jedem Ziehen neu, ein Vorleseprogramm läse ununterbrochen vor.
- Gibt es nichts zu melden, steht dort nichts — kein leerer Kasten mit
  „Alles in Ordnung“. Die Abwesenheit des Streifens ist die Entwarnung.
- **Noch nicht geprüft werden kann, was das Datenmodell nicht kennt:** ein
  Sprungball fliegt über einen Ball hinweg, aber ein Weg weiß heute nicht,
  dass er durch die Luft geht. Bis Stufe D das Modell erweitert, meldet die
  Sichtlinie bei einem Sprungball einen Hinweis, der keiner ist.
- 324 Tests, davon 20 neue zur Machbarkeitsprüfung.

## 0.15.0 – 26.11.2026

### Hinzugefügt
- **Lernstufen A bis D.** Jede Übung lässt sich einer Stufe zuordnen:
  A Grundschläge, B Kontrolle des Weißen, C Spielsituationen,
  D Spezialtechniken. Die Stufe **ordnet und filtert, sie sperrt nichts** –
  jede Übung bleibt jederzeit trainierbar, egal auf welchem Stand der Spieler
  ist (Entscheidung E1 im Konzept).
- **Die 25 mitgelieferten Übungen sind eingestuft:** 6 in A, 7 in B, 12 in C.
  Stufe D ist noch leer, und das ist kein Versehen – Sprung- und Masséschläge
  braucht sie, und die kennt das Datenmodell noch nicht (es fehlen die
  Stoßarten und die Angabe, dass ein Ball durch die Luft fliegt).
  Maßgeblich ist das Thema, nicht die Schwierigkeit: der sehr dünne Schnitt
  mit 75 Grad ist schwer, bleibt aber eine Spielsituation (C).
- **Filter und Sortierung nach Stufe** in der Sammlung, einschließlich
  „Ohne Stufe“ – sonst wären selbst gebaute Übungen über den Filter nicht zu
  finden. Beim Sortieren nach Stufe ordnet die Schwierigkeit innerhalb der
  Stufe, und Übungen ohne Stufe stehen am Ende. Die Stufe steht auch auf der
  Karte, sonst wäre nicht zu sehen, wonach die Sortierung ordnet.
- **Die Stufe im Baukasten**, im Reiter „Stoß“ unter der Stoßart. Ohne
  Vorgabewert: eine geratene Stufe wäre schlechter als gar keine, denn die
  Stufe sagt etwas über das Thema aus – und das kennt nur, wer die Übung baut.

### Geändert
- Die beiden Auswahlfelder der Filter (Stoßart, Stufe) haben jetzt einen
  Namen für Vorleseprogramme. Vorher hing ihre Bedeutung allein an der ersten
  Angebotszeile.

### Behoben
- **Die Stufe überlebt das Einlesen einer Sicherung und einen geteilten
  Link.** Beide Wege gehen durch dieselbe Prüfung (`sanitizeShot`), die den
  Stoß Feld für Feld neu aufbaut – ein nicht aufgeführtes Feld fällt dabei
  weg. Ohne diese Ergänzung hätte das Einspielen einer Sicherung alle
  selbst gewählten Einstufungen gelöscht.

### Technisches
- **Die Stufe steht bewusst nicht im Fingerabdruck der Vorlage**
  (`seedStamp`). Stünde sie dort, hätte das Einstufen der 25 mitgelieferten
  Übungen jeden Fingerabdruck geändert, und jeder, der eine eigene Fassung
  gespeichert hat, bekäme den Hinweis auf eine überarbeitete Vorlage, ohne
  dass sich an der Übung etwas geändert hätte. Dieselbe Begründung wie bei
  der Sperrzone.
- **Eine eigene Migration statt `SEED_VERSION` 3.** Das Einspielen der
  Sammlung lässt eine eigene Fassung einer mitgelieferten Übung bewusst in
  Ruhe – genau die bekäme über `SEED_VERSION` nie eine Stufe und fiele aus
  jedem Filter heraus. `migrateLevels()` erreicht beide: die unberührte
  Vorlage und die übernommene Fassung. Angefasst wird nur, wo noch keine
  Stufe steht; eine im Baukasten gewählte bleibt stehen.
- `DrillSpec` verlangt die Stufe als Pflichtfeld, damit keine neue Übung ohne
  Einstufung durchrutscht. 304 Tests, davon 20 neue zu den Stufen.

## 0.14.2 – 26.11.2026

### Hinzugefügt
- **`public/CNAME` für die eigene Adresse `training.cuedesk.de`.** Vite kopiert
  die Datei nach `dist/`, damit sie im Pages-Artifact liegt und jede
  Veröffentlichung übersteht. Am Programm ändert sich nichts: `base: './'`
  erzeugt relative Pfade, die App läuft unter jeder Adresse und in jedem
  Unterverzeichnis.
- Die README erklärt den Wechsel der Adresse: **zuerst der DNS-Eintrag, dann
  diese Datei.** Ist die Domain bei GitHub eingetragen, leitet Pages die
  `github.io`-Adresse auch dann schon dorthin um, wenn der DNS noch nicht
  zeigt – die App wäre dann vorübergehend nicht erreichbar. Dazu der Hinweis,
  dass der Browserspeicher am Host hängt und vor dem Wechsel eine Sicherung
  fällig ist.

### Vollzogen am 26.11.2026
- Der CNAME `training` → `daucoder2001.github.io` steht bei IONOS und greift
  bei Google, Cloudflare und Quad9. Die Mail-Einträge der Subdomain hat IONOS
  dabei abgeschaltet, wie es der DNS-Standard verlangt — ein CNAME verträgt
  keine weiteren Einträge am selben Namen. Die Mail von `cuedesk.de` hat eigene
  MX-Einträge und ist nicht betroffen; bei `app.cuedesk.de` war es dieselbe
  Umstellung.
- Die Domain ist bei GitHub eingetragen, als verifiziert geführt, das
  Zertifikat ist ausgestellt (gültig bis 24.02.2027), HTTPS wird erzwungen.
- **Die App läuft unter `https://training.cuedesk.de`** und meldet dort 0.14.2.

- Auch `http://` leitet sauber auf HTTPS um. Nachgemessen an allen acht
  Knoten von GitHub Pages (vier über IPv4, vier über IPv6, jeweils mit
  umgangenem DNS): jeder antwortet mit `301` und `Server: GitHub.com`.

### Zwei Fallen beim Nachprüfen
- **Ein 404 auf `http://training.cuedesk.de` kann am eigenen Rechner liegen,
  nicht an GitHub.** Hier war es so: Der autoritative DNS, der Resolver im Netz
  und `Resolve-DnsName` lieferten alle den richtigen CNAME, aber die
  Verbindungsschicht von Windows hielt noch die alte IONOS-Adresse
  (`2001:8d8:100f:f000::200`) und landete dort auf einer Fehlerseite. Hilft:
  `ipconfig /flushdns` als Administrator. Erkennbar ist der Fall daran, dass
  die 404-Seite ein nacktes nginx ohne GitHub-Gestaltung ist — GitHub Pages
  liefert eine eigene.
- **Die alte Adresse zeigt im Browser weiter die App**, obwohl der Server eine
  301 schickt. Das ist der Offline-Vorrat des Service Workers, nicht der
  Server. Wer dort Daten hat, zieht sie über **Einstellungen → Sicherung
  speichern** und spielt sie unter der neuen Adresse wieder ein.

## 0.14.1 – 26.11.2026

### Geändert
- **Ein Aufbau in der Sammlung heißt jetzt „Übung", nicht mehr „Stoß".** Im
  Oktober war es umgekehrt festgelegt worden, mit der Regel „ein Begriff, eine
  Sache". Genau daran scheiterte „Stoß": Ein Stoß ist ein einzelner Schlag mit
  dem Queue – ein Eintrag in der Sammlung ist ein Aufbau, den man zwanzig Mal
  spielt. „Zwanzig Stöße an dieser Übung" ist richtig; die Sammlung „Stöße" zu
  nennen war der Fehler, den die Regel vermeiden wollte. Das Problem damals war
  „Drill" (englischer Fachjargon) – „Übung" wurde mit weggeworfen.
- Die Navigation führt zu **Übungen**, die Seite heißt **Übungen**, und
  entsprechend überall: „Neue Übung", „Übung löschen", „Geteilte Übung
  übernehmen", „Mitgelieferte Übungen wiederherstellen".
- Unverändert bleiben **Versuch** (ein einzelner Durchgang), **Einheit** (alle
  Versuche einer Sitzung) und **Stoßart** (Schnittball, Bandenball, Kick …) –
  die beschreibt den Schlag, nicht die Übung. Auch der Reiter „Stoß" im
  Baukasten behält seinen Namen: dort stehen die Angaben zum Schlag.
- Die Namen der mitgelieferten Übungen und die Coach-Hinweise sind nicht
  betroffen; wo dort „Stoß" steht, ist der Schlag gemeint („sauberer, langer
  Stoß statt roher Kraft").

## 0.14.0 – 25.11.2026

### Geändert
- **Das gewählte Werkzeug bleibt stehen** (Befund 73). Bisher sprang der
  Baukasten nach jedem gesetzten Ball zurück auf „Auswahl" – wer eine
  Aufstellung baute, musste zwischen zwei Bällen jedes Mal zusätzlich auf das
  Werkzeug tippen. Jetzt gilt für alle Setzwerkzeuge dieselbe Regel: einmal
  wählen, beliebig oft setzen. Zurück zur Auswahl führen der Knopf „Auswahl"
  und die Esc-Taste. Eine Ausnahme bleibt der Weiße – von ihm gibt es nur
  einen, sein Knopf wird danach ohnehin grau.

## 0.13.6 – 25.11.2026

### Behoben
- **Nach einer Aktualisierung stürzt die offene Seite nicht mehr ab**
  (Befund 71). Baukasten, Training, Workout-Lauf, Importseite und der
  Teilen-Dialog werden erst beim Öffnen nachgeholt; ihre Dateinamen tragen
  eine Prüfsumme. Wer die Seite offen hatte, während eine neue Fassung
  hochgeladen wurde, verlangte danach eine Datei, die es nicht mehr gibt –
  und sah eine englische Fehlermeldung, aus der nur Strg + F5 heraushalf.
  Jetzt lädt die Seite in diesem Fall ein einziges Mal von selbst neu und
  macht dort weiter, wo sie war. Schlägt es ein zweites Mal fehl – dann liegt
  es wirklich am Netz –, kommt die Fehleranzeige.
- **Fehler in einer Seite zeigen die eigene Fehleranzeige** (Befund 72).
  Bisher fing der Router sie vorher ab und zeigte seine englische
  Entwickleransicht. Jetzt erscheint dieselbe deutsche Anzeige wie sonst –
  mit Meldung, Versionsnummer und den Knöpfen „Neu laden" und „Zum Start".

## 0.13.5 – 24.11.2026

### Innen
- **Die Seite Stöße hat jetzt eigene Prüfungen** (Befund 70). Sie war die
  letzte Hauptseite ohne; sieben Prüfungen halten Suchen, Filtern, Zählen,
  Zurücksetzen, den Klappzustand und beide Sortierungen fest – darunter die
  Regel, dass nie geübte Stöße bei „Schwächstes zuerst" ans Ende rücken.
  Am Programm ändert sich nichts.

## 0.13.4 – 24.11.2026

### Innen
- **Klappknöpfe sagen Vorleseprogrammen, ob ihr Bereich offen ist**
  (Befund 69). Die beiden Knöpfe, die einen Bereich auf- und zuklappen –
  „Angaben" im Baukasten und „Filter" auf der Seite Stöße – tragen jetzt
  `aria-expanded`. Am Bild ändert sich nichts.

## 0.13.3 – 24.11.2026

### Geändert
- **Der Knopf „Attribute" heißt jetzt „Angaben ausblenden" bzw. „Angaben
  einblenden"** (Befund 68). Er klappt den Bereich unter dem Tischbild auf und
  zu – die vier Reiter Stoß, Bewertung, Coach und Erweitert. „Attribute" war
  Fachsprache und benannte obendrein einen Inhalt, während der Knopf eine
  Handlung auslöst. Der neue Text wechselt mit dem Zustand und sagt damit
  jeweils, was der nächste Klick tut.

## 0.13.2 – 24.11.2026

### Geändert
- **Die Werkzeugleiste im Baukasten schneidet kein Werkzeug mehr an**
  (Befunde 66 und 67). Passten die zwölf Werkzeuge nicht ins Fenster, lugte
  unten ein halbes Werkzeug herein, noch bevor jemand gerollt hatte – ein
  rollender Bereich endet an seiner Polsterkante, nicht an der Unterkante des
  letzten ganzen Knopfes. Die Leiste misst jetzt selbst nach, welcher Knopf als
  letzter vollständig passt, und hört genau dort auf. Beim Rollen darf ein
  Werkzeug weiterhin angeschnitten sein; das ist gewollt. Nachgemessen bei
  Fensterhöhen von 560 bis 1100 px und in der schmalen Darstellung (unter
  760 px Breite, Leiste quer): kein angeschnittenes Werkzeug. Die eine Grenze:
  bei 480 px Fensterhöhe bleiben der Leiste 28 px – weniger als ein Knopf hoch
  ist –, dort hilft nur ein kleinerer Tisch.

## 0.13.1 – 24.11.2026

### Innen
- **Die Versionsnummer in `package-lock.json` wird jetzt mitgeführt**
  (Befund 65). Sie stand dort noch auf 0.8.4, während das Programm bei 0.13.0
  war – npm schreibt diese Kopie nur bei einem `npm install` fort. Am Programm
  ändert sich nichts; die Nummer wird weiterhin ausschließlich aus
  `package.json` gelesen. Damit die beiden nicht wieder auseinanderlaufen,
  prüft das ein Test bei jedem Testlauf.

## 0.13.0 – 24.11.2026

### Neu
- **Sperrzone:** ein Bereich, in dem der Weiße nicht liegen bleiben darf. Im
  Baukasten gibt es dafür ein eigenes Werkzeug (⊘) links in der Leiste: auf den
  Tisch tippen setzt die Zone, ziehen verschiebt sie, der Regler rechts stellt
  den Radius ein, und "Sperrzone entfernen" nimmt sie wieder weg. Auf dem Tisch
  steht sie als roter gestrichelter Kreis mit Querbalken – deutlich anders als
  die grüne Zielzone, damit beide nicht zu verwechseln sind.
- **Die Regel:** bleibt der Weiße in der Sperrzone liegen, kostet das den ganzen
  Versuch – **0 Punkte**, in jeder Bewertungsart, auch wenn der Ball gefallen
  ist. Damit lässt sich zum ersten Mal eine Übung bauen, die nicht nur ein Ziel
  vorgibt, sondern auch verbietet, wo der Weiße nicht hingehört.
- **Beim Training** wird die Position des Weißen jetzt auch dann abgefragt, wenn
  eine Übung sonst nur das Einlochen zählt – ohne die Position wäre die
  Sperrzone nicht prüfbar.
- **Mitgeteilte Übungen** nehmen die Sperrzone mit. Bei Übungen ohne Sperrzone
  bleibt der mitgeteilte Text Zeichen für Zeichen derselbe wie bisher; die
  Fingerabdrücke aller 25 mitgelieferten Übungen sind nachgemessen unverändert.

## 0.12.0 – 24.11.2026

### Neu
- **Markierungen auf dem Tuch sind jetzt einstellbar.** Ein eigener Abschnitt
  in den Einstellungen mit sieben Häkchen: Diamanten, Kopflinie, Kopf- und
  Fußpunkt, Hilfslinien, Anstoßfeld, Dreieck am Fußpunkt und Punkteraster.
- **Es gilt dort, wo der Tisch die Arbeitsfläche ist** – im Baukasten und
  beim Training. Die Vorschaubilder der Sammlung, die Stoßseite und die
  Bilder zum Teilen behalten ihr ruhiges Bild, unabhängig davon, was
  eingestellt ist.
- Die beiden Knöpfe **Hilfslinien** und **Raster** in der Werkzeugleiste des
  Baukastens schalten dieselben Einstellungen. Was dort umgelegt wird, bleibt
  umgelegt – genau wie der Knopf für die Ausrichtung.

### Geändert
- **Anstoßfeld und Dreieck haben eigene Häkchen** und sind zunächst **aus**.
  In Version 0.11.0 kamen sie zusammen mit den Hilfslinien; getrennt
  geschaltet sind sie dort, wo sie gebraucht werden, und stören sonst nicht.
  Ein Klick in den Einstellungen holt sie zurück.
- Eine **eingespielte Sicherung** ohne diesen Abschnitt verliert nichts: jedes
  fehlende oder unlesbare Häkchen fällt auf seinen Standard zurück.

## 0.11.0 – 24.11.2026

### Neu
- **Linien statt Raster im Baukasten.** Wo bisher eine Punktewolke lag, liegen
  jetzt dünne Linien von Diamant zu Diamant – sieben längs, drei quer. Das ist
  das Netz, nach dem am Tisch tatsächlich gerechnet wird: Bandenspiel,
  Systeme, Ausspielzonen. Die Punkte waren ein Hilfsmittel aus dem
  Zeichenprogramm, die Linien sind eine Eigenschaft des Tisches.
- **Anstoßfeld und Dreieck.** Dazu gehören zwei weitere feine Markierungen:
  das Feld, in dem der Weiße beim Anstoß liegen darf (Kopfbande, Kopflinie und
  die jeweils zweiten Diamanten), und der Umriss des vollen Dreiecks am
  Fußpunkt – er zeigt den Platz, auch wenn gerade keine Kugeln darin stehen.
- Beides schaltet der Knopf **Hilfslinien** in der Werkzeugleiste, und er ist
  von Anfang an an. Das **Punkteraster** gibt es weiterhin, aber als Zusatz
  mit eigenem Knopf; es ist jetzt zunächst aus.

### Hinweis
- Am **Einrasten** ändert sich nichts: es hängt weiter an der Rasterweite in
  den Einstellungen und wirkt auch dann, wenn die Punkte nicht zu sehen sind.
  Wer sie sehen will, schaltet „Raster" dazu.

## 0.10.0 – 24.11.2026

### Neu
- **Ein Aufbau mit einem Griff.** Im Baukasten stehen jetzt drei neue Knöpfe:
  **Rack 8** stellt das volle Dreieck auf den Fußpunkt – regelgerecht, mit der
  Eins an der Spitze, der Acht in der Mitte und hinten je einmal voll und halb.
  **Rack 9** stellt die Neuner-Raute auf, Eins vorn, Neun in der Mitte. Statt
  fünfzehn Kugeln einzeln zu setzen, genügt ein Druck.
- **Mischen** verteilt die vorhandenen Objektbälle zufällig über den Tisch:
  ohne Überschneidung, mit Abstand zu den Taschen und zu allem, was stehen
  bleibt. Gedacht für Ausspiel- und Laufübungen – so lange drücken, bis die
  Lage interessant aussieht. Nummer und Reihenfolge behält dabei jede Kugel,
  nur ihr Platz ändert sich.
- Alle drei Knöpfe lassen den Weißen sowie Stör- und Geisterbälle stehen und
  sind durch **Rückgängig** gedeckt. Gibt es keine Objektbälle, bleibt
  „Mischen" sichtbar stehen und nennt den Grund.

## 0.9.3 – 24.11.2026

### Behoben
- **Der Tastaturfokus läuft nicht mehr ins Leere** (Befund 64). Wer eine Übung
  auf die Vorlage zurücksetzt oder seine Fassung behält, lässt damit den
  Hinweis verschwinden – samt dem Knopf, auf den er gerade gedrückt hat. Der
  Fokus fiel dann auf den Seitenanfang zurück, und wer mit der Tastatur
  arbeitet, musste sich wieder durch die ganze Seite tasten. Jetzt übernimmt
  die Überschrift der Seite, und die Tabulatortaste führt von dort zum nächsten
  Knopf. Dasselbe gilt für jeden Dialog, dessen Auslöser verschwindet, während
  er offen ist.

## 0.9.2 – 24.11.2026

### Innen
- **Drei weitere ungenutzte Funktionen entfernt** (Befund 62). Sie lagen in der
  Datenschicht und wurden von keiner Seite aufgerufen – die Seiten lesen
  unmittelbar aus der Datenbank mit und werden dadurch von selbst neu
  gezeichnet. Am Programm ändert sich nichts.
- **Ein Prüfbefehl, der wirklich prüft** (Befund 63): `npm run typecheck`. Der
  naheliegende Aufruf `npx tsc --noEmit` übersetzte in diesem Projekt ein
  leeres Programm und meldete deshalb nie etwas – die Hauptkonfiguration
  enthält nur Verweise auf die beiden Teilkonfigurationen. Geprüft wurde
  trotzdem immer, denn der Bau ruft dieselbe Prüfung auf; nur der zusätzliche
  Handgriff lief ins Leere.

## 0.9.1 – 24.11.2026

### Neu
- **Der Vergleich zur überarbeiteten Vorlage.** Der Hinweis auf der Stoßseite
  führt jetzt auf *Vorlage ansehen*: ein Fenster zeigt deine Fassung und die
  Vorlage als zwei Tischbilder nebeneinander und nennt darunter, was anders ist
  – Ballpositionen und Wege, Name, Beschreibung, Hinweis, Eigenschaften,
  Bewertung, Schlagwörter. Erst danach kommt die Entscheidung: **Auf Vorlage
  zurücksetzen**, **Meine Fassung behalten** oder **Später entscheiden**.
- Die zusätzliche Rückfrage vor dem Zurücksetzen entfällt dadurch: wer die
  beiden Bilder nebeneinander gesehen hat, weiß besser, was er aufgibt, als
  jeder Fragetext es sagen könnte. Der Satz, dass Favorit und
  Trainingshistorie bleiben, steht über den Knöpfen.

## 0.9.0 – 24.11.2026

### Neu
- **Die App sagt Bescheid, wenn eine mitgelieferte Übung überarbeitet wurde.**
  Wer eine mitgelieferte Übung im Baukasten speichert, übernimmt sie – eine
  spätere Korrektur der Vorlage, etwa an den Ballpositionen, ging bisher
  stillschweigend an ihr vorbei. Jetzt steht auf der Stoßseite dieser einen
  Übung ein ruhiger Hinweis, und du entscheidest: **Auf Vorlage zurücksetzen**
  (deine Änderungen gehen verloren, Favorit und Trainingshistorie bleiben) oder
  **Meine Fassung behalten** (der Hinweis verschwindet und kommt erst wieder,
  wenn sich die Vorlage das nächste Mal ändert). Der große Weg über die
  Einstellungen – *Mitgelieferte Stöße wiederherstellen* für alle auf einmal –
  bleibt unverändert.
- Der Hinweis erscheint nur dort, wo er etwas bedeutet: nicht bei eigenen
  Stößen, nicht bei geteilten, nicht bei unveränderten mitgelieferten (die holt
  die Aktualisierung der Sammlung ohnehin ein).

### Innen
- Jede mitgelieferte Übung trägt ab jetzt einen kurzen Stand ihrer Vorlage mit,
  der sich aus ihrem Inhalt selbst ergibt. Dadurch braucht keine Übung eine von
  Hand gepflegte Versionsnummer, und es kann nicht passieren, dass eine
  Korrektur vergessen wird mitzuzählen.
- Übungen, die schon vor dieser Version übernommen wurden, gelten einmalig als
  aktuell – von welcher Fassung sie abstammen, lässt sich nicht mehr
  feststellen. Ab der nächsten Überarbeitung einer Vorlage greift der Hinweis.

## 0.8.5 – 24.11.2026

### Innen
- **Eine ungenutzte Funktion zum Umbenennen entfernt.** Sie stand in der
  Datenschicht, wurde von nirgends aufgerufen – und hätte, wenn man sie später
  angeschlossen hätte, die Regel aus 0.7.0 unterlaufen: eine umbenannte
  mitgelieferte Übung wäre weiterhin als mitgeliefert gezählt worden und hätte
  beim nächsten Einspielen der Sammlung ihren alten Namen zurückbekommen. Am
  Programm ändert sich nichts.

## 0.8.4 – 24.11.2026

### Innen
- **Die vier Sicherheitsmeldungen aus der Baukette sind weg.** Sie kamen von einem
  Hilfspaket zum Suchen von Dateien, das das Werkzeug für den Offline-Vorrat
  mitbringt. Statt dieses Werkzeug auf eine ältere Fassung zurückzudrehen, ist nun
  im Projekt festgelegt, dass überall die bereinigte Fassung des Hilfspakets
  verwendet wird. Der erzeugte Offline-Vorrat ist danach Zeichen für Zeichen
  derselbe wie vorher (18 Dateien, 621,55 KiB), und acht Pakete weniger werden
  überhaupt installiert. `npm audit` meldet jetzt nichts mehr.

## 0.8.3 – 24.11.2026

### Innen
- **Drei von vier großen Versionssprüngen sind gemacht:** React 18 → 19,
  Zustand 4 → 5 und dexie-react-hooks 1 → 4. Jeder einzeln, mit Tests, Linter
  und Bau danach; nach dem React-Sprung zusätzlich eine Probe im Browser (Ball
  ziehen, Dialoge, der Wächter beim Verlassen einer Seite). Am Programm selbst
  ändert sich keine Zeile. Einzig sichtbare Folge: die App lädt beim allerersten
  Aufruf eines Geräts etwa 22 Kilobyte mehr – danach liegt alles wie gehabt im
  Offline-Vorrat.
- **TypeScript 7 muss warten.** Der Prüfer selbst käme mit dem Projekt zurecht
  (geprüft: keine einzige Meldung, und er ist etwa doppelt so schnell), aber der
  Linter verweigert mit TypeScript 7 den Dienst – seine Unterstützung ist
  angekündigt, aber noch nicht da. Der Schritt wurde deshalb wieder
  zurückgenommen. Die Pfadangabe in der Konfiguration ist schon auf die neue
  Schreibweise umgestellt, damit später nur noch das Paket getauscht werden muss.

## 0.8.2 – 24.11.2026

### Innen
- **Die vier wichtigsten Abläufe der Oberfläche werden jetzt automatisch
  geprüft:** eine Sicherung einspielen, einen mitgelieferten Stoß übernehmen und
  löschen, dieselbe Löschregel auf der Stoßseite, und eine Trainingseinheit von
  Hand durchspielen und abschließen. Zusammen mit der Ergebnisseite aus 0.8.1
  sind das 19 Prüfungen an fünf Seiten. Jede davon wurde gegengeprüft: gegen den
  jeweils alten Stand des Programms fällt sie durch. Am Programm selbst ändert
  sich nichts.

## 0.8.1 – 24.11.2026

### Innen
- **Die Bedienoberfläche kann jetzt automatisch geprüft werden.** Bisher prüften
  die Tests nur den rechnenden Teil – ob eine Seite das Richtige anzeigt, musste
  von Hand im Browser nachgesehen werden. Neben den bisherigen Tests läuft jetzt
  ein zweites Profil, das eine Seite zeichnet, bedient und aus einer
  nachgebildeten Datenbank liest. Den Anfang macht die Ergebnisseite einer
  Trainingseinheit mit vier Prüfungen. Am Programm selbst ändert sich nichts.

## 0.8.0 – 24.11.2026

### Geändert
- **Die vier Schwellen der Einstufung bleiben in ihrer Reihenfolge.** Bisher ließen
  sie sich verdrehen – „Meisterlich ab 50 %" bei „Im Aufbau ab 90 %" –, und dann
  bekam ein halb geglücktes Ergebnis die höchste Stufe. Jetzt schiebt eine
  angehobene Schwelle die darüberliegenden mit, und keine rutscht unter die
  darunter. Das gilt im Baukasten, in den Standardwerten und auch für eine
  eingelesene Sicherung.
- **Getippter Text lässt sich zurücknehmen.** Kurzbeschreibung, Hinweis des Coachs,
  Schlagworte und der Treffpunkt auf dem Weißen landen jetzt in der
  Rückgängig-Historie – ein Eintrag je Feld, nicht je Tastendruck. Bisher sprang
  *Rückgängig* nach dem Tippen an den Stand vor der letzten Ballbewegung und nahm
  den Text wortlos mit.
- **„Saubere Hand" zählt, was dort steht: 20 Versuche am Stück.** Bisher musste
  eine ganze Einheit ohne einen einzigen Kratzer bleiben – wer beim zweiten von
  dreißig Versuchen kratzte und die restlichen 28 sauber spielte, ging leer aus.
  Der Erfolg zeigt jetzt außerdem den Fortschritt, so wie die Erfolge für
  aufeinanderfolgende Tage.

### Behoben
- **Das Teilen-Bild folgt der eingestellten Ausrichtung.** Wer auf Hochformat
  eingestellt hatte, bekam im Teilen-Dialog und in der gespeicherten Bilddatei
  trotzdem einen querliegenden Tisch.
- **„Alle Daten löschen" sagt Bescheid, wenn es nicht klappt.** Bisher blieb der
  Bildschirm nach zweifacher Bestätigung einfach stehen. Im Fenster davor steht
  jetzt außerdem der häufigste Grund: weitere offene Fenster dieser App halten die
  Datenbank fest.
- **„Bande anhängen" rechnet nicht mehr aus der Tischecke.** Ein Weg ohne Ball und
  ohne eigenen Anfangspunkt wird nicht gezeichnet – angehängt wurde trotzdem,
  ausgehend von der Ecke des Tisches. Jetzt sagt die App, dass dieser Weg keinen
  Anfang hat.
- **Farbwerte mit Transparenz aus einer bearbeiteten Sicherung zerlegen das
  Diagramm nicht mehr.** Stand im Tuch etwa `#3f92d2ff`, verschwanden Bandenkante,
  Kopflinie und Punkte, und die Diamanten wählten immer die helle Farbe.

### Innen
- Die Schriftfarbe der Ballnummern entfällt – sie wurde seit der weißen Scheibe
  unter der Nummer nirgends mehr gelesen.
- Zwei Fassungen der Frage „wo fängt dieser Weg an?" sind wieder eine.
- Die Zählung der Einheiten je Fähigkeit sagt im Typ nur noch zu, was sie liefert.

## 0.7.0 – 23.11.2026

### Geändert
- **Ein geänderter mitgelieferter Stoß gehört jetzt dir.** Wer eine mitgelieferte
  Übung im Baukasten speichert, bekommt damit seine eigene Fassung. Eine spätere
  Aktualisierung der Übungssammlung geht daran vorbei, statt Name, Notizen und
  Aufbau stillschweigend zu überschreiben. Auch ein gelöschter mitgelieferter
  Stoß bleibt gelöscht – bisher kam er beim nächsten Update zurück. Wer die
  Vorlage zurückhaben will, nimmt weiterhin *Einstellungen → Mitgelieferte Stöße
  wiederherstellen*; dort steht vorher, was dabei verloren geht.
- **„Stoß löschen" steht im Baukasten nicht mehr an unberührten mitgelieferten
  Stößen.** Die Stoßseite hat das nie angeboten – jetzt gilt an beiden Orten
  dieselbe Regel. „Duplizieren" bleibt überall. Sobald ein mitgelieferter Stoß
  gespeichert und damit übernommen wurde, lässt er sich wie jeder eigene löschen.

### Behoben
- **Eine eingespielte Sicherung wirkt sofort.** Farben, Ausrichtung, Raster und
  Standardwerte aus der Sicherung landeten zwar in der Datenbank, die Anzeige
  arbeitete aber mit den alten weiter – bis zum nächsten Neuladen oder bis
  irgendeine Einstellung angefasst wurde und alles auf einmal umsprang. Nach dem
  Einspielen wird jetzt dasselbe nachgezogen wie beim Start; fehlt nach
  „Ersetzen" ein Spielerprofil, wird es gleich angelegt.
- **Eine Einheit, die es nicht mehr gibt, sagt das.** Bisher stand auf ihrer
  Seite für immer „Wird geladen …" – etwa wenn man nach dem Löschen eines Stoßes
  über die Zurück-Taste auf seinem Ergebnis landete. Jetzt steht dort, was fehlt,
  und ein Knopf führt zurück zu den Stößen.
- **Die Tabelle der Statistik hält sich an den gewählten Zeitraum.** „7 Tage"
  oben und Zahlen aus einem halben Jahr in der Tabelle darunter passten nicht
  zusammen. Das Gesamtniveau kommt aus dem Profil und kennt keinen Zeitraum –
  das steht jetzt dabei.
- **Das Ziehen im Baukasten ruckelt nicht mehr am Raster.** Die Rasterpunkte
  wurden bei jeder Fingerbewegung neu erzeugt – 465 Stück in der Standardweite,
  1953 bei Achtel-Diamanten. Gemessen kostete ein Bild dadurch 4,5 bzw. 14,3
  Millisekunden; jetzt sind es 1,6, unabhängig von der Rasterweite.

## 0.6.3 – 23.11.2026

### Behoben
- **Die Einstellungen sagen jetzt, wenn der Browser das Speichern ablehnt.** Tuchfarbe,
  Bandenfarbe, Ausrichtung, Raster, Rasterweite, Standardradius und die Schwellen für
  die Wertung wurden bisher stillschweigend verworfen, wenn der Speicher voll war: die
  Anzeige sprang auf den alten Wert zurück, als hätte der Regler geklemmt. Dasselbe
  beim Wechsel des Spielerprofils auf der Startseite und in den Einstellungen und beim
  Drehen des Tisches im Baukasten. Jetzt erscheint eine Kurzmeldung mit dem Grund.
- **Dieselbe Kurzmeldung erscheint nicht mehrfach übereinander.** Ein Regler löst beim
  Ziehen viele Änderungen hintereinander aus; sonst hätte jede einzelne ihre eigene
  Meldung aufgestapelt.

## 0.6.2 – 23.11.2026

### Behoben
- **Eine Sicherung wird jetzt geprüft, bevor sie gespeichert wird.** Bisher ging
  ihr Inhalt ungeprüft in die Datenbank — anders als ein geteilter Stoß, der
  Feld für Feld geprüft wird. Eine beschädigte oder von Hand bearbeitete Datei
  konnte die App dadurch dauerhaft lahmlegen: die fehlerhaften Daten blieben
  gespeichert und brachten bei jedem Start dieselbe Ansicht zu Fall. Jetzt wird
  jeder Wert einzeln geprüft; Einträge ohne Kennung werden weggelassen, und die
  Meldung am Ende nennt, wie viele es waren.
- **Ein voller Speicher bleibt nicht mehr stumm.** „Speichern" im Baukasten sah
  aus wie nichts, wenn der Browser das Schreiben ablehnte — kein Hinweis, keine
  Meldung. Jetzt sagt eine Kurzmeldung, was los ist, und der Stoß bleibt offen,
  statt verloren zu gehen. Dasselbe beim Duplizieren, Löschen, Übernehmen eines
  geteilten Stoßes, bei Workouts, Spielerprofilen und der Sicherung.
- **„Trainieren" startet nicht mehr, wenn das Speichern scheitert.** Sonst liefe
  die Einheit auf einem Stand, den es nirgends gibt.
- **Die Trefferquote zeigt einen Strich, wo nichts einzulochen ist.** Bei Stößen
  ohne Objektball stand dort 0 %, was wie ein schlechtes Ergebnis aussah. In der
  Statistik über alle Stöße zählen solche Versuche gar nicht mehr mit; die
  Kratzerquote bleibt unverändert, denn ein Kratzer ist auch dort einer.

### Geändert
- Spielerprofile tragen kein leeres Erfolgsfeld mehr mit sich herum. Die Erfolge
  werden ohnehin aus der Trainingshistorie gerechnet und sind damit auch nach
  einem Import richtig.

## 0.6.1 – 23.11.2026

### Behoben
- **Ein Stoß ohne Objektball und ohne Zielzone gab für jeden Versuch die volle
  Punktzahl.** Weil es nichts einzulochen gab, zählte die Bewertung den Druck auf
  „Erfassen" als Treffer: zehn von zehn Punkten, 100 Prozent für eine ganze
  Einheit — und das Ergebnis landete im Profil des Spielers. Solche Stöße nimmt
  das Training jetzt gar nicht erst an und sagt, was fehlt: eine Zielzone oder ein
  Objektball. Im Workout lässt sich der betroffene Abschnitt überspringen, die
  übrigen laufen normal weiter.
- **Die Trefferquote zählte Übungen ohne Objektball als lauter Treffer.** Ein
  erfasster Versuch wird nicht mehr als eingelocht gemeldet. An den Punkten ändert
  das nichts — dort zählt die Lage des Weißen —, wohl aber an der Trefferquote in
  der Zusammenfassung, auf der Stoßseite und in der Statistik über alle Stöße.
- **„Als Bild" verlor die Ballnummern.** Das ausgegebene PNG holte Größe und
  Ausrichtung der Ziffern aus der Formatvorlage der Seite, die einem einzeln
  geladenen Bild nicht mitgegeben wird. Die Nummern standen dadurch riesig neben
  dem Ball oder ganz außerhalb des Bildes. Sie tragen ihre Maße jetzt selbst.
- **Eine verdrängte Rückfrage bleibt nicht mehr unbeantwortet.** Öffnete sich eine
  zweite Frage, während die erste noch offen war, wartete der Aufrufer der ersten
  für immer. Eine verdrängte Frage gilt jetzt als abgebrochen — also: nichts tun.

## 0.6.0 – 23.11.2026

### Neu
- **Der Weiße lässt sich wieder aufs Tuch setzen.** Im Baukasten gab es Werkzeuge
  für Objektball, Störball und Geisterball — nur nicht für den Weißen. Wer ihn
  gelöscht hatte, bekam ihn nicht zurück. Jetzt steht „◉ Weißer" in der Leiste.
  Solange schon einer liegt, ist das Werkzeug grau und sagt im Tooltip, dass man
  den vorhandenen zum Verschieben antippt und zieht.
- **Übungen ohne Weißen und Übungen ohne Objektball sind erlaubt.** Es gibt
  einfache Übungen, die aus einer einzigen Kugel bestehen — ein gerader Stoß, bei
  dem nur der Weiße läuft. Der Baukasten lässt das zu.

### Behoben
- **Eine Übung ohne Objektball war nicht zu bewerten.** Die Wertung hing immer am
  Einlochen: ohne Ball zum Einlochen gab es nie Punkte, und das Training bot
  „Eingelocht" und „Verfehlt" an, obwohl es nichts einzulochen gab. Bei solchen
  Übungen zählt jetzt allein, wo der Weiße liegen bleibt; der Knopf heißt
  „Erfassen", „Verfehlt" entfällt. „Kratzer" bleibt ein Fehlversuch.

## 0.5.1 – 19.11.2026

### Behoben
- **Drei „gerade" Übungen waren in Wahrheit Schnittbälle.** Bei *Stop-Shot
  lang*, *Rückzieher lang* und *Lange Gerade* lag der Weiße so weit hinter
  dem Ball, dass er rechnerisch neben dem Tisch landete — und an die Bande
  geschoben wurde. Aus dem angesagten geraden Ball wurde dabei ein Schnitt
  von 17 bis 29 Grad, und der Weiße klebte an der Bande. Die drei Übungen
  liegen jetzt auf der langen Diagonalen, wo ein gerader Stoß dieser Länge
  auch hinpasst.
- **Der Kick über eine Bande traf mit 12 statt 20 Grad.** Der Weiße wurde für
  den Kick einfach auf die andere Tischhälfte gespiegelt. Seine Lage wird
  jetzt rückwärts aus der Anspiellinie gerechnet: über die Bande kommt er im
  angesagten Winkel an.

### Neu
- **Die mitgelieferten Übungen werden jetzt geprüft.** Zwölf Prüfungen rechnen
  jede der 25 Übungen gegen die Tischgeometrie: kein Ball in der Bande, keine
  zwei Bälle ineinander, kein Weißer an der Bande festgeklemmt, Schnittwinkel
  wie angesagt, Bandenwege mit stimmendem Ein- und Ausfallswinkel, erreichbare
  Zielzonen. Genau so sind die beiden Fehler oben aufgefallen.

### Geändert
- Die Übungssammlung trägt Version 2. Die berichtigten Übungen kommen damit
  auch auf Geräte, die die App schon haben; als Favorit markierte Übungen
  bleiben markiert.

## 0.5.0 – 18.11.2026

### Behoben
- **Die Zurück-Taste verliert keine Arbeit mehr.** Baukasten, Training und
  Workout fragten nach, bevor man sie verließ — aber nur auf ihrem eigenen
  Knopf. Die Zurück-Taste des Browsers und die Wischbewegung von links auf dem
  iPad gingen daran vorbei: der angefangene Stoß und die schon erfassten
  Versuche waren still weg. Jetzt läuft jeder Weg hinaus in dieselbe
  Rückfrage.
- **Training und Workout warnen auch beim Neuladen.** Was der Baukasten seit
  0.4.7 kann, können die beiden Trainingsseiten jetzt ebenso: Wer die Seite
  mit erfassten Versuchen neu lädt oder schließt, wird vom Browser gefragt.

### Geändert
- Die Seitenverwaltung läuft jetzt über einen Daten-Router. Die Adressen
  bleiben dieselben, auch die gespeicherten und geteilten Links. Die App wird
  dadurch beim ersten Laden um rund 17 kB (gepackt) größer.

## 0.4.7 – 18.11.2026

### Behoben
- **Nicht gespeicherte Arbeit am Stoß geht beim Neuladen nicht mehr still
  verloren.** Die Rückfrage „Änderungen verwerfen?“ kam bisher nur, wer den
  Baukasten über den eigenen Knopf *← Stöße* verließ. Neu laden, den Tab oder
  das Fenster schließen ging daran vorbei — der angefangene Stoß war weg, ohne
  dass etwas gefragt wurde. Jetzt fragt der Browser in diesen Fällen nach,
  solange etwas Ungespeichertes offen ist.
  *Nicht erfasst:* die Zurück-Taste des Browsers und die Wischbewegung auf dem
  iPad. Dafür wäre ein Umbau der Seitenverwaltung nötig; das bleibt offen.

## 0.4.6 – 18.11.2026

### Behoben
- **„Als Datei“ schreibt jetzt eine Datei, die sich auch wieder einlesen lässt.**
  Bisher kam dabei die rohe interne Form eines Stoßes heraus. Weder
  *Geteilten Stoß übernehmen* noch *Sicherung einspielen* nahm sie an — die
  Datei war ein Weg, der nirgendwohin führte. Sie enthält jetzt denselben Code
  wie der Link, in einer Hülle, an der die App sie wiedererkennt.

### Neu
- **Datei wählen beim Übernehmen.** Unter *Geteilten Stoß übernehmen* steht
  neben *Lesen* ein Knopf **Datei wählen …**. Er liest eine Datei ein, die
  *Als Datei* beim Teilen geschrieben hat — ohne Umweg über Öffnen und
  Hineinkopieren.

### Geändert
- Wer einen einzelnen geteilten Stoß versehentlich unter *Sicherung
  einspielen* wählt, liest nicht mehr „Das ist keine Sicherung dieser App“,
  sondern erfährt, dass die Datei aus dieser App stammt und wo sie hingehört.

## 0.4.5 – 18.11.2026

### Behoben
- **Escape spielt eine Sicherung nicht mehr ein.** Die Frage „Vorhandene Daten
  ersetzen?“ hatte drei Antworten, aber nur zwei Knöpfe: „Abbrechen“ bedeutete
  in Wahrheit „Hinzufügen“. Wer die falsche Datei erwischt hatte und floh —
  mit Escape, einem Tipp neben den Dialog oder dem Abbrechen-Knopf —, spielte
  sie damit ein. Die Frage hat jetzt drei eigene Antworten: **Abbrechen**,
  **Hinzufügen**, **Ersetzen**. Jede Flucht bedeutet: nichts tun. Der Dateiname
  steht in der Frage, damit zu sehen ist, worum es geht.

## 0.4.4 – 18.11.2026

### Behoben
- **Der Zeitraum der Statistik wandert mit.** „7 Tage“ und „30 Tage“ standen
  ab dem Aufbau der Seite fest. Wer die Statistik offen liegen ließ und später
  wieder hinsah, bekam das Fenster von vorhin — über Mitternacht also das von
  gestern. Jetzt wird neu gerechnet, sobald die Seite wieder in den Blick kommt.

### Innen
- **Drei abgeleitete Werte leben nicht mehr als Zustand.** Der geteilte Stoß
  auf der Übernahmeseite, Link und Länge im Teilen-Dialog und das Zurücksetzen
  beim Stoßwechsel im Training folgen jetzt aus dem, was hereinkommt, statt
  nachträglich gesetzt zu werden. An der Bedienung ändert sich nichts. Nebenbei
  kann ein spät eintreffender QR-Code nicht mehr zum vorigen Link gehören.

## 0.4.3 – 18.11.2026

### Behoben
- **Die Eingabetaste löst eine Frage nicht mehr zweimal aus.** Wer eine
  Eingabefrage mit Enter bestätigte — Anzahl der Versuche, Spielername,
  Name eines Workouts —, bekam die Antwort übernommen und dieselbe Frage
  gleich noch einmal vorgesetzt: die Taste wirkte nach dem Schließen auf dem
  Knopf weiter, der die Frage geöffnet hatte. Mit der Maus trat das nie auf.

## 0.4.2 – 18.11.2026

### Behoben
- **„Frei“ fragt noch einmal, statt eine Zahl zu erraten.** Wer bei „Wie viele
  Versuche?“ etwas eintippte, das keine Zahl ist, bekam wortlos eine Einheit
  mit einem einzigen Versuch. Jetzt steht der erlaubte Bereich in der Frage,
  und bei einer unlesbaren Eingabe wird sie wiederholt — mit dem, was schon
  dasteht, zum Berichtigen.

### Innen
- **Eine statische Prüfung kommt dazu: `npm run lint`.** Sie findet, was der
  Typprüfer nicht sehen kann — unvollständige Abhängigkeitslisten, Hooks an
  der falschen Stelle, übrig gebliebene Zuweisungen. Sechs Stellen im
  vorhandenen Quelltext verstoßen bewusst gegen eine Regel; jede trägt die
  Ausnahme mit Begründung an Ort und Stelle.

## 0.4.1 – 18.11.2026

### Behoben
- **Eine von Hand geänderte Adresse kann das Training nicht mehr lahmlegen.**
  `?attempts=1000000000` ließ den Tab am Speicher sterben, `?attempts=-5`
  zeigte eine Einheit, die fertig war, bevor der erste Versuch erfasst werden
  konnte, und eine erfundene Form stand hinterher in der gespeicherten Einheit.
  Beide Angaben werden jetzt geprüft: die Anzahl bleibt zwischen 1 und 200,
  eine unbekannte Form gilt als „Standard“.

### Innen
- **Die Bauwerkzeuge sind auf dem aktuellen Stand** — Vite 8, Vitest 5 und die
  beiden Zusätze dazu. Das räumt die Hälfte der gemeldeten Schwachstellen im
  Werkzeugkasten ab, darunter beide kritischen; der Rest hängt an einer
  Bibliothek, für die es noch keine fehlerfreie Fassung gibt. An der App ändert
  sich nichts: Der Bau liefert dieselben Dateien, und alte Geräte bekommen
  weiterhin die ältere Schreibweise. Gebraucht wird jetzt Node 22.12 oder neuer.

## 0.4.0 – 17.11.2026

### Geändert
- **Die App startet leichter.** Bisher lud der erste Aufruf alles auf einmal,
  auch den Shot Builder und den Teilen-Dialog. Beides kommt jetzt erst beim
  Öffnen nach. Der erste Aufruf überträgt 120 statt 147 Kilobyte; der Builder
  lädt dann 8 Kilobyte nach. Offline bleibt alles verfügbar — der Vorrat des
  Browsers enthält weiterhin jeden Teil.

### Behoben
- **Fehlermeldungen beim Speichern sind auf Deutsch.** Statt „Nicht
  gespeichert: DatabaseClosedError Database has been closed“ steht dort jetzt,
  was los ist und was zu tun ist. Betroffen sind das Training, das Workout,
  das Einspielen einer Sicherung und die Seite, die beim Start erscheint, wenn
  der Browser keinen Speicher zulässt. Ein unbekannter Fehler behält seinen
  technischen Text — der nennt wenigstens die Ursache.

## 0.3.6 – 17.11.2026

### Behoben
- **Auf schmalen Telefonen lässt sich die Seite nicht mehr seitlich
  verschieben.** Die Leiste am unteren Rand war breiter als das Fenster und
  schob die ganze Seite mit. Auf einem 375 Punkte breiten Gerät passt sie
  jetzt vollständig; auf noch schmaleren rollt nur noch die Leiste selbst.

### Innen
- Ein Kommentar verwies auf eine Regel eines Linters, den es im Projekt nicht
  gibt. Der erklärende Text bleibt, die Anweisung ist weg.
- `jsdom` stand unbenutzt in den Entwicklungsabhängigkeiten und ist gestrichen.

## 0.3.5 – 17.11.2026

### Behoben
- **Einstellungen gehen nicht mehr verloren, wenn sie schnell hintereinander
  geändert werden.** Beim Ziehen eines Schiebereglers lösen viele Änderungen
  kurz nacheinander aus; sie lasen denselben Ausgangsstand und überschrieben
  sich gegenseitig. Nachgemessen gingen von sieben gleichzeitigen Änderungen
  sechs verloren, jetzt keine.
- **Das Fähigkeitsprofil zeigt alle Beschriftungen vollständig.** Sie lagen
  auf dem äußersten Ring des Netzes und fünf von vierzehn waren am Rand
  abgeschnitten („Schnittb“, „Dünner Schni“). Jetzt stehen sie außerhalb des
  Netzes und vollständig im Bild; auf schmalen Geräten verkleinert sich das
  Bild mit.

## 0.3.4 – 17.11.2026

### Behoben
- **„1 erfasste Versuche“ heißt jetzt „1 erfasster Versuch“.** Zahlwörter
  bekommen die richtige Zahlform: in den Abbruchfragen von Training und
  Workout, in der Meldung nach dem Einspielen einer Sicherung, in der
  Workout-Liste und über der Zusammenfassung einer Einheit.

## 0.3.3 – 17.11.2026

### Geändert
- **Der Entwicklungsserver hört nur noch auf diesem Rechner.** Bisher war er
  für jedes Gerät im WLAN erreichbar, und die bekannten Pfadlücken des
  Entwicklungsservers standen damit offen. Für die Probe auf dem Tablet:
  `npm run dev -- --host`. Die veröffentlichte App war davon nie betroffen.

### Behoben
- **Die letzte Schwachstelle in der ausgelieferten App ist weg.**
  react-router hatte zwei offene Meldungen; die Fassung 7 behebt beide.
  An der Bedienung ändert sich nichts.

## 0.3.2 – 17.11.2026

### Behoben
- **Eine beschädigte Sicherung wird abgewiesen, statt halb eingespielt zu
  werden.** Geprüft wurde bisher nur die Liste der Stöße. War ein anderer
  Teil der Datei verdorben, brach das Einspielen mitten im Lauf mit einer
  unverständlichen Meldung ab. Jetzt wird die ganze Datei geprüft, bevor
  etwas geschrieben wird, und die Meldung sagt, welcher Teil nicht stimmt
  und dass nichts eingespielt wurde. Ältere Sicherungen ohne Spieler,
  Einheiten oder Workouts bleiben einspielbar.
- **„Zurücksetzen“ setzt die Zielzone wirklich zurück.** Der Dialog
  versprach sie, die Zone blieb aber stehen, wo sie war. Ein reiner
  Lochstoß bekommt dabei weiterhin keine Zone.

## 0.3.1 – 17.11.2026

### Behoben
- **Favoriten überleben das Wiederherstellen.** „Mitgelieferte Stöße
  wiederherstellen“ setzte die Favoritenmarkierung zurück. Der Dialog sagt
  jetzt außerdem offen, was dabei wirklich verloren geht: eigene Änderungen an
  mitgelieferten Stößen, nicht aber die Favoriten.
- **„Duplizieren“ verliert die Änderungen des Originals nicht mehr.** Wer
  einen Stoß bearbeitete und dann duplizierte, bekam die Änderungen in der
  Kopie — das Original fiel still auf seinen alten Stand zurück. Es wird jetzt
  vorher gespeichert.
- **Erfolge zählen nach dem Kalender statt nach Weltzeit.** Eine Einheit nach
  Mitternacht zählte zum Vortag. Dadurch rissen Trainingsreihen oder
  verschmolzen zu einer, und „100 Versuche an einem Tag“ konnte sich durch
  eine lange Nacht fälschlich freischalten.

## 0.3.0 – 17.11.2026

### Neu
- Die Version ist sichtbar: unten in den Einstellungen und auf der Fehlerseite.
  Nach einer Veröffentlichung liefert der Service Worker beim ersten Laden noch
  die alte Fassung aus — daran ist zu erkennen, welche gerade im Browser liegt.
- Dieses Änderungsverzeichnis.

### Behoben
- **Geteilte Links werden geprüft, bevor sie in die App dürfen.** Ein
  mutwillig gebauter Link konnte die Anzeige zum Absturz bringen oder einen
  Stoß mit unsinnigen Werten hinterlassen, der die Bewertung verfälscht.
  Jetzt wird jeder Wert einzeln geprüft: unbekannte Angaben fallen weg,
  Zahlen bleiben in ihren Grenzen, Texte und Listen werden gekürzt. Ehrlich
  geteilte Stöße kommen unverändert an.
- **Ein Link kann die App nicht mehr lahmlegen.** Ein kurzer Link konnte sich
  beim Entpacken auf Hunderte Megabyte aufblähen und den Browser einfrieren.
  Zu große Nutzlasten werden jetzt abgewiesen, bevor etwas entpackt wird.
- **Eine Trainingseinheit geht nicht mehr verloren, wenn das Speichern
  scheitert.** Bisher blieben nach einem Fehlschlag alle drei Ergebnisknöpfe
  grau, ohne Meldung — die erfassten Versuche waren weg. Jetzt erscheint eine
  Meldung, der letzte Versuch wird zurückgenommen, und ein zweiter Druck
  speichert.

## 0.2.0 – 28.10.2026

### Geändert
- **Eine Farbe, eine Bedeutung.** „Kratzer“ ist orange statt rot, denn er
  löscht nichts; Rot bleibt dem Löschen vorbehalten. Bernstein trägt nur noch
  die eine Hauptaktion je Abschnitt.
- **Ein Wort, eine Sache.** „Schnitt“ hieß Winkel und Mittelwert zugleich,
  „Bandenball“ Stoßart und Fähigkeit, die Startseite an drei Stellen anders.
  Jetzt: Schnittwinkel und Mittel, Bandenspiel und Ball an der Bande, Start.
  Dazu Einheit statt Session, Tempo statt Geschwindigkeit, Gesamtniveau statt
  Gesamtrating, Als Bild und Als Datei statt PNG und JSON.
- **Anzeigetexte in echtem Deutsch**, mit Umlauten. Bereits gespeicherte
  mitgelieferte Stöße werden beim Start nachgezogen — eigene Umbenennungen
  und Favoriten bleiben.
- **Gefährliche Knöpfe stehen abgesetzt**, nicht mehr in einer Reihe mit
  harmlosen. Im Builder entfernt „Entfernen“ das Markierte und „Stoß löschen“
  den ganzen Stoß; vorher hieß beides „Löschen“.
- Gesperrte Knöpfe nennen ihren Grund sichtbar.

### Behoben
- Die Werkzeugleiste des Builders lief über; das letzte Werkzeug war nur durch
  Scrollen erreichbar. Jetzt passen alle neun.

## 0.1.1 – 09.10.2026

### Behoben
- Dialoge sind native `dialog`-Elemente: Der Fokus bleibt im Dialog, Escape
  schließt, und Enter löscht nie ungefragt.
- Im Builder ruhen die Tastenkürzel, solange ein Dialog offen ist — vorher
  konnte Entf hinter einer Rückfrage den gewählten Ball entfernen.

## 0.1.0 – 06.09.2026

Erste Fassung.

- Shot Builder: Bälle, Wege, Zieltasche und Zielzone auf einem 9-Fuß-Tisch,
  mit Rückgängig und Spiegeln.
- Training: Einheiten erfassen, Versuche bewerten, Ruheposition des Weißen
  aufnehmen.
- Auswertung: Verlauf je Stoß, Fähigkeitsprofil, Trainingsvorschläge, Erfolge.
- Workouts: mehrere Stöße am Stück.
- Teilen: ein Stoß steckt vollständig im Link, dazu QR-Code und Bild-Export.
- Alles bleibt auf dem Gerät (IndexedDB), Sicherung als Datei.
- Veröffentlichung über GitHub Pages, nutzbar als installierbare Web-App.

---

Die Stände vor 0.3.0 sind nachträglich aus der Versionsgeschichte zugeordnet;
gezählt wurde damals noch nicht.
