---
title: "Übungen für AZ-900 – Identität, Zugriff und Sicherheit in Azure"
description: "Warum darf Nora eine VM sehen, aber nicht neu starten? Übe mit sechs Aufgaben und Lösungen zu Microsoft Entra ID, Azure RBAC, Zero Trust und Sicherheit in Azure."
date: "2026-12-28"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/16475347379419ae3daccfd4e4be0684d8ad822b005fb4c718bf0b641a29ce17.webp"
keywords:
  - "AZ-900 Übungen zu Identität und Zugriff"
  - "Microsoft Entra ID und bedingter Zugriff"
  - "Rollen und Gültigkeitsbereiche in Azure RBAC"
---

In einer Stunde beginnt im Theater der Vorverkauf für die Premiere. Beim Probedruck kommt kein einziges Ticket aus dem Drucker. Nora vom externen Wartungsdienst soll die virtuelle Maschine (VM) für den Probedruck neu starten. Im Azure-Portal kann sie die Eigenschaften von `druck-test` aufrufen. Den Neustart verweigert Azure.

„Meld dich doch noch mal an“, schlägt ein Kollege vor. Nora hat ihre Anmeldung gerade erst auf dem Handy bestätigt. Wann würde der Tipp helfen?

Das **inoffizielle Arbeitsblatt von Nibomo** greift Themen aus dem [Studienleitfaden für AZ-900](https://learn.microsoft.com/de-de/credentials/certifications/resources/study-guides/az-900) auf. Der Fall ist frei erfunden. Die sechs Aufgaben sind keine offiziellen Prüfungsfragen. Nibomo ist unabhängig von Microsoft. Microsoft hat das Arbeitsblatt weder autorisiert noch gesponsert oder gebilligt.

![Nora blickt durch die Glasscheibe der Theaterkasse auf den Ticketdrucker. Der Ausgabeschlitz bleibt leer.](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/16475347379419ae3daccfd4e4be0684d8ad822b005fb4c718bf0b641a29ce17.webp)

## Was hat Nora mit dem Handy bestätigt?

Das Theater hat Nora über die [B2B-Zusammenarbeit in Microsoft Entra ID](https://learn.microsoft.com/de-de/entra/external-id/what-is-b2b) als Gast eingeladen. Sie hat die Einladung angenommen und meldet sich mit dem Geschäftskonto ihres Wartungsdienstes an.

Bei der **Authentifizierung** weist Nora ihre Identität nach. Sie gibt ihr Kennwort ein und bestätigt die Anmeldung auf ihrem registrierten Smartphone. Bei dieser [Multifaktor-Authentifizierung (MFA)](https://learn.microsoft.com/de-de/entra/identity/authentication/concept-mfa-howitworks) kombiniert sie etwas, das sie weiß, mit etwas, das sie besitzt.

Ob Nora die VM neu starten darf, ist eine Frage der **Autorisierung**. Das Theater regelt den Zugriff auf seine Azure-Ressourcen über die [rollenbasierte Zugriffssteuerung in Azure (Azure RBAC)](https://learn.microsoft.com/de-de/azure/role-based-access-control/overview). Nora hat genau eine Rollenzuweisung.

| Was gehört zur Rollenzuweisung? | Was gilt für Nora? |
| --- | --- |
| Wer bekommt die Rolle? | Noras Gastkonto im Verzeichnis des Theaters |
| Welche Rolle bekommt das Konto? | Leser (Reader) |
| Wo gilt die Rolle? | In der Ressourcengruppe `Probe` |

Das Theater hat die Maschinen in einem Abonnement auf zwei Ressourcengruppen verteilt.

- In `Probe` liegen `druck-test` und `kasse-test`.
- In `Betrieb` liegt `druck-live`. Über diese VM läuft der Ticketdruck im Vorverkauf.

Prüfe zuerst den **Gültigkeitsbereich**. Die VM `druck-test` gehört zu `Probe` und [erbt die Berechtigungen der Ressourcengruppe](https://learn.microsoft.com/de-de/azure/role-based-access-control/scope-overview). Die Zuweisung gilt also für die richtige Maschine.

Prüfe dann die **Aktion**. Azure unterscheidet zwischen [dem Lesen der VM-Eigenschaften und dem Neustart](https://learn.microsoft.com/de-de/azure/role-based-access-control/permissions/compute). Die Rolle [Leser](https://learn.microsoft.com/de-de/azure/role-based-access-control/built-in-roles/general) erlaubt Nora nur den ersten der beiden Vorgänge.

Der Tipp des Kollegen kann helfen, wenn jemand Nora gerade eine neue Rolle zugewiesen hat. Durch Abmelden und erneutes Anmelden im Portal lassen sich [Änderungen an Rollenzuweisungen schneller übernehmen](https://learn.microsoft.com/de-de/azure/role-based-access-control/troubleshooting). Hier hat aber niemand die Zuweisung geändert. Auch nach einer zweiten Anmeldung fehlt Nora die Berechtigung für den Neustart.

## Welche Maschinen darf Nora neu starten?

Für die Übungen hat das Theater eine [benutzerdefinierte Rolle](https://learn.microsoft.com/de-de/azure/role-based-access-control/custom-roles) namens `VM-Neustart` angelegt. Sie erlaubt genau zwei Aktionen. Wer die Rolle hat, darf die Eigenschaften einer VM lesen und die VM neu starten.

Löse die Aufgaben 1 bis 3 unabhängig voneinander. Nora behält jeweils ihre Leserrolle für `Probe` und bekommt genau eine zusätzliche Zuweisung. Alle genannten Zuweisungen sind bereits wirksam. Weitere Einschränkungen gibt es in diesem Beispiel nicht.

1. Nora soll nur `druck-test` neu starten dürfen. Für welchen Gültigkeitsbereich würdest du ihr `VM-Neustart` direkt zuweisen? Schreib die vollständige Zuweisung wie in der Tabelle auf. Darf Nora danach die Eigenschaften von `kasse-test` noch sehen?
2. Diesmal bekommt Nora `VM-Neustart` für die Ressourcengruppe `Probe`. Am nächsten Tag kommt dort eine dritte VM namens `scanner-test` dazu. Welche der vier Maschinen im Abonnement darf Nora jetzt neu starten?
3. Nora bekommt `VM-Neustart` für das ganze Abonnement. Ein Kollege meint, die Leserrolle für `Probe` schränke Nora dort wieder ein. Darf sie `druck-test` neu starten? Und `druck-live`?

## Drei Fragen an das Sicherheitsteam

4. Wer die Wartungs-App des Theaters öffnen will, muss zwei Bedingungen erfüllen. Die Anmeldung muss per MFA bestätigt und das Gerät als konform gekennzeichnet sein. Eine Mitarbeiterin hat die MFA abgeschlossen. Ihr privater Laptop ist als nicht konform eingestuft. Welche Funktion in Microsoft Entra ID setzt diese Zugriffsregel durch? Kann die Mitarbeiterin die App auf dem Laptop öffnen?
5. Ein Kollege möchte allen Geräten im Theaternetz allein wegen ihres Standorts vertrauen. Welches Sicherheitsmodell verlangt auch dort eine ausdrückliche Prüfung? Wie passt die Wahl des Gültigkeitsbereichs in Aufgabe 1 zu diesem Modell?
6. Das Team hat zwei Fragen zu `druck-live`. Welche Sicherheitsprobleme hat die Prüfung der Konfiguration ergeben und wie kann das Team sie beheben? Meldet Microsoft gerade eine Störung für einen genutzten Dienst in der Region? Ordne den beiden Fragen **Azure Service Health** und **Microsoft Defender for Cloud** zu.

## Lösungen

**1. Noras Gastkonto · `VM-Neustart` · VM `druck-test`.** Die einzelne VM ist der kleinste passende Gültigkeitsbereich. Nora darf die Eigenschaften von `kasse-test` weiterhin sehen. Dafür reicht die Leserrolle, die sie schon für `Probe` hat. Einen Neustart der Testkasse erlaubt ihr keine der beiden Zuweisungen.

**2. `druck-test`, `kasse-test` und `scanner-test`.** Auch eine VM, die erst nach der Rollenzuweisung in `Probe` hinzukommt, erbt die Berechtigungen der Gruppe. Falls du `druck-live` mitgezählt hast, zeichne unter das Abonnement zwei Äste und markiere nur den Ast `Probe`. Wo die einzelnen Ressourcen hingehören, kannst du in den [Aufgaben zu den Verwaltungsebenen in Azure](/de/blog/az-900-azure-regionen-hosting-speicher-uebungen/) üben.

**3. Nora darf beide Maschinen neu starten.** Die Zuweisung für das Abonnement gilt in `Probe` und in `Betrieb`. In Azure RBAC [ergänzen sich die Berechtigungen aus mehreren Rollenzuweisungen](https://learn.microsoft.com/de-de/azure/role-based-access-control/overview). Die Leserrolle entzieht Nora keine Rechte. Sie könnte jetzt sogar den Ticketdruck im laufenden Vorverkauf unterbrechen.

**4. Der [bedingte Zugriff in Microsoft Entra ID (Conditional Access)](https://learn.microsoft.com/de-de/entra/identity/conditional-access/overview) blockiert den Zugriff auf die App.** Die Richtlinie verlangt, dass [beide Bedingungen erfüllt sind](https://learn.microsoft.com/de-de/entra/identity/conditional-access/concept-conditional-access-grant). Die Mitarbeiterin hat ihre Identität bestätigt. Eine weitere Bestätigung auf dem Handy würde am Gerätestatus des Laptops nichts ändern.

**5. [Zero Trust](https://learn.microsoft.com/de-de/security/zero-trust/zero-trust-overview).** Der Standort im Theaternetz allein sagt wenig darüber aus, wer gerade welches Gerät benutzt. Das Team prüft zum Beispiel die Identität und den Gerätestatus. Zu Zero Trust gehört auch das Prinzip der geringsten Rechte. Nora muss für den Probedruck nur eine VM neu starten können. Schon die Zuweisung für `Probe` würde ihr zusätzlich den Neustart der Testkasse erlauben.

**6. Die Sicherheitsempfehlungen findest du in [Microsoft Defender for Cloud](https://learn.microsoft.com/de-de/azure/defender-for-cloud/review-security-recommendations).** Der Dienst bewertet die Ressourcen anhand von Sicherheitsrichtlinien und schlägt vor, wie das Team die gefundenen Probleme beheben kann. [Azure Service Health](https://learn.microsoft.com/de-de/azure/service-health/overview) zeigt dagegen die Störungsmeldungen von Microsoft für die genutzten Dienste und Regionen. Wie du einer Verzögerung in der App selbst nachgehst, übst du in den [Aufgaben zur Azure-Überwachung](/de/blog/az-900-verwaltung-kosten-monitoring-uebungen/).

## Was bleibt nach dem Probedruck?

Geh noch einmal von Aufgabe 1 aus. Das Theater entfernt Noras zusätzliche Rollenzuweisung für `druck-test`. Die Änderung ist wirksam. Trotzdem kann Nora die Eigenschaften der VM noch aufrufen. Woran erkennst du, ob sie das Recht zum Neustart verloren hat?

Allein daran, dass Nora die VM sieht, kannst du das nicht erkennen. Schau dir an, welche Zuweisungen noch für `druck-test` gelten. Übrig ist nur die Rolle „Leser“ für `Probe`. Sie erlaubt Nora weiterhin, die Eigenschaften abzurufen. Die Berechtigung zum Neustart ist mit der zusätzlichen Zuweisung weggefallen.

Versuch morgen, die letzte Frage ohne die Tabelle zu beantworten. Nenne die Rolle, ihren Gültigkeitsbereich und die Aktion, die Nora noch ausführen darf. Vergleiche dann deine Antwort mit der Lösung.

Übe ein paar Tage später mit den [deutschsprachigen Lernkarten zu Identität und Zugriff in Azure](/de/catalog/packages/az-900-identitaet-zugriff-sicherheit/) weiter. Formuliere die Antwort jeweils selbst, bevor du die Karte umdrehst. Wenn du Wissen [mehrmals mit zeitlichem Abstand abrufst](https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Bauernschmidt_JEPLMC.pdf), kannst du es dir länger merken.

Für die Recherche, das Schreiben und die Überarbeitung der Aufgaben und Lösungen kam KI zum Einsatz. Die technischen Angaben beruhen auf der verlinkten Microsoft-Dokumentation.
