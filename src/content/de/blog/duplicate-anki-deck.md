---
title: "Anki-Stapel duplizieren, ohne das Original zu verändern"
description: "So kopierst du einen einfachen Anki-Stapel mit eigenen Notizen und Vorlagen, prüfst den Lernfortschritt und erfährst, wann sich ein separates Profil lohnt."
date: "2026-10-16"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/22c0be912d056fccce744a81f3c313f0f91d7a68780aeefd5f96c22ccbcaaa76.webp"
keywords:
  - "Anki-Stapel duplizieren"
  - "ganzen Anki-Stapel kopieren"
  - "Anki-Stapel kopieren, ohne das Original zu ändern"
  - "unabhängige Kopie eines Anki-Stapels"
---

Aus zwei Notizen kann Anki vier Karten erstellen. Wenn du nur den Text kopierst, verwenden die neuen Notizen womöglich noch den ursprünglichen Notiztyp. Änderst du dann eine Kartenvorlage in der Kopie, können plötzlich auch die Karten im Originalstapel anders aussehen.

Um **einen einfachen Anki-Stapel mit eigenen Notizen und Kartenvorlagen zu duplizieren**, exportiere die Notizen als Text ohne Kennungen und klone den Notiztyp. Wähle beim Import den geklonten Typ und einen neuen Stapel. Mit **Duplicate** legt Anki neue Notizen an und lässt die vorhandenen unverändert. Die kopierten Karten starten mit dem Status „Neu“. Im Originalstapel bleibt dein Lernfortschritt erhalten.

Um zu prüfen, ob die Kopie wirklich unabhängig ist, änderst du im Beispiel erst eine Antwort und dann eine Kartenvorlage. Wir verwenden den Standardnotiztyp **Basic (and reversed card)** mit zwei Feldern. Die Notizen enthalten keine Medien und die Vorlagen geben keinen Zielstapel vor. Für komplexere Stapel oder eine Kopie mit Lernfortschritt eignet sich ein separates Profil. Wie du das einrichtest, steht am Ende der Anleitung.

![In einer Töpferei schneidet jemand eine dreieckige Kerbe in die Kopie einer sechseckigen Papierschablone. Daneben liegt das unversehrte Original.](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/22c0be912d056fccce744a81f3c313f0f91d7a68780aeefd5f96c22ccbcaaa76.webp)

## Warum ein neuer Stapelname nicht reicht

Ein Stapel enthält Karten. Verschiebst du die Karten in einen anderen Stapel, gehören sie weiterhin zu denselben Notizen. In den Feldern der Notizen steht der Inhalt. Wie Anki daraus Karten erzeugt, legen die Vorlagen des Notiztyps fest. Auch zwei getrennte Notizen können denselben Notiztyp verwenden. Änderst du dann eine Vorlage, wirkt sich das auf die Karten beider Notizen aus.

Auch wenn du einen Stapel als APKG-Datei exportierst, die Datei umbenennst und wieder importierst, erkennt Anki bereits vorhandene Notizen in deiner Sammlung und kann sie aktualisieren. Der neue Dateiname allein sorgt also noch nicht für unabhängige Kopien. Die Details findest du in Ankis [Regeln für den Import von Stapelpaketen](https://docs.ankiweb.net/manual/importing/packaged-decks).

Welche Methode passt zu deinem Ziel?

| Dein Ziel | Passende Methode |
| --- | --- |
| Einfache Notizen und ihr Layout unabhängig vom Original ändern | Textexport, neue Notizen und ein geklonter Notiztyp |
| Änderungen an einem aufwendigeren Stapel ausprobieren und bei Bedarf den Lernfortschritt behalten | APKG in einem separaten Profil ohne Synchronisierung |
| Dieselbe Information mehreren Themen zuordnen | [Schlagwörter (englisch)](/blog/anki-tags-vs-decks/) |
| Vor einer Prüfung zusätzlich üben, ohne dauerhaft weitere Notizen anzulegen | [Gefilterter Stapel (englisch)](/blog/anki-filtered-decks-without-rescheduling/) |

Falls du versehentlich Duplikate angelegt hast, hilft dir die [Anleitung zum Bereinigen doppelter Karten](/de/blog/anki-duplicate-cards/). Hier legen wir bewusst Notizen und Karten mit neuen Kennungen an.

## Probier es erst mit einem kleinen Stapel aus

Sichere deine Sammlung, bevor du wichtiges Lernmaterial kopierst. Wie das geht, zeigt die [Anleitung zu APKG und COLPKG (englisch)](/blog/anki-apkg-vs-colpkg/). Für den ersten Versuch reichen zwei Beispielnotizen.

Die Menüeinträge, Optionen und Feldnamen in dieser Anleitung entsprechen der englischen Anki-Oberfläche. Lege einen Stapel namens `Copy rehearsal::Source` an und füge diese beiden Notizen mit dem unveränderten Notiztyp **Basic (and reversed card)** hinzu.

| Front | Back |
| --- | --- |
| triangle | A polygon with three sides. |
| hexagon | A polygon with six sides. |

Jetzt hast du zwei Notizen und vier Karten. Anki kann dir zu jeder Form den Namen zeigen und nach der Definition fragen oder umgekehrt. Beantworte einmal eine Karte aus dem Originalstapel. So kannst du später prüfen, ob dein Lernfortschritt erhalten geblieben ist.

Wähle in der Kartenverwaltung (**Browse**) nacheinander alle vier Karten des Originalstapels aus. Öffne für jede Karte **Cards > Info**, wie im [Handbuch zur Kartenverwaltung](https://docs.ankiweb.net/manual/browsing#cards) beschrieben. Notiere dir die Notiz-ID (Note ID), die Karten-ID (Card ID), die Daten zur Zeitplanung und den Wiederholungsverlauf. Halte auch die Feldinhalte und den genauen Text der Originalvorlagen fest. Lerne während des Vergleichs keine Karten aus dem Originalstapel und ändere dort auch nichts an der Zeitplanung.

Lege einen leeren Stapel namens `Copy rehearsal::Copy` an.

Öffne **Tools > Manage Note Types > Add**. Wähle den Eintrag **Clone** für den ursprünglichen Notiztyp **Basic (and reversed card)** und gib dem Klon den Namen `Copy rehearsal reversed`. Lass seine Felder und Vorlagen vorerst unverändert. [Ankis Anleitung zu Notiztypen](https://docs.ankiweb.net/manual/editing#adding-a-note-type) erklärt den Unterschied zwischen dem Klonen eines vorhandenen Typs und dem Hinzufügen eines Standardtyps.

Für diese Übung brauchst du beides. Im neuen Stapel landen die kopierten Karten. Der geklonte Notiztyp gibt ihnen eigene Vorlagen.

Auch bei den Stapeloptionen gibt es eine Verbindung. Neue Stapel verwenden die Voreinstellung **Default**. Änderst du eine [Voreinstellung](https://docs.ankiweb.net/manual/deck-options#presets), betrifft das alle Stapel, denen sie zugewiesen ist. Lass die Optionen (**Options**) bei dieser Übung unverändert.

Willst du später eine solche Einstellung nur für die Kopie ändern, wähle zuerst **Clone Preset**. Prüfe, ob der kopierte Stapel die neue Voreinstellung verwendet. Die [Anleitung zu den Stapeloptionen (englisch)](/blog/anki-deck-options-presets/) zeigt dir auch, welche Einstellungen trotz eigener Voreinstellung für die ganze Sammlung gelten.

## Nur die beiden Notizfelder exportieren

Öffne **File > Export**. Wähle **Notes in Plain Text** und dann den Originalstapel. Von den folgenden Optionen brauchst du für diese Übung nur **Include HTML and media references**.

| Exportoption | Auswahl |
| --- | --- |
| Include HTML and media references | Ein |
| Include tags | Für diese Übung aus |
| Include deck name | Aus |
| Include note type name | Aus |
| Include unique identifier | Aus |

Im Quellcode von Anki 26.09.3 findest du die [Optionen für den Textexport](https://github.com/ankitects/anki/blob/26.09.3/qt/aqt/import_export/exporting.py) und ihre [englischen Bezeichnungen](https://github.com/ankitects/anki/blob/26.09.3/ftl/core/exporting.ftl). Wie im [Handbuch zum Export](https://docs.ankiweb.net/manual/exporting) beschrieben, trennt Anki die Felder einer Notiz durch Tabulatoren.

Im Backend-Test enthielt die exportierte UTF-8-Datei genau diesen Text. Zwischen der Form und der Antwort steht jeweils ein Tabulator.

```text
#separator:tab
#html:true
triangle	A polygon with three sides.
hexagon	A polygon with six sides.
```

Die Datei enthält zwei Datenzeilen. Die beiden Zeilen mit `#` am Anfang sagen Anki, wie es die Daten lesen soll. Füge keine Kopfzeile mit `Front` und `Back` ein. Falls du die Datei von Hand erstellt hast und sie solche Spaltenüberschriften enthält, entferne die Kopfzeile vor dem Import.

Die GUID ist die eindeutige Kennung einer Notiz. Lass sie beim Export weg. Anki vergibt für neue Notizen selbst neue GUIDs, also trag keine eigenen ein. Ohne die Spalten für Stapel und Notiztyp kannst du beim Import beides selbst auswählen.

## Die Datei einmal mit dem geklonten Notiztyp importieren

Öffne die Textdatei über **File > Import**. Prüfe vor dem Bestätigen die Vorschau.

| Importoption | Erforderlicher Wert |
| --- | --- |
| Field separator | Tab |
| Note type | Copy rehearsal reversed |
| Deck | Copy rehearsal::Copy |
| Field mapping | Spalte 1 → Front, Spalte 2 → Back |
| Existing notes | Duplicate |
| Match scope | Note type |
| Allow HTML in fields | Ein |
| Spalten für GUID, Stapel oder Notiztyp | Keine |

Wähle unter **Existing notes** die Option **Duplicate**. Damit legt Anki auch dann eine neue Notiz an, wenn es eine passende Notiz findet. Die Bezeichnung findest du in den [Importoptionen von Anki 26.09.3](https://github.com/ankitects/anki/blob/26.09.3/ftl/core/importing.ftl). Verwende **Update** für diese Übung nicht. Wie du vorhandene Notizen aktualisierst und dabei ihre Kennungen behältst, zeigt unsere [Anleitung zum CSV-Import (englisch)](/blog/anki-csv-update-existing-notes/).

Prüfe neben den Auswahlmenüs auch die Datei selbst. Steht ein Wert in der GUID-Spalte, legt Anki unter Umständen selbst mit **Duplicate** keine Kopie an. Enthält die Datei eine Spalte für den Stapel oder den Notiztyp, kann Anki beim Import von deiner Auswahl abweichen. Die Einzelheiten stehen in den [Regeln für den Textimport](https://docs.ankiweb.net/manual/importing/text-files).

In der Vorschau sollte unter **Front** `triangle` stehen und unter **Back** die vollständige Antwort. Importiere die Datei **nur einmal**. Jeder weitere Import mit **Duplicate** legt zusätzliche Notizen an. Eine falsche Feldzuordnung lässt sich so nicht korrigieren.

## So prüfst du, ob die Kopie unabhängig ist

Vergleiche die beiden Stapel in der Kartenverwaltung zuerst in der Notizansicht (**Notes**) und dann in der Kartenansicht (**Cards**). Die Werte in der Tabelle gelten für die beiden Beispielnotizen.

| Was du prüfst | Original nach dem Kopieren | Kopie nach dem Import |
| --- | --- | --- |
| Notizen | Dieselben 2 | 2 neue Notizen |
| Karten | Dieselben 4 | 4 neue Karten |
| Notiz-IDs und Karten-IDs | Ursprüngliche IDs | Andere IDs |
| Protokollierte Wiederholung im Original | Weiterhin vorhanden | Nicht übernommen |
| Notiztyp | Basic (and reversed card) | Copy rehearsal reversed |

Die Zahlen allein reichen als Nachweis nicht aus. Prüfe die Felder der kopierten Notiz zu `triangle`. Ersetze in der Kopie den Inhalt von **Back** durch diesen Satz.

```text
A polygon with three sides and three angles.
```

Öffne die ursprüngliche Notiz zu `triangle` erneut. Im Feld **Back** sollte weiterhin `A polygon with three sides.` stehen.

Öffne jetzt für die kopierte Notiz den Editor für Kartenvorlagen. Prüfe, ob dort `Copy rehearsal reversed` steht. Wähle **Card 1** und füge am Ende der Vorlage für die Vorderseite diese Zeile ein.

```html
<p>Copy layout check</p>
```

Sieh dir die kopierte Karte in der Vorschau an. Prüfe anschließend **Card 1** beim ursprünglichen Notiztyp. Die Vorlage für die Vorderseite sollte weiterhin nur `{{Front}}` enthalten. Taucht die zusätzliche Zeile auch dort auf, verwenden beide Notizen noch denselben Notiztyp. Beim Ändern der Antwort wäre das nicht aufgefallen. Entferne die zusätzliche Zeile nach dem Vergleich wieder aus der geklonten Vorlage.

Vergleiche die Karten-IDs, Fälligkeiten, Intervalle und den Wiederholungsverlauf im Originalstapel mit deinen Aufzeichnungen. Du solltest dort dieselben Karten mit unverändertem Lernfortschritt vorfinden. Die kopierten Karten sollten den Status „Neu“ haben und keine Wiederholungen aus dem Original enthalten. Beim Kopieren des Textes übernimmst du den Lernfortschritt also nicht. In der Kopie fängst du von vorn an.

Stimmen die Zahlen nicht oder wirkt sich eine Änderung anders aus als erwartet, geh der ersten Abweichung nach, bevor du einen größeren Stapel kopierst. Prüfe den gewählten Notiztyp, die Feldzuordnung und die Spalten mit Kennungen. Sieh auch nach, ob du die Datei zweimal importiert hast.

## Was der Backend-Test gezeigt hat

Der automatisierte Test lief am 16. Oktober 2026 auf einem Mac mit **Apple Silicon** unter **macOS 26.6.1**. Zum Einsatz kam das veröffentlichte Python-Paket von Anki in Version **26.9.3**. Die zugehörige Desktopversion ist [Anki 26.09.3](https://github.com/ankitects/anki/releases/tag/26.09.3). Für den Test wurde eigens eine leere, temporäre Sammlung angelegt. Der Test griff weder auf ein bestehendes Benutzerprofil noch auf ein AnkiWeb-Konto zu.

Im Test entstanden die beiden Beispielnotizen. Anki erfasste über seine reguläre Zeitplanung eine Antwort und protokollierte damit eine Wiederholung. Anschließend exportierte der Test die beiden Felder als Text, klonte den Notiztyp und importierte die Datei mit der Backend-Aktion `DUPLICATE`. Zum Schluss folgten die beiden Änderungen an der Antwort und der Vorlage.

| Messgröße | Beobachtetes Ergebnis |
| --- | --- |
| Exportierte Datenzeilen / hinzugefügte Notizen | 2 / 2 |
| Karten in der Kopie / davon im Status „Neu“ | 4 / 4 |
| Einträge im Wiederholungsprotokoll der Kopie | 0 |
| Einträge im Wiederholungsprotokoll des Originals | 1, unverändert |
| Notiz-IDs und GUIDs der Kopie | Andere als im Original |
| Feldinhalte, Karten-IDs, Felder zur Zeitplanung und Wiederholungseinträge im Original | Nach beiden Änderungen unverändert |
| Vorlage für die Vorderseite von Card 1 im Original / im Klon | `{{Front}}` / Original mit zusätzlicher Zeile |

Der Test lief über die Backend-API. Die Schritte in der Benutzeroberfläche der Desktop-App wurden nicht ausgeführt. Auch mobile Apps, AnkiWeb, Medien, Add-ons, Lückentextnotizen, Bildverdeckung und eigene Stapelzuweisungen über Kartenvorlagen blieben ungetestet. Die Anleitung für die Desktop-App stützt sich auf diese Testergebnisse, das offizielle Handbuch und den veröffentlichten Quellcode der Benutzeroberfläche.

## Wann sich ein separates Profil lohnt

Enthält dein Stapel Medien oder mehrere Notiztypen, exportiere ihn als **APKG**. Das gilt auch, wenn du deinen Lernfortschritt übernehmen willst. Schließe beim Export die benötigten Medien und Stapelvoreinstellungen ein.

Für den Lernfortschritt brauchst du zwei Einstellungen. Schließe beim Export die Daten zur Zeitplanung ein und aktiviere beim Import **Import any learning progress**. Fehlt der Verlauf in der Datei, kann ihn die Importoption nicht wiederherstellen. Den vollständigen Ablauf findest du in der [Anleitung zu Anki-Paketen (englisch)](/blog/anki-apkg-vs-colpkg/).

Lege über **File > Switch Profile** ein leeres Profil an und importiere die Datei dort. Verbinde dieses Profil nicht mit AnkiWeb. In getrennten Sammlungen können Notizen dieselben Kennungen haben. In der Sammlung, mit der du täglich lernst, entsteht dabei keine zweite bearbeitbare Kopie.

Anki warnt davor, zwei Profile mit demselben AnkiWeb-Konto zu verbinden. Dabei können Daten überschrieben werden. Die Sammlungsdaten sind in den beiden Profilen getrennt, die Add-ons nutzen sie gemeinsam. Im [Handbuch zu Profilen](https://docs.ankiweb.net/manual/profiles) rät Anki auch davon ab, das tägliche Lernmaterial auf mehrere Profile aufzuteilen.

Innerhalb eines Profils greifen alle Notizen auf denselben Medienspeicher zu. Auch wenn die kopierten Notizen neue Kennungen bekommen, entstehen dadurch keine Kopien der Mediendateien. Das Beispiel mit dem Textexport kommt deshalb bewusst ohne Medien aus. Bei einem einfachen Stapel kannst du so die Felder und Vorlagen unabhängig vom Original ändern und von vorn lernen. Komplexere Stapel lassen sich auf diese Weise nicht immer verlustfrei kopieren.

*KI hat bei der Recherche, beim Schreiben und bei der Überarbeitung dieses Artikels wesentlich mitgewirkt. Der automatisierte Backend-Test lief mit Beispieldaten. Die Schritte in der Desktop-App wurden anhand der Dokumentation und des veröffentlichten Quellcodes geprüft, aber nicht in der Benutzeroberfläche ausgeführt. Die Illustration wurde mit KI erstellt. Die redaktionelle Überarbeitung bedeutet nicht, dass ein Mensch den Artikel geprüft hat.*
