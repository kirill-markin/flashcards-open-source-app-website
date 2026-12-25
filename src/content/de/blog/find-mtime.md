---
title: "Was +1 und -1 bei find -mtime bedeuten"
description: "Zählt GNU find bei -mtime volle 24 Stunden oder Kalendertage? Übe den Unterschied an sieben Dateien. Zu jeder der vier Fragen gibt es eine Lösung mit Erklärung."
date: "2026-09-25"
image: "/blog/find-mtime.png"
keywords:
  - "find -mtime"
  - "find -mtime +1"
  - "find -mtime -1"
  - "gestern geänderte Dateien finden"
  - "Beispiele für Zeitfilter in GNU find"
---

Du hast eine Datei zuletzt vor 30 Stunden geändert. Mit `find -mtime +1` findest du sie **nicht**, mit `-mtime 1` schon. An diesem kleinen Pluszeichen kann es liegen, wenn dein Befehl plausibel aussieht und trotzdem genau die Dateien auslässt, die du suchst.

Zähle zuerst, wie viele volle Tage seit der letzten Änderung vergangen sind. Ein Tag dauert hier genau 24 Stunden. Erst dann vergleichst du das Ergebnis mit der Zahl hinter `-mtime`. Wie GNU find dabei rundet, steht im [GNU-Handbuch](https://www.gnu.org/software/findutils/manual/html_node/Age-Ranges.html). An sieben Dateien kannst du selbst nachvollziehen, welchen Unterschied das macht.

Die Beispiele gelten für **GNU find** und setzen voraus, dass die letzte Änderung in der Vergangenheit liegt. Alle Befehle geben die Treffer mit `-print` aus. Die Daten für die Übung sind frei gewählt und stammen aus keinem Testlauf.

![Ein Erntehelfer legt auf einer Obstplantage einen Apfel in einen teilweise gefüllten Korb. Daneben stehen zwei volle Körbe.](/blog/find-mtime.png)

## Wie viele volle Tage sind vergangen?

Ohne `-daystart` teilst du die Zahl der Stunden seit der letzten Änderung durch 24 und rundest ab. Nach 30 Stunden ist also ein voller Tag vergangen, nach 50 Stunden sind es zwei.

Beim [Zahlenvergleich in GNU find](https://man7.org/linux/man-pages/man1/find.1.html) kommt es auf das Vorzeichen an. Ohne Vorzeichen muss die Zahl der vollen Tage genau deinem Wert entsprechen. Bei `+` muss sie größer sein, bei `-` kleiner.

| Test in GNU find | Volle Tage seit der letzten Änderung (Beispiele in Stunden) |
| --- | --- |
| `-mtime 0` | 0 volle Tage (12 oder 23 Stunden) |
| `-mtime -1` | Weniger als 1 voller Tag (12 oder 23 Stunden) |
| `-mtime 1` | 1 voller Tag (25 oder 47 Stunden) |
| `-mtime +0` | Mehr als 0 volle Tage (25, 47 oder 49 Stunden) |
| `-mtime +1` | Mehr als 1 voller Tag (49 oder 72 Stunden) |

Deshalb liegt die Grenze für `-mtime +30` erst bei **31 vollen Tagen**. Nach 30 Tagen und 12 Stunden sind immer noch genau 30 volle Tage vergangen.

Ob eine Datei genau auf der Grenze noch dazugehört, verrät dir diese Rechenregel aus dem Handbuch allerdings nicht. In findutils 4.11.0 ist der Vergleich „älter als“ zum Beispiel strikt. Ein Zeitstempel genau auf der Grenze zählt also nicht mit. Das siehst du in [`find/pred.c` im GNU-Quellarchiv](https://ftp.gnu.org/gnu/findutils/findutils-4.11.0.tar.xz). Wenn es darauf ankommt, vergleiche die Zeitstempel direkt und entscheide, welche Grenzen du einschließen willst. In der Übung liegen die Zeitstempel mindestens eine Minute von den Grenzen entfernt.

Mit diesem Befehl listest du die regulären Dateien unter `./notes` auf, die in den letzten rund 24 Stunden geändert wurden.

```bash
find ./notes -type f -mtime -1 -print
```

Der Test `-type f` wählt reguläre Dateien aus. Mit `-mtime` prüfst du, wann sich der Dateiinhalt zuletzt geändert hat. Das Erstellungsdatum spielt dabei keine Rolle.

## Welche Dateien gibt der Befehl aus?

Stell dir vor, du startest jeden Befehl am **25. September 2026 um genau 12:00:00 Uhr UTC**. Unter `./notes` liegen die sieben regulären Dateien aus der Tabelle. Während der Übung ändert sich nichts.

| Datei | Letzte Änderung (UTC) | Zeit bis zum Start des Befehls |
| --- | --- | --- |
| A.txt | 25. September, 00:01 Uhr | 11 Stunden, 59 Minuten |
| B.txt | 24. September, 18:00 Uhr | 18 Stunden |
| C.txt | 24. September, 12:01 Uhr | 23 Stunden, 59 Minuten |
| D.txt | 24. September, 11:59 Uhr | 24 Stunden, 1 Minute |
| E.txt | 24. September, 00:01 Uhr | 35 Stunden, 59 Minuten |
| F.txt | 23. September, 12:01 Uhr | 47 Stunden, 59 Minuten |
| G.txt | 23. September, 11:59 Uhr | 48 Stunden, 1 Minute |

Nimm den Befehl von oben und tausche für jede Frage den Zeitfilter aus. Schreib die Buchstaben der Treffer auf, bevor du die Lösungen liest. Die Reihenfolge der Ausgabe ist egal.

1. Welche Dateien findest du mit `-mtime -1`?
2. Welche mit `-mtime 1`?
3. Welche mit `-mtime +1`?
4. Welcher Test prüft, ob die Zahl der vollen Tage größer als 0 ist? Welche Dateien findest du damit?

### Lösungen

1. **A, B, C.** Seit der letzten Änderung sind noch keine 24 Stunden vergangen. Bei D ist der erste volle Tag schon um.
2. **D, E, F.** Bei allen dreien ist ein voller Tag vergangen, aber noch kein zweiter. Die `1` steht also für einen ganzen Zeitraum.
3. **Nur G.** Bei G sind zwei volle Tage vergangen. Bei F fehlt noch eine Minute, bis die 48 Stunden voll sind. GNU find zählt also erst einen vollen Tag, und 1 ist nicht größer als 1.
4. **Mit `-mtime +0` findest du D, E, F und G.** Bei jeder dieser Dateien sind mindestens 24 Stunden vergangen.

Falls du bei Frage drei danebenlagst, schau dir F und G noch einmal an. Versuch zu erklären, warum nur G den Test besteht. Das hilft dir mehr, als dir einfach „älter als ein Tag“ zu merken.

## Für „gestern“ zählt der Kalendertag

In unserem Beispiel ist es Mittag. Die letzte Änderung an B war gestern, liegt aber erst 18 Stunden zurück. Mit `-mtime 1` allein findest du B also nicht.

Das GNU-Handbuch zeigt, wie du Dateien findest, die gestern geändert wurden. Setze dafür `-daystart` **vor** den Zeitfilter.

```bash
TZ=UTC find ./notes -daystart -type f -mtime 1 -print
```

Mit der [Option `-daystart`](https://www.gnu.org/software/findutils/manual/html_node/Age-Ranges.html) beziehen sich alle nachfolgenden Zeitfilter auf Mitternacht. `TZ=UTC` legt dafür UTC als Zeitzone fest. Die Uhr läuft weiter. In unserem Beispiel findest du **B, C, D und E**. Setzt du `-daystart` erst hinter `-mtime 1`, wirkt es sich auf diesen Test nicht aus.

Bei Zeitstempeln genau um Mitternacht musst du aufpassen. In findutils 4.11.0 beginnt das Zeitfenster **gestern nach 00:00 Uhr und reicht bis einschließlich heute um 00:00 Uhr**. Das liegt daran, wie GNU find `-daystart` in [`find/parser.c` im GNU-Quellarchiv](https://ftp.gnu.org/gnu/findutils/findutils-4.11.0.tar.xz) auswertet und die Zeitstempel vergleicht.

Beim gestrigen Kalendertag ist es an beiden Grenzen umgekehrt. Gestern um 00:00 Uhr zählt dazu, heute um 00:00 Uhr schon nicht mehr. Keine der sieben Dateien wurde genau um Mitternacht geändert.

## Mit Zeitstempeln siehst du beide Grenzen im Befehl

Du kannst die beiden Zeitstempel auch direkt angeben.

```bash
find ./notes -type f \
  -newermt '2026-09-24 00:00:00 UTC' \
  ! -newermt '2026-09-25 00:00:00 UTC' -print
```

Der Zeitraum beginnt **nach dem ersten Zeitstempel und schließt den zweiten noch ein**. Das entspricht dem Intervall `(lower, upper]`. Laut [GNU-Handbuch zum Vergleich von Zeitstempeln](https://www.gnu.org/software/findutils/manual/html_node/Comparing-Timestamps.html) liefert der Test „neuer als“ bei gleichen Zeitstempeln keinen Treffer. Kehrst du den Test mit `!` um, zählt Gleichheit mit.

Aus unserer Tabelle liefert der Befehl **B, C, D und E**. Stell dir jetzt zwei weitere Dateien vor. Die eine wurde am 24. September um genau 00:00:00 Uhr UTC geändert, die andere am 25. September um genau 00:00:00 Uhr UTC. Welche findet der Befehl?

**Nur die Datei vom 25. September.** Der Zeitstempel der Datei vom 24. September entspricht genau der unteren Grenze. Damit besteht sie den Test `-newermt` nicht. Die Datei vom 25. September liegt genau auf der oberen Grenze und besteht deshalb den Test `! -newermt`. Auch wenn im Befehl das gestrige und das heutige Datum stehen, brauchst du für den gestrigen Kalendertag das Intervall `[lower, upper)`.

## Mach aus deinen Fehlern Karteikarten

Schreib die Aufgabe auf die Vorderseite und eine kurze Erklärung auf die Rückseite.

| Vorderseite | Rückseite |
| --- | --- |
| Findet GNU find mit `-mtime +1` ohne `-daystart` eine Datei, die vor 30 Stunden geändert wurde? | Nein. Es ist erst ein voller Tag vergangen. Für `+1` muss die Zahl der vollen Tage größer als 1 sein. |
| Findest du B in der Übung mit `-mtime 1` allein? Begründe deine Antwort. | Nein. Seit gestern um 18:00 Uhr sind erst 18 Stunden vergangen. Das sind 0 volle Tage. |
| Erfasst `-newermt LOWER ! -newermt UPPER` eine Datei mit einem Zeitstempel von genau `LOWER`? | Nein. Beim Intervall `(LOWER, UPPER]` ist die untere Grenze ausgeschlossen und die obere eingeschlossen. |

Die [100 englischsprachigen Karteikarten zur Linux-Befehlszeile](/de/catalog/packages/linux-command-line-flashcards/) behandeln die Linux-Grundlagen. Der Stapel ist nicht speziell auf diese Übung zugeschnitten. Die Zeitfilter kannst du mit [40 englischsprachigen Karteikarten zu GNU find](/de/catalog/packages/gnu-find-mtime-time-window-flashcards/) üben. Ergänze eigene Karten für die Grenzfälle, bei denen du falschlagst. Probiere die Befehle dann in einem kleinen Verzeichnis aus, bei dem du weißt, wann die Dateien zuletzt geändert wurden.
