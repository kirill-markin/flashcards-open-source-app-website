import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Besplatno za početak. Premium za više AI-ja.",
  description:
    "Premium uključuje postavke izgleda i do 1000 AI poruka mjesečno. Ako je dostupna jednokratna kupnja, zauvijek zadržavate izgled bez povećanja limita. Kao gost u aplikaciji imate 3 poruke mjesečno (UTC), a nakon prijave ukupno 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Besplatno za početak. Premium za više AI-ja.",
      intro:
        "Ponavljajte i sinkronizirajte besplatno bez kreditne kartice. Odaberite mjesečnu pretplatu na Premium ili kupite samo postavke izgleda ako se nude zasebno. Ako sami pružate hosting, plaćate troškove AWS-a i AI-ja.",
      tiers: [
        {
          type: "auth_tier",
          name: "Besplatno",
          price: "Besplatno",
          highlighted: true,
          bullets: [
            "Kao gost u aplikaciji imate 3 AI poruke mjesečno (UTC). Ubrajaju se u ukupno 7 nakon prijave. Gosti na webu imaju zasebno probno razdoblje.",
            "Koristite vlastiti OpenAI API ključ; njegova se potrošnja ne ubraja u mjesečno ograničenje",
            "Uključena sinkronizacija između weba, iOS-a i Androida",
            "Nema kvota po planu za kartice, datoteke ni ukupnu pohranu; vrijede uobičajena tehnička ograničenja po datoteci i po operaciji",
            "Uvoz i izvoz kartica, oznaka i medijskih datoteka između hostirane i samostalno hostirane instalacije",
            "Prijava bez lozinke jednokratnim kodom iz e-pošte",
          ],
          cta: {
            label: "Koristite hostiranu aplikaciju besplatno",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Mjesečna pretplata",
          highlighted: false,
          bullets: [
            "Novi pretplatnici koji ispunjavaju uvjete mogu besplatno isprobati Premium 7 dana. Potrebno je navesti način plaćanja",
            "Do 1000 poruka u AI razgovoru mjesečno",
            "Teme, boje, animacije i savjeti",
            "Sve što nudi plan Besplatno",
            "Jedna pretplata za vaš račun na webu, iOS-u i Androidu",
            "Standardna cijena na webu uključuje poreze. Regionalne ponude i ponude trgovina mogu se razlikovati; konačna cijena prikazuje se prije kupnje.",
            "Obnavlja se mjesečno; otkažite bilo kada i zadržite pristup do kraja razdoblja",
          ],
          cta: {
            label: "Otvori aplikaciju",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Vlastito hostiranje",
          price: "Besplatno",
          highlighted: false,
          bullets: [
            "Aplikacija otvorenog koda i AWS CDK infrastruktura",
            "Potpun postupak postavljanja na AWS i uz to lokalno razvojno okruženje s Dockerom i Postgresom",
            "Infrastrukturu, e-poštu, nadzor i AI pristupne podatke osiguravate i održavate sami",
            "Troškove infrastrukture i vanjskih pružatelja usluga plaćate vi",
            "Uvoz i izvoz kartica, oznaka i medijskih datoteka između hostirane i samostalno hostirane instalacije",
          ],
          cta: {
            label: "Hostirajte sami s GitHuba",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
