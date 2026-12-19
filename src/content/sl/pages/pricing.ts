import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Začnite brezplačno. Premium za več AI.",
  description:
    "Premium vključuje nastavitve videza in do 1.000 sporočil v klepetu z AI na mesec. Če je na voljo enkratni nakup, videz obdržite za vedno. Nakup ne poveča vaše trenutne omejitve števila sporočil AI. Gost v aplikaciji ima 3 sporočila na mesec (UTC), po prijavi skupno 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Začnite brezplačno. Premium za več AI.",
      intro:
        "Ponavljajte in sinhronizirajte brezplačno brez kreditne kartice. Izberite mesečno naročnino Premium ali kupite le nastavitve videza, če so na voljo posebej. Če gostovanje uredite sami, plačate stroške AWS in AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Brezplačno",
          price: "Brezplačno",
          highlighted: true,
          bullets: [
            "Kot gost imate v aplikaciji 3 sporočila AI mesečno (UTC). Štejejo v skupno omejitev 7 po prijavi. Gostje v spletu imajo ločen preizkus.",
            "Uporabite lasten ključ OpenAI API; njegova poraba se ne šteje v mesečno omejitev",
            "Vključena sinhronizacija med spletom, iOS-om in Androidom",
            "Ni omejitev paketa glede števila kartic, datotek ali skupne shrambe; veljajo običajne tehnične omejitve na datoteko in na operacijo",
            "Uvoz in izvoz kartic, oznak in predstavnosti med gostovano namestitvijo in namestitvijo na lastnem strežniku",
            "Prijava brez gesla z enkratno kodo po e-pošti",
          ],
          cta: {
            label: "Brezplačno uporabite gostovano aplikacijo",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Mesečna naročnina",
          highlighted: false,
          bullets: [
            "Novi naročniki, ki izpolnjujejo pogoje, lahko Premium brezplačno preizkušajo 7 dni. Navesti je treba način plačila",
            "Do 1.000 sporočil v klepetu z AI na mesec",
            "Teme, barve, animacije in namigi",
            "Vse iz brezplačnega paketa",
            "Ena naročnina za vaš račun v spletu, iOS-u in Androidu",
            "Standardna spletna cena vključuje davke. Regionalne ponudbe in ponudbe trgovin se lahko razlikujejo; končna cena je prikazana pred nakupom.",
            "Naročnina se obnavlja mesečno; prekličete jo lahko kadar koli, dostop pa ohranite do konca obdobja",
          ],
          cta: {
            label: "Odpri aplikacijo",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Lastno gostovanje",
          price: "Brezplačno",
          highlighted: false,
          bullets: [
            "Odprtokodna aplikacija in infrastruktura AWS CDK",
            "Celotna pot za namestitev na AWS in lokalno razvojno okolje z Dockerjem in Postgresom",
            "Infrastrukturo, e-pošto, nadzor in poverilnice za AI zagotavljate in vzdržujete sami",
            "Stroške infrastrukture in zunanjih ponudnikov krijete sami",
            "Uvoz in izvoz kartic, oznak in predstavnosti med gostovano namestitvijo in namestitvijo na lastnem strežniku",
          ],
          cta: {
            label: "Namestite na lasten strežnik z GitHuba",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
