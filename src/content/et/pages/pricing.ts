import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Alusta tasuta. Premiumiga rohkem AI-d.",
  description:
    "Premium sisaldab välimuse seadeid ja kuni 1000 AI-sõnumit kuus. Kui seadeid saab eraldi osta, saad need ühe maksega jäädavalt ning sõnumilimiit ei muutu. Külalisena saad rakenduses saata 3 sõnumit kuus (UTC), pärast sisselogimist kokku 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Alusta tasuta. Premiumiga rohkem AI-d.",
      intro:
        "Korda ja sünkrooni tasuta ilma krediitkaardita. Vali Premiumi kuutellimus või osta ainult välimuse seaded, kui neid pakutakse eraldi. Kui majutad Nibomot ise, maksad AWS-i ja AI eest.",
      tiers: [
        {
          type: "auth_tier",
          name: "Tasuta",
          price: "Tasuta",
          highlighted: true,
          bullets: [
            "Rakenduses on külalisel 3 AI-sõnumit kuus (UTC). Need arvestatakse sisselogimisel 7 sõnumi limiidi sisse. Veebis on külalistel eraldi proovivõimalus.",
            "Kasuta oma OpenAI API võtit; selle kasutust kuulimiidi hulka ei arvestata",
            "Sünkroonimine veebi, iOS-i ja Androidi vahel on kaasas",
            "Paketipõhiseid piiranguid kaartidele, failidele ega kogumahule ei ole; kehtivad tavapärased faili- ja toimingupõhised tehnilised piirid",
            "Kaartide, siltide ja meedia import ja eksport majutatud ja ise majutatud paigalduste vahel",
            "Paroolita sisselogimine ühekordse e-posti koodiga",
          ],
          cta: {
            label: "Kasuta majutatud rakendust tasuta",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Kuutellimus",
          highlighted: false,
          bullets: [
            "Tingimustele vastavad uued tellijad saavad Premiumi 7 päeva tasuta proovida. Makseviisi lisamine on kohustuslik",
            "Kuni 1000 AI-vestlussõnumit kuus",
            "Teemad, värvid, animatsioonid ja vihjed",
            "Kõik, mis on paketis Tasuta",
            "Üks tellimus sinu kontole veebis, iOS-is ja Androidis",
            "Veebi tavahind sisaldab makse. Piirkondlikud ja rakendusepoodide pakkumised võivad erineda; lõplik hind kuvatakse enne ostmist.",
            "Uueneb igakuiselt; saad igal ajal tühistada ja ligipääs säilib perioodi lõpuni",
          ],
          cta: {
            label: "Ava rakendus",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Ise majutatud",
          price: "Tasuta",
          highlighted: false,
          bullets: [
            "Avatud lähtekoodiga rakendus ja AWS CDK taristu",
            "Täielik AWS-i juurutusvoog ning kohalik Docker/Postgres arenduskeskkond",
            "Taristu, e-posti, seire ja AI ligipääsuvõtmed hangid ja hooldad ise",
            "Taristu ja kolmandate osapoolte teenuste kulud maksad sina",
            "Kaartide, siltide ja meedia import ja eksport majutatud ja ise majutatud paigalduste vahel",
          ],
          cta: {
            label: "Majuta ise GitHubi kaudu",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
