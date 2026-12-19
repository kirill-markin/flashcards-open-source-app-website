import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Začnite zadarmo. Viac AI s Premium.",
  description:
    "Premium zahŕňa nastavenia vzhľadu a až 1 000 správ v AI chate mesačne. Ak je v ponuke jednorazový nákup, vzhľad získate natrvalo bez zvýšenia limitu. Ako hosť máte v aplikácii 3 správy mesačne (UTC), po prihlásení spolu 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Začnite zadarmo. Viac AI s Premium.",
      intro:
        "Opakujte si a synchronizujte zadarmo bez platobnej karty. Vyberte si mesačné predplatné Premium alebo si kúpte len nastavenia vzhľadu, ak sú v ponuke samostatne. Pri vlastnom hostingu platíte za AWS a AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Bezplatný",
          price: "Zadarmo",
          highlighted: true,
          bullets: [
            "Ako hosť máte v aplikácii 3 správy v AI chate mesačne (UTC). Po prihlásení sa rátajú do limitu 7 správ. Hostia na webe majú osobitný skúšobný prístup.",
            "Použite vlastný kľúč OpenAI API; jeho používanie sa nezapočítava do mesačného limitu",
            "Synchronizácia medzi webom, iOS a Androidom v cene",
            "Žiadne tarifné kvóty na kartičky, súbory ani celkové úložisko; platia bežné technické limity na jeden súbor a na jednu operáciu",
            "Import a export kartičiek, štítkov a médií medzi hosťovanou a vlastnou inštaláciou",
            "Prihlásenie bez hesla jednorazovým kódom z e-mailu",
          ],
          cta: {
            label: "Používať hosťovanú aplikáciu zadarmo",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Mesačné predplatné",
          highlighted: false,
          bullets: [
            "Noví predplatitelia, ktorí spĺňajú podmienky, si môžu Premium vyskúšať na 7 dní zadarmo. Vyžaduje sa spôsob platby",
            "Až 1 000 správ v AI chate mesačne",
            "Motívy, farby, animácie a tipy",
            "Všetko z bezplatného plánu",
            "Jedno predplatné pre váš účet na webe, v iOS aj Androide",
            "Štandardná cena na webe zahŕňa dane. Regionálne ponuky a ponuky obchodov sa môžu líšiť; konečná cena sa zobrazí pred nákupom.",
            "Obnovuje sa mesačne; zrušiť ho môžete kedykoľvek a prístup vám zostane do konca obdobia",
          ],
          cta: {
            label: "Otvoriť aplikáciu",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Vlastné hosťovanie",
          price: "Zadarmo",
          highlighted: false,
          bullets: [
            "Aplikácia s otvoreným zdrojovým kódom a infraštruktúra AWS CDK",
            "Kompletný postup nasadenia na AWS a k tomu lokálne vývojové prostredie s Dockerom a Postgresom",
            "Infraštruktúru, e-mail, monitoring a prístupové údaje k AI si zabezpečujete a spravujete sami",
            "Náklady na infraštruktúru a poskytovateľov tretích strán hradíte vy",
            "Import a export kartičiek, štítkov a médií medzi hosťovanou a vlastnou inštaláciou",
          ],
          cta: {
            label: "Spustiť vlastnú inštanciu z GitHubu",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
