---
title: "AZ-900 – Kosten, Verwaltung und Überwachung unterscheiden"
description: "Acht AZ-900-Übungen mit Lösungen zu einem Azure-Rollout. Schätze Kosten, setze eine Tag-Pflicht durch und entscheide, wann Azure Monitor oder Service Health hilft."
date: "2026-12-23"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/3f5a85c955f82dde8b171076404220f6127da1958da66f508ca15287dfb4d933.webp"
keywords:
  - "AZ-900 Übungen zur Azure-Verwaltung und Governance"
  - "Azure-Kostenanalyse und Budgets"
  - "Azure Monitor und Azure Service Health"
---

Am Montagmorgen bucht eine Kundin online einen Termin für den Bremsencheck. Die freien Termine sieht sie sofort. Dann tippt sie auf „Buchen“ und wartet vier Sekunden auf die Bestätigung. Beim Probelauf in der Fahrradwerkstatt hat das eine halbe Sekunde gedauert.

Die Entwicklerin möchte die Antwortzeiten der beiden Vorgänge vergleichen. Ihr Kollege fragt, ob Microsoft gerade eine Störung in der Region meldet. Wo würdest du jeweils nachsehen?

Die acht Aufgaben orientieren sich am Abschnitt über [Azure-Verwaltung und Governance im Studienleitfaden für AZ-900](https://learn.microsoft.com/de-de/credentials/certifications/resources/study-guides/az-900). Nibomo hat den Fall für die Vorbereitung auf Microsoft Azure Fundamentals frei erfunden. Die Übungen sind unabhängig von Microsoft entstanden und enthalten keine offiziellen Prüfungsfragen.

![Eine Radfahrerin hält ihr Smartphone in der Hand und legt die Finger der anderen Hand auf den Bremshebel ihres Fahrrads.](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/3f5a85c955f82dde8b171076404220f6127da1958da66f508ca15287dfb4d933.webp)

## Acht Aufgaben rund um die neue Terminbuchung

Eine Woche zuvor nimmt die Werkstatt online nur Terminwünsche entgegen. Jede Buchung muss jemand am Telefon bestätigen. Ab Montag soll die App den Termin direkt im Werkstattkalender eintragen. Das Team plant dafür zwei getrennte Umgebungen in Azure, eine für den Test und eine für den laufenden Betrieb.

Schreib zu jeder Aufgabe auf, welches Werkzeug du wählen würdest und welches Detail den Ausschlag gibt. Bei den Aufgaben 5 und 6 lohnt es sich, die beiden Antworten nebeneinanderzuschreiben.

1. Die Chefin möchte vor der Freigabe wissen, wie viel die zusätzlichen Azure-Ressourcen im Monat kosten würden. Das Team kennt die geplanten Größen und schätzt die Betriebsstunden. Womit rechnest du das durch?
2. Das Team will die Ressourcen einmal in einer JSON-Datei beschreiben und damit beide Umgebungen bereitstellen. Wie nennt man eine solche Vorlage und welcher Dienst stellt die Ressourcen bereit?
3. Jede neue Ressourcengruppe im Abonnement soll ein Tag namens `Umgebung` tragen, etwa mit dem Wert `Test`. Wie verhinderst du, dass jemand im Portal eine Gruppe ohne dieses Tag anlegt?
4. Der Werkstattkalender läuft auf einem Windows-Server im Büro. Er soll dort bleiben. Womit bindest du den Rechner als Ressource in die Azure-Verwaltung ein?
5. Am Montag meldet die erste Kundin, dass sie auf die Bestätigung warten musste. Die App erfasst bereits die Dauer der Anfragen. In welcher Ansicht vergleichst du die durchschnittlichen Antwortzeiten für die Terminsuche und die Buchung?
6. Wo findest du für die von der Werkstatt genutzten Azure-Dienste und Regionen die Störungsmeldungen und Wartungsankündigungen von Microsoft?
7. Test und Betrieb haben je eine eigene Ressourcengruppe im selben Abonnement. Nach der ersten Woche will die Chefin wissen, wie viel jede der beiden Umgebungen bisher gekostet hat. Welche Ansicht wählst du dafür?
8. Für den Test sind monatlich 250 Euro vorgesehen. Die Chefin möchte eine E-Mail, wenn die tatsächlichen Kosten 80 Prozent davon überschreiten. Was richtest du ein und bei welchem Betrag liegt die Schwelle?

## Lösungen für die Vorbereitung des Rollouts

**1.** Im [Azure-Preisrechner](https://learn.microsoft.com/de-de/azure/cost-management-billing/costs/pricing-calculator) gibst du die geplante Konfiguration und die erwartete Nutzung ein. So kannst du vorab vergleichen, was es kosten würde, die Testumgebung nur während der Arbeitszeit oder rund um die Uhr zu betreiben. Für die Kostenanalyse aus Aufgabe 7 fehlen dir zu diesem Zeitpunkt noch die Verbrauchsdaten.

**2.** Die Datei ist eine **ARM-Vorlage**. Darin steht, welche Ressourcen mit welchen Eigenschaften das Team braucht. [Azure Resource Manager (ARM)](https://learn.microsoft.com/de-de/azure/azure-resource-manager/management/overview) ist der Dienst, der sie bereitstellt. Falls du zweimal „ARM“ aufgeschrieben hast, frag dich, was davon du einer Kollegin als Datei schicken könntest.

**3.** Mit [Azure Policy](https://learn.microsoft.com/de-de/azure/governance/policy/tutorials/govern-tags) weist du dem Abonnement eine Richtlinie zu, die das Tag `Umgebung` für Ressourcengruppen verlangt. Fehlt es, blockiert die Richtlinie mit der Wirkung `deny` die Erstellung. Du könntest das Tag auch in die ARM-Vorlage aufnehmen. Wer die Gruppe von Hand im Portal anlegt, verwendet diese Vorlage aber gar nicht.

**4.** Über [Azure Arc](https://learn.microsoft.com/de-de/azure/azure-arc/servers/overview) verbindest du den Server im Büro mit Azure. Dafür installierst du auf dem Rechner den Azure Connected Machine-Agent. Der Server erhält eine Azure-Ressourcen-ID. Der Kalender läuft weiter in der Werkstatt.

## Warum dauert die Buchung vier Sekunden?

**5.** Öffne in **Azure Monitor** die [Ansicht „Leistung“ in Application Insights](https://learn.microsoft.com/de-de/azure/azure-monitor/app/failures-performance-transactions). Dort siehst du für jeden erfassten Vorgang, wie oft die App ihn ausgeführt hat und wie lange er im Schnitt dauerte. Schau dir dann einzelne langsame Anfragen im Detail an. Die vier Sekunden, die die Kundin gewartet hat, müssen sich nicht vollständig auf dem Server erklären lassen.

**6.** [Azure Service Health](https://learn.microsoft.com/de-de/azure/service-health/overview) zeigt dir, welche Ausfälle und geplanten Wartungsarbeiten Microsoft für die von euch genutzten Dienste und Regionen meldet. Die öffentliche Azure-Statusseite gibt einen weltweiten Überblick. Selbst wenn eine Meldung zeitlich zur Buchung passt, bleibt offen, ob die Störung die Verzögerung verursacht hat.

## Was hat der Test bisher gekostet?

**7.** Öffne in **Microsoft Cost Management** die [Kostenanalyse nach Ressourcengruppe](https://learn.microsoft.com/de-de/azure/cost-management-billing/costs/cost-analysis-built-in-views). Wähle das gemeinsame Abonnement und die erste Woche aus. Jetzt siehst du die erfassten Kosten für Test und Betrieb getrennt. Lief der Test versehentlich das ganze Wochenende weiter, tauchen die zusätzlichen Kosten hier auf. Die Schätzung aus dem Preisrechner bleibt unverändert.

Wie gibst du der Entwicklerin nur für die Testumgebung Verwaltungsrechte? In den [deutschsprachigen Lernkarten zu Rollen und Zugriff in Azure](/de/catalog/packages/az-900-identitaet-zugriff-sicherheit/) wählst du dafür den passenden Gültigkeitsbereich.

**8.** Lege in Cost Management für die Ressourcengruppe der Testumgebung ein [monatliches Budget mit einer Warnung für tatsächliche Kosten](https://learn.microsoft.com/de-de/azure/cost-management-billing/costs/tutorial-acm-create-budgets) an. Hinterlege die E-Mail-Adresse der Chefin. Die Schwelle liegt bei **250 Euro × 0,8 = 200 Euro**. Azure wertet das Budget einmal täglich aus. Die E-Mail kommt also zeitversetzt. Auch bei 250 Euro schaltet das Budget allein keine Ressourcen ab.

### Würde die Chefin schon eine E-Mail bekommen?

Bei der nächsten Budgetprüfung stehen für den Test **185 Euro** an tatsächlichen Kosten und **230 Euro** als Prognose für das Monatsende. Entscheide, ob die Warnung aus Aufgabe 8 ausgelöst wird. Welche zweite Warnung würde die Chefin bei diesen Zahlen früher informieren?

Die tatsächlichen Kosten liegen noch 15 Euro unter der Schwelle. Die erste Warnung bleibt aus. Mit einer zweiten Warnung für **prognostizierte Kosten** bei ebenfalls 80 Prozent bekäme die Chefin eine E-Mail. Die Prognose liegt bereits 30 Euro über der Schwelle, obwohl sie noch ins Monatsbudget passt.

Versuch morgen, die beiden Fragen vom Montagmorgen aus dem Kopf zu beantworten. Sag zu jedem Werkzeug, was du dort sehen kannst und was du daraus schließen darfst. Übe ein paar Tage später mit den [deutschsprachigen AZ-900-Karteikarten zu Kosten, Verwaltung und Überwachung](/de/catalog/packages/az-900-kosten-verwaltung-monitoring/) weiter. Wenn du dir die Antwort [mehrmals mit zeitlichem Abstand ins Gedächtnis rufst](https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Bauernschmidt_JEPLMC.pdf), kann dir das helfen, die Unterschiede länger zu behalten.

Für die Recherche, das Schreiben und die Überarbeitung der Übungen und Lösungen sowie für die Illustration kam KI zum Einsatz. Die Angaben zu Azure wurden anhand der verlinkten Microsoft-Dokumentation geprüft.
