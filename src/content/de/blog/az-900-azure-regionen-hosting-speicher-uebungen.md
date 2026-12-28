---
title: "Azure für AZ-900: Regionen, Hosting und Speicher zuordnen"
description: "Zehn Azure-Zuordnungsaufgaben für AZ-900 mit Lösungen. Übe Ressourcengruppen, Regionen und Verfügbarkeitszonen sowie die Wahl von Hosting und Speicher."
date: "2026-12-18"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/307b1a65e090d85216c2336d7ce42b6cb9863558fa142871291a710810d5c2a6.webp"
keywords:
  - "AZ-900 Azure Architektur Dienste Übungen"
  - "Azure Regionen und Verfügbarkeitszonen"
  - "Azure Hosting und Speicher"
---

Die MP3 mit der Begrüßung zur Sonderausstellung landet an zwei Stellen. Im Büro öffnen die Mitarbeitenden sie über eine gemeinsame Dateifreigabe. Der Audioguide ruft sie als einzelnes Objekt ab. Welche Speicherlösung in Azure passt, hängt hier davon ab, wie die Datei gelesen wird.

Diese unabhängige, inoffizielle Übung von Nibomo richtet sich an Einsteiger, die für AZ-900 lernen. Nibomo ist nicht mit Microsoft verbunden. Microsoft hat die Übung weder unterstützt noch gebilligt. Die Fälle wurden eigens für diesen Artikel geschrieben und enthalten keine übernommenen Prüfungsfragen. Die Themen gehören im offiziellen Studienleitfaden zum Bereich Azure-Architektur und -Dienste. [Microsoft Learn zum Stoff für AZ-900](https://learn.microsoft.com/de-de/credentials/certifications/resources/study-guides/az-900)

![Eine Museumsbesucherin hört den Audioguide vor einer Glasvitrine mit Tongefäßen. Durch eine halb offene Tür ist ein Wagen mit Aufnahmegerät zu sehen.](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/307b1a65e090d85216c2336d7ce42b6cb9863558fa142871291a710810d5c2a6.webp)

Lies jeweils den Fall und markiere das Detail, das deine Wahl bestimmt. Wähle dann einen Buchstaben aus der Liste direkt über den Fällen und notiere kurz, warum er passt. Bei den Speicherfällen hilft die Frage, wie die App oder das Team auf die Daten zugreifen soll. Vergleiche deine Begründung anschließend mit der Lösung weiter unten.

## Was gehört zusammen und wo läuft es?

**A** Verfügbarkeitszone · **B** Abonnement · **C** Azure-Region · **D** Ressourcengruppe

1. Die Web-App und das Speicherkonto für die Sonderausstellung liegen im selben Azure-Abonnement. Das Team will beide für die Dauer der Ausstellung gemeinsam verwalten. Worin fasst es die beiden Ressourcen zusammen?
2. Für den digitalen Katalog vergleicht das Team zwei weit voneinander entfernte Azure-Standorte. Auf welcher Ebene wählt es das geografische Gebiet für seinen regionalen Webdienst?
3. Jedes Testprojekt des Museums hat eine eigene Ressourcengruppe. Auf welcher Ebene direkt darüber kann das Museum diese Gruppen zusammenfassen?
4. Zwei Instanzen des Katalogs sollen in derselben Region laufen. Ein lokaler Stromausfall soll möglichst nur eine Instanz treffen. Welche Unterteilung der Region kann dabei helfen?

## Wo soll die Anwendung laufen?

**E** Azure Virtual Machines · **F** Azure App Service · **G** Azure Container Apps

5. Das Team hat den Python-Code für eine Web-App und die Liste der benötigten Pakete. Welcher Hostingdienst bringt eine integrierte Python-Laufzeit unter Linux mit?
6. Die alte Software für den Sammlungskatalog benötigt einen Windows-Dienst. Das Museum muss ihn im Gastbetriebssystem selbst installieren und pflegen. Welches Angebot gibt dem Team die Kontrolle über dieses Betriebssystem?
7. Bei jeder neuen Tonaufnahme kommt ein Auftrag in eine Azure-Warteschlange. Ein vorhandenes Container-Image erzeugt aus der Aufnahme eine kurze Hörprobe. Die Plattform soll den Container bei Bedarf starten und die Infrastruktur verwalten. Sobald die Hörprobe fertig ist, endet der Lauf. Welcher Dienst passt zu diesem Ablauf?

## Wie sollen die Daten geöffnet werden?

**H** Azure Blob Storage · **I** Verwalteter Azure-Datenträger · **J** Azure Files

8. Mehrere Windows-Arbeitsplätze sollen dieselben Tonaufnahmen über eine gemeinsame SMB-Dateifreigabe öffnen. Das Museum sucht dafür eine verwaltete Freigabe.
9. Der Audioguide greift über eine HTTP-Schnittstelle auf seinen Speicher zu. Die App fordert jede Aufnahme einzeln über ihren Objektnamen an.
10. Die Katalogsoftware auf einer Azure-VM braucht zusätzlichen, dauerhaften Speicher für ihre Daten. Das Gastbetriebssystem soll ihn als eigenen Datenträger sehen.

## Lösungen und die Details, auf die es ankommt

### Ressourcen und Standorte

1. **D – Ressourcengruppe.** Sie fasst die App und das Speicherkonto für die gemeinsame Verwaltung zusammen. Die Region der Ressourcengruppe gibt an, wo Azure die Metadaten zu den Ressourcen der Gruppe speichert. Die Ressourcen in der Gruppe können in anderen Regionen liegen. [Microsoft Learn zu Ressourcengruppen](https://learn.microsoft.com/de-de/azure/azure-resource-manager/management/overview#resource-groups) · [Microsoft Learn zum Standort einer Ressourcengruppe](https://learn.microsoft.com/de-de/azure/azure-resource-manager/management/overview#which-location-should-i-use-for-my-resource-group)
2. **C – Azure-Region.** Eine Region umfasst Azure-Rechenzentren in einem geografischen Gebiet. In diesem Fall wählt das Team erst das Gebiet für seinen Webdienst. In Fall 4 steht die Region bereits fest. [Microsoft Learn zu Azure-Regionen](https://learn.microsoft.com/de-de/azure/reliability/regions-overview)
3. **B – Abonnement.** Ein Abonnement kann mehrere Ressourcengruppen enthalten. Eine Verwaltungsgruppe kann wiederum mehrere Abonnements zusammenfassen. Die Reihenfolge von oben nach unten ist Verwaltungsgruppe → Abonnement → Ressourcengruppe → Ressource. Mit den [deutschsprachigen Lernkarten zu Azure RBAC](/de/catalog/packages/az-900-identitaet-zugriff-sicherheit/) übst du, welche Ressourcen die Berechtigungen einer Ressourcengruppe erben. [Microsoft Learn zu Azure-Verwaltungsebenen](https://learn.microsoft.com/de-de/azure/azure-resource-manager/management/overview#understand-scope) · [Microsoft Learn zu Verwaltungsgruppen](https://learn.microsoft.com/de-de/azure/governance/management-groups/overview)
4. **A – Verfügbarkeitszone.** Zonen sind getrennte Gruppen von Rechenzentren innerhalb einer Region. Sie haben unabhängige Stromversorgung, Kühlung und Netzinfrastruktur. Sind die beiden Instanzen auf verschiedene Zonen verteilt, kann die zweite bei einem Ausfall der ersten Zone weiterlaufen, sofern die Anwendung darauf ausgelegt ist. Ob diese Verteilung möglich ist, hängt von der Region und vom jeweiligen Dienst ab. Für den Weiterbetrieb beim Ausfall einer ganzen Region braucht die Anwendung einen Standort in einer weiteren Region. [Microsoft Learn zu Verfügbarkeitszonen](https://learn.microsoft.com/de-de/azure/reliability/availability-zones-overview)

Das Museum gibt der Ressourcengruppe aus Fall 1 das Tag `Projekt=Sonderausstellung`. Übernimmt ein neues Speicherkonto in der Gruppe dieses Tag automatisch? Das kannst du mit den [deutschsprachigen AZ-900-Karten zu Kosten, Verwaltung und Überwachung](/de/catalog/packages/az-900-kosten-verwaltung-monitoring/) üben.

### Hosting

5. **F – Azure App Service.** Auf Linux kann App Service die Web-App mit einer integrierten Python-Laufzeit ausführen. Das Team liefert den Anwendungscode und die Angaben zu den benötigten Paketen. [Microsoft Learn zu Python in App Service](https://learn.microsoft.com/de-de/azure/app-service/configure-language-python)
6. **E – Azure Virtual Machines.** Auf einer Windows-VM hat das Museum Kontrolle über das Gastbetriebssystem. Das Team kann den benötigten Windows-Dienst dort installieren und ist auch für die Wartung des Betriebssystems zuständig. [Microsoft Learn zu Azure-VMs](https://learn.microsoft.com/de-de/azure/virtual-machines/overview)
7. **G – Azure Container Apps.** Container Apps verwaltet die Infrastruktur für den Container. Ein ereignisgesteuerter Job kann starten, sobald Arbeit in der Warteschlange liegt, und endet, wenn die Hörprobe fertig ist. Für eine Web-App mit eigenem Container-Image käme auch App Service infrage. Hier passt ein Job, weil jeder Lauf eine begrenzte Aufgabe hat. [Microsoft Learn zu Container Apps](https://learn.microsoft.com/de-de/azure/container-apps/overview) · [Microsoft Learn zu Jobs in Container Apps](https://learn.microsoft.com/de-de/azure/container-apps/jobs) · [Microsoft Learn zu App Service](https://learn.microsoft.com/de-de/azure/app-service/overview)

### Speicher

8. **J – Azure Files.** Der Dienst bietet verwaltete Dateifreigaben, unter anderem über SMB. Mehrere Arbeitsplätze können dieselbe Freigabe einbinden und die Aufnahmen darin als Dateien öffnen. [Microsoft Learn zu Azure Files](https://learn.microsoft.com/de-de/azure/storage/files/storage-files-introduction)
9. **H – Azure Blob Storage.** Der Dienst speichert die Tonaufnahmen als Objekte, die die App über ihre Namen einzeln abrufen kann. Der Zugriff als Objekt ist hier das entscheidende Detail. Auch Azure Files hat eine REST-Schnittstelle. [Microsoft Learn zu Azure Blob Storage](https://learn.microsoft.com/de-de/azure/storage/blobs/storage-blobs-introduction) · [Microsoft Learn zu den Zugriffsarten von Azure Files](https://learn.microsoft.com/de-de/azure/storage/files/storage-files-introduction)
10. **I – Verwalteter Azure-Datenträger.** Die VM braucht in diesem Fall Blockspeicher, also Speicher, den ihr Gastbetriebssystem wie einen zusätzlichen Datenträger verwenden kann. Die Dateifreigabe aus Fall 8 stellt mehreren Rechnern dieselben Dateien in einem gemeinsamen Verzeichnis bereit. [Microsoft Learn zu verwalteten Datenträgern](https://learn.microsoft.com/de-de/azure/virtual-machines/managed-disks-overview)

Was ändert sich, wenn das Museum die Originalaufnahmen nur noch selten braucht, der Audioguide seine Kopien aber beim Antippen abspielen soll? Die Kopien im Blob Storage brauchen dafür eine Online-Zugriffsebene. Für die Originale kommt die Archivebene infrage, wenn das Speicherkonto sie unterstützt und das Museum beim Abruf warten kann. Dort sind die Blobdaten offline. Lesbar sind sie erst nach der Rehydrierung. Dazu wechselt der Blob auf eine Onlineebene oder Azure stellt dort eine lesbare Kopie bereit. Beim Kopieren bleibt der ursprüngliche Blob im Archiv. [Microsoft Learn zu Blob-Zugriffsebenen](https://learn.microsoft.com/de-de/azure/storage/blobs/access-tiers-overview) · [Microsoft Learn zur Rehydrierung archivierter Blobs](https://learn.microsoft.com/de-de/azure/storage/blobs/archive-rehydrate-overview)

## Versuch es morgen noch einmal ohne Buchstaben

Decke die Auswahl und die Lösungen ab. Lies Fall 8 noch einmal und sag aus dem Kopf „Azure Files, weil mehrere Rechner dieselbe SMB-Freigabe brauchen“. Schau danach nach, ob sowohl der Dienst als auch der Grund stimmen. Wenn du bei einem Fall stockst, geh ihn am nächsten Lerntag noch einmal durch. Die Antwort nach einer Pause selbst abzurufen kann dir helfen, die Unterscheidung länger zu behalten. [Studie zum Abrufen in zeitlichen Abständen](https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Bauernschmidt_JEPLMC.pdf)

Mit den [26 deutschsprachigen Karteikarten zu Azure-Architektur, Hosting und Speicher](/de/catalog/packages/az-900-azure-architektur-hosting-speicher-deutsch/) kannst du weitere kurze Fälle aus dem Kopf beantworten.

Die Übungsfälle und der Textentwurf entstanden mit KI-Unterstützung. Die Angaben zu Azure wurden anhand der verlinkten Microsoft-Learn-Dokumentation geprüft.
