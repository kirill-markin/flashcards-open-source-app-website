---
title: "Einen gelöschten Anki-Stapel gezielt wiederherstellen"
description: "Hole einen gelöschten Anki-Stapel aus einem Backup im separaten Profil zurück. Behalte den neueren Stand anderer Stapel und prüfe Lernfortschritt, Medien und Sync."
date: "2026-09-30"
image: "/blog/recover-deleted-anki-deck.png"
keywords:
  - "gelöschten Anki-Stapel wiederherstellen"
  - "Anki-Stapel aus Backup wiederherstellen"
  - "Anki gelöschter Stapel"
  - "Anki-Stapel wiederherstellen und Lernfortschritt behalten"
---

Du hast einen Anki-Stapel gelöscht und danach den Vormittag lang Karten aus einem anderen Stapel wiederholt. Im Backup von gestern ist der fehlende Stapel noch da. Spielst du die ganze Sicherung in dein gewohntes Profil ein, verlierst du auch die Wiederholungen von heute Morgen.

Öffne die alte Sammlung in einem **separaten Profil in Anki Desktop** und lass dieses Profil von AnkiWeb getrennt. Exportiere gezielt den fehlenden Stapel mit seiner Wiederholungsplanung als APKG. Dieses Paket importierst du in deine aktuelle Sammlung.

Die Anleitung gilt für Anki Desktop ab Version 23.10. Das Beispiel ist fiktiv. Die Schritte beruhen auf der Anki-Dokumentation, geprüft am 30. September 2026. Ein Praxistest fand nicht statt.

![Eine Person setzt eine aufbewahrte blaue Fliese in die Lücke eines Mosaiks im Innenhof ein. Die umliegenden Fliesen sind intakt.](/blog/recover-deleted-anki-deck.png)

## Sichere zuerst den aktuellen Stand

Suche in der **Kartenverwaltung** ohne Stapelfilter nach einer auffälligen Formulierung aus dem fehlenden Stapel. Wenn du die Karten findest, prüfe, wo sie liegen. Fehlen sie nur in der heutigen Lernrunde, sind sie vielleicht aufgeschoben oder vom Lernen ausgeschlossen. Dann brauchst du keinen alten Stapel zu importieren. Mehr dazu steht in der [Anleitung zu aufgeschobenen und ausgeschlossenen Anki-Karten (auf Englisch)](/blog/anki-bury-vs-suspend/).

Fehlen nur einzelne Karten, prüfe beim Probeimport, ob sich die Inhalte überschneiden, bevor du im gewohnten Profil etwas wiederherstellst.

Ist der Stapel tatsächlich weg, pausiere das Lernen und die Synchronisierung auf allen Geräten. Deaktiviere die automatische Synchronisierung in den Einstellungen von Anki Desktop, bevor du das Profil wechselst oder Anki schließt. Könnte der Stapel noch auf einem anderen Gerät liegen, halte dieses Gerät offline, bis du seinen Stand gesichert hast. Anki kann beim Öffnen und Schließen einer Sammlung automatisch synchronisieren. [Anki-Handbuch zur Synchronisierung](https://docs.ankiweb.net/manual/syncing)

Sichere deinen aktuellen Stand in Anki Desktop.

1. Öffne im aktuellen Profil **Datei → Exportieren** und wähle **Anki-Sammlungspaket (.colpkg)**. Aktiviere **Einschließlich Medien** und speichere die Datei unter einem eindeutigen Namen wie `current-before-recovery.colpkg` außerhalb des Anki-Datenordners.
2. Notiere den Profilnamen und die Uhrzeit des Exports. Halte auch eine kürzlich wiederholte Karte und eine kürzlich bearbeitete Notiz aus den Stapeln fest, deren aktuellen Stand du behalten willst. Beides prüfst du nach der Wiederherstellung.
3. Beende Anki vollständig. Kopiere die Ordner `backups` und `collection.media` aus deinem ursprünglichen Profilordner an einen separaten, sicheren Ort. Lass die Originaldateien unangetastet.

Mediendateien gelöschter Karten können noch auf der Festplatte liegen, selbst wenn keine aktuelle Notiz mehr auf sie verweist. Mit der separaten Kopie kannst du später direkt auf diese Dateien zugreifen, unabhängig vom Sammlungsexport. Lösche während der Wiederherstellung keine Medien, die Anki als unbenutzt meldet.

Anki Desktop speichert seine Daten standardmäßig hier.

| Betriebssystem | Anki-Datenordner |
| --- | --- |
| Windows | `%APPDATA%\Anki2` |
| macOS | `~/Library/Application Support/Anki2` |
| Linux | `~/.local/share/Anki2` |

Öffne darin den Ordner mit dem Namen deines ursprünglichen Profils. Lass Anki beim Kopieren der Dateien geschlossen. Bei einer benutzerdefinierten Installation oder einer Flatpak-Version kann der Pfad abweichen. [Anki-Handbuch zu den Speicherorten der Benutzerdaten](https://docs.ankiweb.net/manual/files#user-data)

## Öffne das alte Backup in einem eigenen Profil

Starte Anki mit weiterhin deaktivierter automatischer Synchronisierung. Wähle **Datei → Benutzerprofil wechseln**, lege das Profil `Deleted deck recovery` an und öffne es. Lass es während der gesamten Wiederherstellung von AnkiWeb getrennt. Jedes Profil hat seine eigene Sammlung. Verbindest du zwei Profile mit demselben AnkiWeb-Konto, können ihre Daten überschrieben werden. [Anki-Handbuch zu Profilen](https://docs.ankiweb.net/manual/profiles)

Ein Sammlungsimport ersetzt die Sammlung im gerade geöffneten Profil. Kontrolliere vor dem Import, ob `Deleted deck recovery` aktiv ist. Nur in dieses temporäre Profil gehört die alte Gesamtsicherung.

Wähle dort **Datei → Importieren** und öffne eine kopierte Sicherung aus dem Backup-Ordner des **ursprünglichen Profils**. Beginne mit der letzten Sicherung vor dem Löschen. In der Backup-Liste des neuen Profils findest du nur die Sicherungen dieses Profils.

Suche in der Kartenverwaltung nach dem fehlenden Stapel und seinen Unterstapeln. Sieh dir einige Notizen an, die du wiedererkennst. Fehlt der Stapel in dieser Sicherung bereits oder ist er beschädigt, probiere im Wiederherstellungsprofil eine ältere Kopie. Wenn du ein brauchbares Backup gefunden hast, notiere den Dateinamen und die Uhrzeit.

Automatische Backups enthalten Kartentexte und Wiederholungsplanung. Bilder und Tondateien fehlen. Du kannst daraus nur den Stand des Stapels zum Zeitpunkt der Sicherung übernehmen. Spätere Änderungen an Karteninhalten und Wiederholungsplanung fehlen darin. [Anki-Handbuch zu Backups](https://docs.ankiweb.net/manual/backups)

## Halte vor dem Export fest, was du prüfen willst

Angenommen, du hast `Spanish verbs` am Mittwoch um 10:00 Uhr gelöscht. Das jüngste intakte Backup stammt vom Dienstag um 20:00 Uhr. Zwischen der Sicherung und dem Löschen hast du noch einmal Spanischkarten wiederholt. Am Mittwochmorgen hast du außerdem Karten aus `Biology` wiederholt und eine Antwort in `Geography` korrigiert.

Du willst den Spanischstapel mit dem Stand vom Dienstag zurückholen und deine Arbeit in `Biology` und `Geography` vom Mittwoch behalten. Die spanischen Wiederholungen vom Mittwoch fehlen im Backup. Halte in der Tabelle fest, was du zurückholen und was du behalten willst, und welche Lücke bleibt. Verwende dafür deine eigenen Karten und Zeitangaben.

| Prüfpunkt | Vor dem Import festhalten | Nach der Wiederherstellung prüfen |
| --- | --- | --- |
| Quelle | Dateiname des Backups von Dienstag um 20:00 Uhr, `Spanish verbs` und gewünschte Unterstapel | Nur das fehlende Material aus den vorgesehenen Stapeln ist hinzugekommen |
| Inhalte des fehlenden Stapels | 120 Karten. Eine ausgewählte Notiz lautet „tener — to have“ | In der aktuellen Sammlung sind die erwarteten 120 Karten und der gespeicherte Wortlaut der Notiz vorhanden |
| Lernstand des fehlenden Stapels | Bei einer Karte aus `Spanish verbs` zeigt das Backup ein Intervall von 6 Tagen und eine Wiederholung vom Dienstag | Das Intervall von 6 Tagen und der Eintrag vom Dienstag sind vorhanden |
| Lücke im Backup | Die Spanischkarten wurden am Mittwoch nach dem Backup erneut wiederholt | Der Lernstand entspricht Dienstag, 20:00 Uhr. Die späteren Wiederholungen bleiben als Lücke vermerkt |
| Neuere Wiederholungen | Eine Karte aus `Biology` hat einen Wiederholungseintrag vom Mittwoch und ein Intervall von 12 Tagen | Der Eintrag und das Intervall von 12 Tagen sind erhalten |
| Neuere Bearbeitung | Die korrigierte Antwort in `Geography` | Die Korrektur ist erhalten und die Karte wird weiterhin richtig angezeigt |
| Medienquelle | Dateiname einer spanischen Tonaufnahme. Ist sie im gesicherten Medienordner oder in einem anderen Backup vorhanden? | Die Tonaufnahme lässt sich abspielen und die Quelle der Datei ist bekannt |

Wähle in der **Kartenverwaltung** eine Karte aus und öffne **Karten → Kartenstatistik**. Dort siehst du das Intervall und den Wiederholungsverlauf. Prüfe die Karten in der Vorschau, ohne sie zu beantworten. Vergleiche bei der Kontrolle jeweils die Anzahl der Karten. Aus einer Notiz können mehrere Karten entstehen, deshalb kann die Zahl der Notizen abweichen. [Anki-Handbuch zur Kartenstatistik](https://docs.ankiweb.net/manual/stats#card-info)

Gleiche die wiederhergestellten Karten einzeln mit dem alten Backup ab. Für Karten aus den anderen Stapeln gilt der Stand vor dem Import. Ein vertrautes Diagramm reicht als Nachweis für die Wiederherstellung der Wiederholungsplanung nicht aus, denn Wiederholungen gelöschter Karten können in der Statistik der gesamten Sammlung sichtbar bleiben. [Anki-Handbuch zur Sammlungsstatistik](https://docs.ankiweb.net/manual/stats#more)

## Exportiere den fehlenden Stapel und teste den Import mit einer Kopie

Exportiere den fehlenden Stapel in `Deleted deck recovery` als **Anki-Stapelpaket (.apkg)**. Der Export enthält auch seine Unterstapel. Prüfe, ob du sie ebenfalls wiederherstellen willst. Aktiviere **Einschließlich Zeitplanung (u.a. Fälligkeit von Karten)** und **Einschließlich Medien**. Wähle einen Dateinamen wie `recovered-spanish-verbs.apkg`. Der Name `collection.apkg` ist für eine komplette Sammlung reserviert.

Anki kann nur Mediendateien exportieren, die in diesem Profil vorhanden sind. Ob du Stapelprofile mit exportierst, entscheidest du unabhängig vom Wiederholungsverlauf. Wenn du sie einschließt, prüfe nach dem Import auch die Optionen des Stapels. [Leitfaden zu APKG und COLPKG (auf Englisch)](/blog/anki-apkg-vs-colpkg/), [Anki-Handbuch zum Export](https://docs.ankiweb.net/manual/exporting)

Lege ein zweites Profil ohne Synchronisierung namens `Recovery rehearsal` an, bevor du das Paket in dein gewohntes Profil importierst.

1. Importiere dort `current-before-recovery.colpkg`. Damit hast du eine Kopie des aktuellen Stands als Ziel für den Probeimport.
2. Importiere `recovered-spanish-verbs.apkg`. Aktiviere **Lernfortschritt (falls enthalten) ebenfalls importieren**, damit Anki die im Paket gespeicherte Wiederholungsplanung übernehmen kann.
3. Geh in deiner Tabelle die Punkte zu Karteninhalten und Lernstand durch. Dazu gehören die Wiederholung in `Biology` und die Korrektur in `Geography`. Prüfe im Importbericht, ob Anki unerwartet Notizen übersprungen oder aktualisiert hat. Kontrolliere auch andere Notizen, die dieselben Notiztypen wie die importierten Notizen verwenden, und sieh dir die dazugehörigen Karten in der Vorschau an.

Beim Import eines APKG kann Anki übereinstimmende Notizen aktualisieren. In neueren Anki-Versionen lassen sich auch Notiztypen aktualisieren oder zusammenführen. Ein Notiztyp kann in mehreren Stapeln vorkommen. Wähle weder das bedingungslose Überschreiben noch das Zusammenführen von Notiztypen, nur um einen Konflikt zu umgehen.

Ändert der Probeimport unerwartet vorhandene Inhalte, kläre die Ursache, bevor du das Paket in dein gewohntes Profil importierst. Schau in die Importregeln oder wende dich mit dem Importbericht an den Support. [Anki-Handbuch zum Import von Stapelpaketen](https://docs.ankiweb.net/manual/importing/packaged-decks), [Anki-Support](https://forums.ankiweb.net/)

Ein Stapel bündelt Karten. Aus einer Notiz kann Anki mehrere Karten erzeugen. Gehört eine Karte derselben Notiz zu einem anderen Stapel, ist diese Notiz in der aktuellen Sammlung noch vorhanden. Prüfe auch diese Karte. Achte außerdem auf gemeinsam verwendete Notiztypen, selbst wenn die Notizen verschieden sind. Bei einem Import in ein leeres Profil fallen beide Arten von Überschneidungen nicht auf.

## Prüfe die Medien separat

Ein altes automatisches Backup kann den Verweis auf `verb-audio.mp3` wiederherstellen, obwohl die Tondatei selbst fehlt. Hörst du beim Probeimport keinen Ton, fehlt die Datei womöglich in beiden importierten Paketen. Sieh zuerst in deiner Kopie des ursprünglichen Ordners `collection.media` nach.

Findest du die Datei dort, beende Anki. Kopiere sie unter ihrem ursprünglichen Namen in den Ordner `collection.media` des Testprofils. Falls dort schon eine gleichnamige Datei liegt, vergleiche die beiden Dateien, bevor du etwas ersetzt.

Starte Anki wieder und wähle **Extras → Medien überprüfen**. Lies den Bericht und lass ungenutzte Dateien liegen. Öffne die Vorschau der betreffenden Karten und spiele ihre Tonaufnahmen ab. Anki empfiehlt die Medienprüfung nach dem manuellen Hinzufügen von Dateien. Die Prüfung erfasst die Kartenvorlagen nicht. [Anki-Handbuch zu Medien](https://docs.ankiweb.net/manual/media)

Vermerke in deiner Tabelle, woher jede wiederhergestellte Datei stammt. Fehlt eine Datei auch in der gesicherten Medienkopie, suche nach einem Export mit Medien oder einer Sicherung des Dateisystems. Halte fest, welche Dateien noch fehlen. Prüfe Bilder und Aufnahmen auf den Karten selbst, auch wenn der Stapel schon wieder sichtbar ist. [Anleitung zu fehlenden Bildern in Anki (auf Englisch)](/blog/anki-images-not-showing/)

## Importiere den wiederhergestellten Stapel in dein gewohntes Profil

Wenn beim Probeimport alles passt, wechsle in dein ursprüngliches Profil und kontrolliere den Profilnamen. Importiere das **APKG des wiederhergestellten Stapels** mit den erprobten Optionen. Geh auch hier die Punkte in deiner Tabelle durch. Medien, die im ursprünglichen Profil noch vorhanden sind, können sofort wieder funktionieren. Hole fehlende Dateien mit demselben Verfahren aus der jeweils geprüften Quelle zurück.

Prüfe die Optionen des wiederhergestellten Stapels, bevor du weiterlernst. Setze keine Karten zurück und ändere ihre Fälligkeiten nicht gesammelt, nur damit die Zahl der fälligen Karten wieder vertraut aussieht. Entscheidend sind der gespeicherte Stand der einzelnen Karten und ihr Wiederholungsverlauf. Prüfe zugleich, ob deine neuere Arbeit in den anderen Stapeln erhalten ist.

Exportiere nach der Kontrolle ein neues Sammlungspaket mit Medien als Backup. Synchronisiere erst danach wieder aus deinem gewohnten Profil. Beide temporären Profile bleiben von AnkiWeb getrennt.

Wenn Anki eine einseitige Synchronisierung verlangt, kläre zuerst, welche Sammlung du behalten willst. **Zu AnkiWeb hochladen** ersetzt die Sammlung auf AnkiWeb durch die geprüfte lokale Sammlung. **Von AnkiWeb herunterladen** ersetzt die lokale Sammlung durch die Version von AnkiWeb.

Sichere unterschiedliche, noch nicht synchronisierte Änderungen auf anderen Geräten, bevor du dich entscheidest. Hast du die geprüfte Sammlung bewusst hochgeladen, lade sie auf den anderen Geräten herunter, sobald Anki dazu auffordert. Bei einer erzwungenen einseitigen Synchronisierung gilt die gewählte Richtung nur für die Sammlung. Medienänderungen führt Anki weiterhin zusammen. Bei abweichenden Ständen folge den [Anki-Hinweisen zu Synchronisierungskonflikten](https://docs.ankiweb.net/manual/syncing#conflicts).

Wenn kein brauchbares Backup den Stapel enthält, sichere auch `deleted.txt` aus dem ursprünglichen Profil. Das Löschprotokoll gilt nur für dieses Profil. Daraus lässt sich unter Umständen der Text gelöschter Notizen retten. Für Wiederholungsplanung und Medien brauchst du ein geeignetes Backup. Bewahre die aktuelle Sammlung gut auf, während du prüfst, was sich aus der Datei retten lässt. [Anki-Handbuch zum Löschprotokoll](https://docs.ankiweb.net/manual/backups#deletion-log)
