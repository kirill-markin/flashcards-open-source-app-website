import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Anza bila malipo. Premium kwa AI zaidi.",
  description:
    "Premium inajumuisha mitindo na hadi ujumbe 1,000 wa AI kwa mwezi. Ikiwa inauzwa kando, lipa mara moja upate mitindo ya kudumu bila kuongeza kikomo. Mgeni kwenye programu ana ujumbe 3 kwa mwezi (UTC), na jumla ya 7 baada ya kuingia.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Anza bila malipo. Premium kwa AI zaidi.",
      intro:
        "Rudia na usawazishe kadi bila malipo wala kadi ya mkopo. Chagua usajili wa kila mwezi wa Premium au ununue mitindo pekee ikiwa inauzwa kando. Ukipangisha Nibomo mwenyewe, unalipia huduma za AWS na AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Bila malipo",
          price: "Bila malipo",
          highlighted: true,
          bullets: [
            "Mgeni kwenye programu ana ujumbe 3 wa AI kwa mwezi (UTC). Ujumbe aliotuma huhesabiwa katika jumla ya 7 baada ya kuingia. Wageni wa wavuti wana jaribio tofauti.",
            "Tumia ufunguo wako mwenyewe wa OpenAI API; matumizi yake hayahesabiwi kwenye kikomo cha kila mwezi",
            "Usawazishaji kati ya wavuti, iOS na Android umejumuishwa",
            "Hakuna mgao unaotegemea mpango kwa kadi, faili au hifadhi yote; mipaka ya kawaida ya kiufundi kwa kila faili na kila operesheni inatumika",
            "Leta na utoe kadi, lebo na maudhui kati ya usakinishaji uliopangishwa na ule uliojipangia mwenyewe",
            "Kuingia bila nenosiri kwa msimbo wa mara moja unaotumwa kwa barua pepe",
          ],
          cta: {
            label: "Tumia programu iliyopangishwa bila malipo",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Usajili wa kila mwezi",
          highlighted: false,
          bullets: [
            "Wasajili wapya wanaostahiki wanaweza kujaribu Premium bila malipo kwa siku 7. Ni lazima waweke njia ya malipo",
            "Hadi ujumbe 1,000 wa gumzo la AI kwa mwezi",
            "Mandhari, rangi, uhuishaji na vidokezo",
            "Kila kitu kilicho kwenye mpango wa Bila malipo",
            "Usajili mmoja kwa akaunti yako kwenye wavuti, iOS na Android",
            "Bei ya kawaida ya wavuti inajumuisha kodi. Ofa za kikanda na za maduka zinaweza kutofautiana; bei ya mwisho huonyeshwa kabla ya kununua.",
            "Hujisasisha kila mwezi; ghairi wakati wowote na uendelee kuwa na ufikiaji hadi mwisho wa kipindi",
          ],
          cta: {
            label: "Fungua programu",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Iliyojipangia mwenyewe",
          price: "Bila malipo",
          highlighted: false,
          bullets: [
            "Programu ya chanzo huria na miundombinu ya AWS CDK",
            "Njia kamili ya usambazaji wa AWS pamoja na mpangilio wa uendelezaji wa ndani wa Docker/Postgres",
            "Wewe hutoa na kudumisha miundombinu, barua pepe, ufuatiliaji na vitambulisho vya AI",
            "Wewe hulipia gharama za miundombinu na za watoa huduma wengine",
            "Leta na utoe kadi, lebo na maudhui kati ya usakinishaji uliopangishwa na ule uliojipangia mwenyewe",
          ],
          cta: {
            label: "Jipangie mwenyewe kutoka GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
