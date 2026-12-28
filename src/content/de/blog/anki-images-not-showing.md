---
title: "Anki zeigt Bilder nicht an? So findest du heraus, wo sie fehlen"
description: "Prüfe deine Anki-Karte am Computer, auf AnkiWeb und am Handy. Läuft die Synchronisierung noch, fehlt die Datei oder stimmt die Groß- und Kleinschreibung nicht?"
date: "2026-09-23"
image: "/blog/anki-images-not-showing.png"
keywords:
  - "Anki Bilder werden nicht angezeigt"
  - "Anki fehlende Medien"
  - "AnkiMobile synchronisiert Bilder nicht"
  - "Anki Medien überprüfen"
---

Auf dem Handy kannst du die Frage und die Antwort schon lesen, aber das Bild fehlt. Vielleicht lädt Anki die Medien noch herunter. Es kann aber auch sein, dass die Bilddatei verloren gegangen ist, von Anfang an gefehlt hat oder unter einem etwas anderen Namen gespeichert ist.

**Nimm dir eine einzige Karte vor, auf der das Bild fehlt. Prüfe sie zuerst am Computer, dann auf AnkiWeb und zuletzt auf dem Gerät, auf dem du lernen willst.** So grenzt du den Fehler ein und musst nicht immer wieder alles synchronisieren.

Diese Anleitung stützt sich auf die offizielle Anki-Dokumentation (geprüft am 23. September 2026). Das Beispiel weiter unten veranschaulicht den Ablauf und beruht auf keinem Praxistest.

![Eine Servicekraft prüft ein fertiges Gericht an der Durchreiche. Auf dem gedeckten Tisch im Café steht noch kein Essen.](/blog/anki-images-not-showing.png)

## Wo fehlt das Bild zum ersten Mal?

Such dir eine Karte aus, die du an der Frage wiedererkennst. Auf dem Ausgangsgerät hast du die Karte erstellt oder importiert, auf dem Zielgerät möchtest du jetzt lernen. Verwende auf beiden dasselbe AnkiWeb-Konto.

Sind die Bilder verschwunden, nachdem du Dateien gelöscht oder aufgeräumt hast? Sichere die Bilder, die du noch hast, bevor du erneut synchronisierst. Exportiere dazu auf einem Computer, auf dem die Bilder noch zu sehen sind, ein **Anki-Sammlungspaket (.colpkg)**. Aktiviere beim Export **Einschließlich Medien** und bewahre das Paket sicher auf. Wie im [Anki-Handbuch](https://docs.ankiweb.net/backups.html) beschrieben, enthalten die automatischen Sicherungen von Anki keine Bilder. In unserer [Anleitung zu Backups](/de/blog/how-to-back-up-flashcards/) erfährst du, wie du deine Lernkarten regelmäßig sicherst.

Die Tabelle hilft dir bei der Entscheidung, wo du weitersuchst. Die genaue Ursache lässt sich aus einer einzelnen Beobachtung noch nicht ableiten.

| Was du auf der Karte siehst | Mögliche Fehlerquelle | Was du zuerst prüfen kannst |
| --- | --- | --- |
| Das Bild fehlt schon auf dem Computer | Originaldatei oder Verweis auf der Karte | Wähle „Medien überprüfen“ und sieh dir die Datei an, die Anki meldet. |
| Auf dem Computer siehst du das Bild, auf AnkiWeb fehlt es | Upload vom Computer oder ein Verweis, der nur auf dem Computer funktioniert | Warte, bis der Computer alle Medien synchronisiert hat. Fehlt das Bild weiterhin, vergleiche die Dateinamen. Achte auch auf Groß- und Kleinschreibung. |
| Auf AnkiWeb siehst du das Bild, auf dem Handy fehlt es | Download oder Anzeige auf dem Handy | Warte, bis das Handy alle Medien synchronisiert hat, und öffne die Karte erneut. |
| Auf vielen Karten erscheint dieselbe Warnung zu einem Bild | Gemeinsame Kartenvorlage | Suche in der Vorlage nach dem Dateinamen, bevor du einzelne Notizen änderst. |

Warte also, bis der Computer alle Medien hochgeladen hat, bevor du den Download auf dem Handy prüfst. So empfiehlt es die [AnkiMobile-Anleitung zur Synchronisierung](https://docs.ankimobile.net/syncing.html). Sie rät auch dazu, die gemeinsame Vorlage zu prüfen, wenn auf mehreren Karten dieselbe Warnung zu einem Bild erscheint.

## Warte, bis auch die Medien synchronisiert sind

Klicke in Anki am Computer auf das Synchronisierungssymbol, solange es sich dreht. In AnkiMobile tippst du darauf. Dann siehst du, wie weit die Übertragung ist. Warte, bis Anki meldet, dass die **Mediensynchronisierung abgeschlossen** ist. Fehlen die Bilder weiterhin, prüfe in jeder beteiligten App, ob die Synchronisierung von Bildern und Ton aktiviert ist. Diese Schritte findest du in den [Anki-FAQ zur Mediensynchronisierung](https://faqs.ankiweb.net/media-files-may-take-time-to-sync.html).

Wenn AnkiMobile auf deinem iPhone oder iPad keine Bilder synchronisiert, lass die Fortschrittsanzeige für die Medien geöffnet. Sobald du zu einer anderen App wechselst oder den Bildschirm ausschaltest, unterbrichst du die Übertragung. Ändern sich die angezeigten Zahlen längere Zeit nicht, empfehlen die FAQ, die Synchronisierung abzubrechen und neu zu starten.

Die Abschlussmeldung bestätigt nur, dass die Übertragung beendet ist. Fehlt die Datei schon auf dem Gerät, von dem die Karte stammt, musst du sie wiederherstellen oder neu beschaffen.

## Was Anki mit „Medien überprüfen“ findet

Wähle in Anki am Computer **Extras → Medien überprüfen**. Achte im Ergebnis auf zwei Arten von Dateien.

- Eine Datei gilt als **fehlend**, wenn eine Notiz auf sie verweist, sie aber nicht im Medienordner liegt.
- Eine Datei gilt als **ungenutzt**, wenn sie im Medienordner liegt und Anki bei der Prüfung keine Notiz gefunden hat, die sie verwendet.

Wie im [Anki-Handbuch zu Medien](https://docs.ankiweb.net/media.html) beschrieben, prüft Anki die Kartenvorlagen dabei nicht. Kläre deshalb vor dem Löschen, wofür eine scheinbar ungenutzte Datei gebraucht wird.

Auch wenn Anki keine fehlenden Dateien meldet, kann auf einer Karte ein Bild fehlen. Kartenvorlagen und Bilder auf externen Servern musst du gesondert prüfen.

## Ein Beispiel vom Computer bis zum Handy

Angenommen, auf einer Biologiekarte fehlt die Abbildung `leaf-cross-section.jpg`. Die Frage kannst du auf deinem iPhone lesen. Diese drei Schritte kannst du auch mit deiner eigenen Datei durchgehen.

1. Öffne die Karte **am Computer**. Fehlt das Bild schon hier, prüfe die Datei wie unten beschrieben. Andernfalls warte, bis Anki alle Medien synchronisiert hat, und notiere das Ergebnis.
2. Öffne dieselbe Karte **auf AnkiWeb**. Fehlt das Bild dort, prüfe zuerst den Upload vom Computer und den Dateinamen. Siehst du die Abbildung, weißt du, dass die Karte das Bild auch im Web anzeigen kann. Mach dann mit dem Handy weiter.
3. Starte die Synchronisierung **auf dem Handy**, sobald der Computer fertig ist. Öffne die Karte erneut, wenn auch auf dem Handy alle Medien synchronisiert sind.

Erscheint das Bild bei Schritt drei, war der Download womöglich noch nicht fertig. Fehlt es weiterhin, kannst du das Problem jetzt genau beschreiben.

> „Auf dem Computer und auf AnkiWeb sehe ich `leaf-cross-section.jpg`. AnkiMobile meldet, dass die Mediensynchronisierung abgeschlossen ist, zeigt das Bild aber nicht an.“

Damit lässt sich der Fehler viel leichter eingrenzen als mit „Mein Stapel ist kaputt“.

## Stimmt der Dateiname bis auf den letzten Buchstaben?

Wenn das Bild nach der Synchronisierung nur am Computer zu sehen ist, prüfe den Verweis auf die Datei. Wähle dazu im Anki-Editor am Computer das betroffene Feld aus. Öffne über das Menü des Feldes den **HTML-Editor** und suche nach dem Attribut `src` des Bildes. Der Eintrag könnte so aussehen.

```html
<img src="leaf-cross-section.jpg">
```

Vergleiche den Namen mit dem der Datei im Medienordner deiner Sammlung. Achte auch bei der Dateiendung auf Groß- und Kleinschreibung. Heißt die Datei etwa `leaf-cross-section.JPG`, kann dein Computer das Bild trotzdem anzeigen, wenn er bei Dateinamen Groß- und Kleinbuchstaben gleich behandelt. Auf AnkiWeb kann das Bild dann fehlen. Die [Anki-FAQ zu fehlenden Bildern](https://faqs.ankiweb.net/sounds-or-images-are-not-appearing-on-ankiweb-or-the-mobile-clients.html) erklären diesen Fall. Dort findest du auch einen Link zu den Speicherorten des Medienordners.

Passe den Verweis so an, dass er genau mit dem Dateinamen übereinstimmt. Synchronisiere erneut und prüfe die Karte noch einmal am Computer, auf AnkiWeb und am Handy. Probier das erst an einer Notiz aus, bevor du den Verweis an mehreren Stellen ersetzt.

Kodierte Zeichen sind übrigens nicht automatisch ein Fehler. Das [Anki-Handbuch zu Medien](https://docs.ankiweb.net/media.html) erklärt, warum Leerzeichen und Prozentzeichen in HTML anders aussehen können.

## Wenn die Datei schon auf dem Ausgangsgerät fehlt

Bei einem eigenen Bild lohnt sich die Suche nach dem ursprünglichen Anhang, einem Export mit Medien oder einer Sicherung deines Computers, die den Medienordner enthält. Hast du die Datei über „Medien überprüfen“ gelöscht, sieh dort nach, ob du sie wiederherstellen kannst. Leere vorher keinen Papierkorb. Sobald du das Bild wieder hast, füge es über den Anki-Editor hinzu und prüfe, ob es auf der betroffenen Karte erscheint. Das [Anki-Handbuch zu Medien](https://docs.ankiweb.net/media.html) beschreibt, wie du Dateien hinzufügst und gelöschte Medien wiederherstellst.

Hast du den Stapel heruntergeladen, lies noch einmal die Hinweise zum Download. Manche Autoren bieten die Medien separat an oder lassen sie ganz weg. Auf AnkiWeb siehst du auf der Seite des jeweiligen Stapels, wie viele Mediendateien er enthält. Stammt dein Stapel aus einer anderen Quelle, bitte die Person, die ihn geteilt hat, um die fehlende Datei. Das empfehlen die [Anki-FAQ zu geteilten Stapeln](https://faqs.ankiweb.net/a-shared-deck-is-not-showing-images-or-playing-audio.html).

Sobald Anki die betroffenen Karten wieder richtig anzeigt, geh die [Checkliste fürs Offline-Lernen](/de/blog/does-anki-work-offline/) auf dem Gerät durch, das du mitnimmst. Entscheidend ist, dass du das Bild beim Wiederholen auf genau diesem Gerät siehst.
