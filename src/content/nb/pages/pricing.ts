import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Kom i gang gratis. Mer KI med Premium.",
  description:
    "Premium gir deg stiler og opptil 1 000 KI-meldinger i måneden. Der engangskjøp tilbys, kan du beholde stilene for alltid uten at den nåværende KI-grensen din øker. Som gjest i appen får du 3 meldinger i måneden (UTC), totalt 7 etter innlogging.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Kom i gang gratis. Mer KI med Premium.",
      intro:
        "Repeter og synkroniser gratis uten kredittkort. Velg månedsabonnement på Premium eller kjøp bare stilene hvis de selges separat. Drifter du Nibomo selv, betaler du for AWS og KI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratis",
          price: "Gratis",
          highlighted: true,
          bullets: [
            "De 3 KI-meldingene du får i måneden (UTC) som gjest i appen, teller med i de 7 etter innlogging. Gjester på nett har en egen prøveperiode.",
            "Bruk din egen OpenAI API-nøkkel; bruken av den teller ikke mot månedsgrensen",
            "Synkronisering på tvers av web, iOS og Android inkludert",
            "Ingen abonnementsbaserte kvoter på kort, filer eller total lagring; vanlige tekniske grenser per fil og per operasjon gjelder",
            "Importer og eksporter kort, tagger og medier mellom hostede og selvhostede installasjoner",
            "Innlogging uten passord med en engangskode på e-post",
          ],
          cta: {
            label: "Bruk den hostede appen gratis",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Månedsabonnement",
          highlighted: false,
          bullets: [
            "Nye abonnenter som oppfyller vilkårene, kan prøve Premium gratis i 7 dager. Du må oppgi en betalingsmåte",
            "Opptil 1 000 meldinger i KI-chatten per måned",
            "Temaer, farger, animasjoner og tips",
            "Alt i Gratis",
            "Ett abonnement for kontoen din på web, iOS og Android",
            "Standardprisen på nettet inkluderer skatter og avgifter. Regionale tilbud og butikktilbud kan variere; den endelige prisen vises før kjøp.",
            "Fornyes månedlig; si opp når som helst og behold tilgangen ut perioden",
          ],
          cta: {
            label: "Åpne appen",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Selvhostet",
          price: "Gratis",
          highlighted: false,
          bullets: [
            "Applikasjon med åpen kildekode og AWS CDK-infrastruktur",
            "Full utrullingsvei på AWS pluss et lokalt utviklingsoppsett med Docker/Postgres",
            "Du skaffer og vedlikeholder infrastruktur, e-post, overvåking og KI-legitimasjon",
            "Du betaler kostnadene for infrastruktur og tredjepartsleverandører",
            "Importer og eksporter kort, tagger og medier mellom hostede og selvhostede installasjoner",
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
