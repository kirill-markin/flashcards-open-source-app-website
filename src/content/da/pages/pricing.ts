import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratis at komme i gang. Premium for mere AI.",
  description:
    "Premium giver dig stilarter og op til 1.000 AI-beskeder om måneden. Hvis de sælges separat, får du stilene for altid med én betaling, uden at din nuværende AI-grænse stiger. Som gæst i appen har du 3 beskeder pr. måned (UTC), i alt 7 efter login.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratis at komme i gang. Premium for mere AI.",
      intro:
        "Repetér og synkroniser gratis uden kreditkort. Vælg et månedsabonnement på Premium, eller køb kun stilene, hvis de fås separat. Hvis du selv hoster Nibomo, betaler du for AWS og AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratis",
          price: "Gratis",
          highlighted: true,
          bullets: [
            "De 3 AI-beskeder om måneden (UTC) som gæst i appen tæller med i de 7 efter login. Gæster på nettet har en særskilt prøveperiode.",
            "Brug din egen OpenAI API-nøgle; forbruget tæller ikke med i den månedlige grænse",
            "Synkronisering på tværs af web, iOS og Android inkluderet",
            "Ingen abonnementsbaserede kvoter på kort, filer eller samlet lagerplads; normale tekniske grænser pr. fil og pr. handling gælder",
            "Importér og eksportér kort, tags og medier mellem hostede og selvhostede installationer",
            "Login uden adgangskode med en engangskode på e-mail",
          ],
          cta: {
            label: "Brug den hostede app gratis",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Månedsabonnement",
          highlighted: false,
          bullets: [
            "Nye abonnenter, der opfylder betingelserne, kan prøve Premium gratis i 7 dage. Det kræver en betalingsmetode",
            "Op til 1.000 beskeder i AI-chatten om måneden",
            "Temaer, farver, animationer og tip",
            "Alt i Gratis",
            "Ét abonnement til din konto på web, iOS og Android",
            "Standardprisen på nettet er inklusive skatter og afgifter. Regionale tilbud og butikstilbud kan variere; den endelige pris vises før køb.",
            "Fornyes hver måned; du kan opsige når som helst og beholder adgangen til periodens udløb",
          ],
          cta: {
            label: "Åbn app",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Selvhostet",
          price: "Gratis",
          highlighted: false,
          bullets: [
            "Open source-applikation og AWS CDK-infrastruktur",
            "Fuld vej til AWS-udrulning plus en lokal opsætning med Docker/Postgres til udvikling",
            "Du leverer og vedligeholder infrastruktur, e-mail, overvågning og AI-nøgler",
            "Du betaler for infrastruktur og tredjepartsudbydere",
            "Importér og eksportér kort, tags og medier mellem hostede og selvhostede installationer",
          ],
          cta: {
            label: "Selvhost fra GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
