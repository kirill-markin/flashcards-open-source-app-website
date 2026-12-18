import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Začněte zdarma. Premium pro víc AI.",
  description:
    "Premium zahrnuje nastavení vzhledu a až 1 000 zpráv v AI chatu měsíčně. Pokud je v nabídce jednorázový nákup, získáte vzhled natrvalo bez zvýšení limitu. Jako host máte v aplikaci 3 zprávy měsíčně (UTC), po přihlášení celkem 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Začněte zdarma. Premium pro víc AI.",
      intro:
        "Opakujte si a synchronizujte zdarma bez platební karty. Zvolte měsíční předplatné Premium nebo si kupte jen nastavení vzhledu, pokud je v nabídce samostatně. Při vlastním hostování hradíte náklady na AWS a AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Zdarma",
          price: "Zdarma",
          highlighted: true,
          bullets: [
            "Jako host máte v aplikaci 3 zprávy v AI chatu měsíčně (UTC). Po přihlášení se počítají do celkového limitu 7 zpráv. Hosté na webu mají vlastní zkušební přístup.",
            "Použijte vlastní klíč k OpenAI API; jeho využití se nezapočítává do měsíčního limitu",
            "Synchronizace mezi webem, iOS a Androidem v ceně",
            "Žádné tarifní kvóty na kartičky, soubory ani celkové úložiště; platí běžné technické limity na jeden soubor a na jednu operaci",
            "Import a export kartiček, štítků a médií mezi hostovanou a vlastní instalací",
            "Přihlášení bez hesla jednorázovým kódem z e-mailu",
          ],
          cta: {
            label: "Používat hostovanou aplikaci zdarma",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Měsíční předplatné",
          highlighted: false,
          bullets: [
            "Noví předplatitelé, kteří splní podmínky, si mohou Premium vyzkoušet na 7 dní zdarma. Je nutné zadat platební metodu",
            "Až 1 000 zpráv v AI chatu měsíčně",
            "Motivy, barvy, animace a tipy",
            "Vše z tarifu Zdarma",
            "Jedno předplatné pro váš účet na webu, v iOS i Androidu",
            "Standardní cena na webu zahrnuje daně. Regionální nabídky a nabídky obchodů se mohou lišit; konečná cena se zobrazí před nákupem.",
            "Obnovuje se měsíčně; zrušit ho můžete kdykoli a přístup vám zůstane do konce období",
          ],
          cta: {
            label: "Otevřít aplikaci",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Vlastní hostování",
          price: "Zdarma",
          highlighted: false,
          bullets: [
            "Aplikace s otevřeným zdrojovým kódem a infrastruktura AWS CDK",
            "Kompletní postup nasazení na AWS a k tomu místní vývojové prostředí s Dockerem a Postgresem",
            "Infrastrukturu, e-mail, monitoring a přístupové údaje k AI si zajišťujete a spravujete sami",
            "Náklady na infrastrukturu a poskytovatele třetích stran hradíte vy",
            "Import a export kartiček, štítků a médií mezi hostovanou a vlastní instalací",
          ],
          cta: {
            label: "Hostovat vlastní instanci z GitHubu",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
