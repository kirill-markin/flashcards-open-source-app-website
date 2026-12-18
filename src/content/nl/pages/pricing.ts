import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratis om te beginnen. Premium voor meer AI.",
  description:
    "Premium geeft je stijlen en tot 1.000 AI-berichten per maand. Als de stijlen los te koop zijn, houd je ze na één betaling voorgoed. Je huidige AI-limiet gaat niet omhoog. Als gast in de app krijg je 3 berichten per maand (UTC), na inloggen 7 in totaal.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratis om te beginnen. Premium voor meer AI.",
      intro:
        "Herhaal en synchroniseer gratis zonder creditcard. Kies het maandabonnement op Premium of koop alleen de stijlen als die optie beschikbaar is. Host je Nibomo zelf, dan betaal je voor AWS en AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratis",
          price: "Gratis",
          highlighted: true,
          bullets: [
            "De 3 AI-berichten per maand (UTC) als gast in de app tellen mee voor de 7 na het inloggen. Webgasten krijgen een aparte proefperiode.",
            "Gebruik je eigen OpenAI API-sleutel; verbruik daarmee telt niet mee voor de maandlimiet",
            "Synchronisatie tussen web, iOS en Android inbegrepen",
            "Geen abonnementslimieten op kaarten, bestanden of totale opslag; normale technische limieten per bestand en per bewerking gelden wel",
            "Kaarten, tags en media importeren en exporteren tussen gehoste en zelf gehoste installaties",
            "Aanmelden zonder wachtwoord met een eenmalige code per e-mail",
          ],
          cta: {
            label: "De gehoste app gratis gebruiken",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Maandabonnement",
          highlighted: false,
          bullets: [
            "Nieuwe abonnees die in aanmerking komen, kunnen Premium 7 dagen gratis proberen. Een betaalmethode is vereist",
            "Tot 1.000 AI-chatberichten per maand",
            "Thema’s, kleuren, animaties en tips",
            "Alles uit Gratis",
            "Eén abonnement voor je account op web, iOS en Android",
            "De standaardprijs op het web is inclusief belastingen. Regionale aanbiedingen en aanbiedingen in appstores kunnen verschillen; de definitieve prijs wordt vóór aankoop getoond.",
            "Wordt maandelijks verlengd; altijd opzegbaar en je houdt toegang tot het einde van de periode",
          ],
          cta: {
            label: "App openen",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Zelf gehost",
          price: "Gratis",
          highlighted: false,
          bullets: [
            "Open-source applicatie en AWS CDK-infrastructuur",
            "Volledig AWS-deploymentpad plus een lokale ontwikkelomgeving met Docker/Postgres",
            "Je levert en onderhoudt zelf infrastructuur, e-mail, monitoring en AI-credentials",
            "Je betaalt de kosten voor infrastructuur en externe providers",
            "Kaarten, tags en media importeren en exporteren tussen gehoste en zelf gehoste installaties",
          ],
          cta: {
            label: "Zelf hosten via GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
