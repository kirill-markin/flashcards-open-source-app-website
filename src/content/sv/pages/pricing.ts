import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Börja gratis. Premium för mer AI.",
  description:
    "Premium ger dig stilar och upp till 1 000 AI-meddelanden per månad. Där engångsköp erbjuds kan du behålla stilarna för alltid utan att din nuvarande AI-gräns höjs. Som gäst i appen får du 3 meddelanden per månad (UTC), totalt 7 när du loggat in.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Börja gratis. Premium för mer AI.",
      intro:
        "Repetera och synka gratis utan kreditkort. Välj Premium per månad eller köp bara stilarna om det alternativet finns. Om du kör Nibomo själv står du för kostnaderna för AWS och AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratis",
          price: "Gratis",
          highlighted: true,
          bullets: [
            "De 3 AI-meddelanden du får per månad (UTC) som gäst i appen räknas in i de 7 du har efter inloggning. Webbgäster har en egen provperiod.",
            "Använd din egen OpenAI API-nyckel; användningen med den räknas inte mot månadsgränsen",
            "Synk mellan webben, iOS och Android ingår",
            "Inga planbaserade kvoter på kort, filer eller total lagring; vanliga tekniska gränser per fil och per åtgärd gäller",
            "Importera och exportera kort, taggar och media mellan molndrift och egen installation",
            "Inloggning utan lösenord med en engångskod via e-post",
          ],
          cta: {
            label: "Använd molnappen gratis",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Månadsabonnemang",
          highlighted: false,
          bullets: [
            "Nya prenumeranter som uppfyller villkoren kan prova Premium gratis i 7 dagar. En betalningsmetod krävs",
            "Upp till 1 000 meddelanden i AI-chatten per månad",
            "Teman, färger, animationer och tips",
            "Allt i Gratis",
            "En prenumeration för ditt konto på webben, iOS och Android",
            "Standardpriset på webben inkluderar skatter. Regionala erbjudanden och butikserbjudanden kan skilja sig åt; slutpriset visas före köp.",
            "Förnyas varje månad; säg upp när som helst och behåll åtkomsten till periodens slut",
          ],
          cta: {
            label: "Öppna appen",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Egen server",
          price: "Gratis",
          highlighted: false,
          bullets: [
            "Applikation och AWS CDK-infrastruktur med öppen källkod",
            "Komplett väg för AWS-driftsättning plus en lokal utvecklingsmiljö med Docker/Postgres",
            "Du tillhandahåller och underhåller infrastruktur, e-post, övervakning och AI-uppgifter",
            "Du betalar kostnaderna för infrastruktur och tredjepartsleverantörer",
            "Importera och exportera kort, taggar och media mellan molndrift och egen installation",
          ],
          cta: {
            label: "Kör själv från GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
