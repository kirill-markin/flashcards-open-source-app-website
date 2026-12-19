import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Aloita ilmaiseksi. Premiumilla enemmän tekoälyä.",
  description:
    "Premium sisältää ulkoasuasetukset ja enintään 1 000 tekoälyviestiä kuukaudessa. Mahdollinen kertaosto avaa asetukset pysyvästi muuttamatta viestirajaa. Sovelluksessa saat vieraana 3 viestiä kuussa (UTC), kirjautuneena yhteensä 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Aloita ilmaiseksi. Premiumilla enemmän tekoälyä.",
      intro:
        "Kertaa ja synkronoi maksutta ilman luottokorttia. Valitse Premium-kuukausitilaus tai osta vain ulkoasuasetukset, jos ne ovat erikseen saatavilla. Jos ylläpidät Nibomoa itse, maksat AWS- ja tekoälykulut.",
      tiers: [
        {
          type: "auth_tier",
          name: "Ilmainen",
          price: "Ilmainen",
          highlighted: true,
          bullets: [
            "Sovelluksessa saat vieraana 3 tekoälyviestiä kuussa (UTC). Ne sisältyvät kirjautuneen käyttäjän 7 viestin kiintiöön. Verkossa vierailla on oma kokeilu.",
            "Käytä omaa OpenAI API -avaintasi; sen käyttö ei kuluta kuukausirajaa",
            "Synkronointi verkon, iOS:n ja Androidin välillä sisältyy",
            "Ei tilaustasoon sidottuja kiintiöitä korteille, tiedostoille tai kokonaistallennustilalle; tavanomaiset tiedosto- ja toimintokohtaiset tekniset rajat ovat voimassa",
            "Tuo ja vie kortteja, tunnisteita ja mediaa isännöidyn ja itse ylläpidetyn asennuksen välillä",
            "Salasanaton kirjautuminen kertakäyttöisellä sähköpostikoodilla",
          ],
          cta: {
            label: "Käytä isännöityä sovellusta ilmaiseksi",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Kuukausitilaus",
          highlighted: false,
          bullets: [
            "Ehdot täyttävät uudet tilaajat voivat kokeilla Premiumia ilmaiseksi 7 päivää. Maksutapa on ilmoitettava",
            "Enintään 1 000 viestiä tekoälychatissa kuukaudessa",
            "Teemat, värit, animaatiot ja vinkit",
            "Kaikki Ilmainen-paketin ominaisuudet",
            "Yksi tilaus tilillesi verkossa, iOS:ssä ja Androidissa",
            "Verkon vakiohinta sisältää verot. Alueelliset ja sovelluskauppojen tarjoukset voivat poiketa toisistaan; lopullinen hinta näytetään ennen ostoa.",
            "Uusiutuu kuukausittain; voit peruuttaa milloin tahansa, ja käyttöoikeus säilyy jakson loppuun",
          ],
          cta: {
            label: "Avaa sovellus",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Itse ylläpidetty",
          price: "Ilmainen",
          highlighted: false,
          bullets: [
            "Avoimen lähdekoodin sovellus ja AWS CDK -infrastruktuuri",
            "Täysi AWS-käyttöönottopolku sekä paikallinen Docker/Postgres-kehitysympäristö",
            "Sinä hankit ja ylläpidät infrastruktuurin, sähköpostin, valvonnan ja tekoälytunnukset",
            "Sinä maksat infrastruktuurin ja kolmansien osapuolten palveluiden kulut",
            "Tuo ja vie kortteja, tunnisteita ja mediaa isännöidyn ja itse ylläpidetyn asennuksen välillä",
          ],
          cta: {
            label: "Ylläpidä itse GitHubista",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
