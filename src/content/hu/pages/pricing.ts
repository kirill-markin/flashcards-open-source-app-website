import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Ingyenes kezdés. Több AI a Premiummal.",
  description:
    "A Premium egyéni megjelenést és havi legfeljebb 1000 AI-üzenetet kínál. Ha elérhető az egyszeri vásárlás, a beállítások örökre megmaradnak, a keret nem nő. Az alkalmazásban vendégként havi 3, belépés után összesen 7 üzeneted van (UTC szerint).",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Ingyenes kezdés. Több AI a Premiummal.",
      intro:
        "Ismételj és szinkronizálj ingyen, bankkártya nélkül. Válaszd a havi Premium-előfizetést, vagy vedd meg csak a megjelenési beállításokat, ha külön is elérhetők. Saját üzemeltetésnél az AWS és az AI költségeit te fizeted.",
      tiers: [
        {
          type: "auth_tier",
          name: "Ingyenes",
          price: "Ingyenes",
          highlighted: true,
          bullets: [
            "Az alkalmazásban vendégként havi 3 AI-üzeneted van (UTC szerint). Ezek beleszámítanak a belépés utáni 7 üzenetbe. A weben a vendégeknek külön próba jár.",
            "Használd a saját OpenAI API-kulcsodat; az ezzel járó használat nem számít bele a havi keretbe",
            "A szinkronizálás a web, az iOS és az Android között benne van",
            "Nincs csomagalapú korlát a kártyákra, a fájlokra vagy a teljes tárhelyre; a szokásos fájlonkénti és műveletenkénti technikai korlátok érvényesek",
            "Kártyák, címkék és média importálása és exportálása a felhős és a saját üzemeltetésű telepítések között",
            "Jelszó nélküli bejelentkezés egyszer használatos e-mailes kóddal",
          ],
          cta: {
            label: "Használd ingyen a felhős alkalmazást",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Havi előfizetés",
          highlighted: false,
          bullets: [
            "A feltételeknek megfelelő új előfizetők 7 napig ingyen kipróbálhatják a Premiumot. Fizetési mód megadása szükséges",
            "Havonta legfeljebb 1000 üzenet az AI-csevegésben",
            "Témák, színek, animációk és tippek",
            "Minden, ami az Ingyenes csomagban benne van",
            "Egyetlen előfizetés a fiókodhoz a weben, iOS-en és Androidon",
            "A normál webes ár tartalmazza az adókat. A regionális és áruházi ajánlatok eltérhetnek; a végső ár a vásárlás előtt jelenik meg.",
            "Havonta megújul; bármikor lemondhatod, és a hozzáférésed az időszak végéig megmarad",
          ],
          cta: {
            label: "Alkalmazás megnyitása",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Saját üzemeltetésű",
          price: "Ingyenes",
          highlighted: false,
          bullets: [
            "Nyílt forráskódú alkalmazás és AWS CDK infrastruktúra",
            "Teljes AWS-telepítési útvonal, valamint helyi Docker/Postgres fejlesztői környezet",
            "Az infrastruktúrát, az e-mailt, a monitorozást és az AI-hozzáféréseket te biztosítod és tartod karban",
            "Az infrastruktúra és a külső szolgáltatók költségeit te fizeted",
            "Kártyák, címkék és média importálása és exportálása a felhős és a saját üzemeltetésű telepítések között",
          ],
          cta: {
            label: "Saját üzemeltetés a GitHubról",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
