import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Ókeypis til að byrja. Premium fyrir meiri gervigreind.",
  description:
    "Premium veitir aðgang að útlitsstillingum og allt að 1.000 skilaboðum í gervigreindarspjalli á mánuði. Fáist stillingarnar sér veitir eingreiðsla varanlegan aðgang án fleiri skilaboða. Gestir í appinu fá 3 á mánuði (UTC), alls 7 eftir innskráningu.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Ókeypis til að byrja. Premium fyrir meiri gervigreind.",
      intro:
        "Rifjaðu upp og samstilltu ókeypis án kreditkorts. Veldu mánaðaráskrift að Premium eða keyptu aðeins útlitsstillingar ef þær eru í boði sér. Ef þú hýsir Nibomo sjálfur greiðirðu fyrir AWS og gervigreind.",
      tiers: [
        {
          type: "auth_tier",
          name: "Ókeypis",
          price: "Ókeypis",
          highlighted: true,
          bullets: [
            "Gestir í appinu fá 3 skilaboð í gervigreindarspjalli á mánuði (UTC). Þau teljast með í þeim 7 eftir innskráningu. Gestir á vefnum fá sérstakan prufuaðgang.",
            "Notaðu þinn eigin OpenAI API-lykil; notkun hans telst ekki með í mánaðarlega hámarkinu",
            "Samstilling milli vefs, iOS og Android innifalin",
            "Engir áskriftarbundnir kvótar á spjöld, skrár eða heildargeymslu; venjuleg tæknileg mörk á hverja skrá og hverja aðgerð gilda áfram",
            "Flyttu spjöld, merki og miðla inn og út milli hýstra og sjálfhýstra uppsetninga",
            "Innskráning án lykilorðs með einnota kóða í tölvupósti",
          ],
          cta: {
            label: "Nota hýstu útgáfuna ókeypis",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Mánaðaráskrift",
          highlighted: false,
          bullets: [
            "Nýir áskrifendur sem uppfylla skilyrðin geta prófað Premium ókeypis í 7 daga. Skrá þarf greiðslumáta",
            "Allt að 1.000 skilaboð í gervigreindarspjalli á mánuði",
            "Þemu, litir, hreyfimyndir og ábendingar",
            "Allt sem er innifalið í ókeypis leiðinni",
            "Ein áskrift fyrir aðganginn þinn á vefnum, iOS og Android",
            "Staðlað vefverð er með sköttum. Svæðisbundin tilboð og tilboð í forritaverslunum geta verið mismunandi; lokaverð birtist fyrir kaup.",
            "Endurnýjast mánaðarlega; segðu upp hvenær sem er og haltu aðgangi til loka tímabilsins",
          ],
          cta: {
            label: "Opna forritið",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Eigin hýsing",
          price: "Ókeypis",
          highlighted: false,
          bullets: [
            "Forrit og AWS CDK-innviðir í opnum hugbúnaði",
            "Heil útgáfuleið á AWS auk staðbundinnar þróunaruppsetningar með Docker og Postgres",
            "Þú útvegar og viðheldur innviðum, tölvupósti, vöktun og aðgangslyklum að gervigreind",
            "Þú greiðir kostnað af innviðum og þjónustu þriðja aðila",
            "Flyttu spjöld, merki og miðla inn og út milli hýstra og sjálfhýstra uppsetninga",
          ],
          cta: {
            label: "Setja upp eigin hýsingu frá GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
