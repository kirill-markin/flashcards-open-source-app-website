import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Pradėkite nemokamai. Daugiau DI – su Premium.",
  description:
    "„Premium“ apima išvaizdos nuostatas ir iki 1 000 DI žinučių per mėnesį. Jei nuostatos parduodamos atskirai, mokate kartą ir jos lieka visam laikui, o limitas nesikeičia. Svečias programėlėje turi 3 žinutes per mėnesį (UTC), prisijungęs – iš viso 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Pradėkite nemokamai. Daugiau DI – su Premium.",
      intro:
        "Kartokite ir sinchronizuokite nemokamai, be banko kortelės. Rinkitės mėnesinę „Premium“ prenumeratą arba įsigykite tik išvaizdos nuostatas, jei jos parduodamos atskirai. Jei prieglobą tvarkote patys, mokate už AWS ir DI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Nemokamas",
          price: "Nemokamai",
          highlighted: true,
          bullets: [
            "Svečias programėlėje gali siųsti 3 DI žinutes per mėnesį (UTC). Jos įeina į bendrą 7 žinučių limitą prisijungus. Naršyklėje svečiams skirtas atskiras bandymas.",
            "Galite naudoti savo OpenAI API raktą; su juo pateiktos užklausos į mėnesio limitą neįskaičiuojamos",
            "Sinchronizavimas tarp naršyklės, iOS ir Android įskaičiuotas",
            "Nėra plano kvotų kortelėms, failams ar bendrai saugyklai; galioja įprasti techniniai vieno failo ir vienos operacijos apribojimai",
            "Importuokite ir eksportuokite korteles, žymas ir mediją tarp mūsų talpinamos ir savame serveryje įdiegtos versijos",
            "Prisijungimas be slaptažodžio vienkartiniu kodu el. paštu",
          ],
          cta: {
            label: "Naudotis mūsų talpinama programėle nemokamai",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Mėnesinė prenumerata",
          highlighted: false,
          bullets: [
            "Reikalavimus atitinkantys nauji prenumeratoriai gali nemokamai išbandyti „Premium“ 7 dienas. Būtina nurodyti mokėjimo būdą",
            "Iki 1 000 žinučių pokalbyje su DI per mėnesį",
            "Temos, spalvos, animacijos ir patarimai",
            "Viskas, kas įeina į planą „Nemokamas“",
            "Viena prenumerata jūsų paskyrai naršyklėje, iOS ir Android",
            "Į standartinę kainą žiniatinklyje įskaičiuoti mokesčiai. Regioniniai ir programėlių parduotuvių pasiūlymai gali skirtis; galutinė kaina rodoma prieš perkant.",
            "Pratęsiama kas mėnesį; atšaukite bet kada, o prieiga išliks iki laikotarpio pabaigos",
          ],
          cta: {
            label: "Atidaryti programėlę",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Savame serveryje",
          price: "Nemokamai",
          highlighted: false,
          bullets: [
            "Atvirojo kodo programa ir AWS CDK infrastruktūra",
            "Pilnas diegimo AWS kelias ir vietinė Docker/Postgres kūrimo aplinka",
            "Infrastruktūrą, el. paštą, stebėseną ir DI prieigos duomenis parūpinate ir prižiūrite patys",
            "Apmokate infrastruktūros ir trečiųjų šalių tiekėjų išlaidas",
            "Importuokite ir eksportuokite korteles, žymas ir mediją tarp mūsų talpinamos ir savame serveryje įdiegtos versijos",
          ],
          cta: {
            label: "Talpinkite savame serveryje iš GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
