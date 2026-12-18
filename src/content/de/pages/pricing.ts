import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Kostenlos starten. Premium für mehr KI.",
  description:
    "Das Premium-Monatsabo bietet Designs und bis zu 1.000 KI-Nachrichten. Der Einmalkauf, sofern verfügbar, gibt dir die Designs dauerhaft, ohne dein aktuelles KI-Limit zu erhöhen. Pro Monat (UTC) hast du als App-Gast 3 Nachrichten, angemeldet insgesamt 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Kostenlos starten. Premium für mehr KI.",
      intro:
        "Lerne und synchronisiere kostenlos ohne Kreditkarte. Wähle das Premium-Monatsabo oder, falls verfügbar, den Einzelkauf der Designs. Beim Selbsthosting trägst du die Kosten für AWS und KI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Kostenlos",
          price: "Kostenlos",
          highlighted: true,
          bullets: [
            "Die 3 KI-Nachrichten pro Monat (UTC) als App-Gast zählen zu den 7 nach der Anmeldung. Für Gäste im Browser gibt es eine eigene Testphase.",
            "Nutze deinen eigenen OpenAI-API-Schlüssel; diese Nutzung zählt nicht zum monatlichen Limit",
            "Synchronisierung zwischen Web, iOS und Android inklusive",
            "Keine tarifabhängigen Kontingente für Karten, Dateien oder Gesamtspeicher; normale technische Limits pro Datei und Vorgang gelten",
            "Import und Export von Karten, Tags und Medien zwischen gehosteten und selbst gehosteten Installationen",
            "Passwortlose Anmeldung mit einem Einmalcode per E-Mail",
          ],
          cta: {
            label: "Gehostete App kostenlos nutzen",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Monatsabo",
          highlighted: false,
          bullets: [
            "Berechtigte Neuabonnenten können Premium 7 Tage kostenlos testen. Eine Zahlungsmethode ist erforderlich",
            "Bis zu 1.000 KI-Chatnachrichten pro Monat",
            "Designs, Farben, Animationen und Hinweise",
            "Alles aus dem kostenlosen Tarif",
            "Ein Abonnement für dein Konto im Web, auf iOS und Android",
            "Der Standardpreis im Web enthält Steuern. Regionale Angebote und Store-Angebote können abweichen; der endgültige Preis wird vor dem Kauf angezeigt.",
            "Verlängert sich monatlich; jederzeit kündbar, der Zugang bleibt bis zum Ende des Zeitraums bestehen",
          ],
          cta: {
            label: "App öffnen",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Selbst gehostet",
          price: "Kostenlos",
          highlighted: false,
          bullets: [
            "Anwendung und AWS-CDK-Infrastruktur sind Open Source",
            "Vollständiger AWS-Deployment-Pfad und lokale Entwicklungsumgebung mit Docker/Postgres",
            "Du stellst Infrastruktur sowie Zugangsdaten für E-Mail, Monitoring und KI bereit und wartest sie",
            "Du trägst die Kosten für Infrastruktur und Drittanbieter",
            "Import und Export von Karten, Tags und Medien zwischen gehosteten und selbst gehosteten Installationen",
          ],
          cta: {
            label: "Über GitHub selbst hosten",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
