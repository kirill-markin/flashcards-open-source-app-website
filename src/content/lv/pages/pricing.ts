import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Sāc bez maksas. Vairāk MI ar Premium.",
  description:
    "Premium ietver izskata iestatījumus un līdz 1000 MI ziņām mēnesī. Ja pieejams vienreizējs pirkums, iestatījumus iegūsti uz visiem laikiem, bet limits nemainās. Viesim lietotnē ir 3 ziņas mēnesī (UTC), pēc pierakstīšanās pavisam 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Sāc bez maksas. Vairāk MI ar Premium.",
      intro:
        "Atkārto un sinhronizē bez maksas un bez kredītkartes. Izvēlies Premium mēneša abonementu vai iegādājies tikai izskata iestatījumus, ja tos piedāvā atsevišķi. Ja mitini Nibomo pats, tu sedz AWS un MI izmaksas.",
      tiers: [
        {
          type: "auth_tier",
          name: "Bezmaksas",
          price: "Bez maksas",
          highlighted: true,
          bullets: [
            "Kā viesis lietotnē vari nosūtīt 3 MI ziņas mēnesī (UTC). Tās ieskaita 7 ziņu limitā pēc pierakstīšanās. Tīmeklī viesiem ir atsevišķs izmēģinājums.",
            "Izmanto savu OpenAI API atslēgu; tās lietojums netiek ieskaitīts mēneša limitā",
            "Sinhronizācija starp tīmekli, iOS un Android ir iekļauta",
            "Nav plāna kvotu kartītēm, failiem vai kopējai krātuvei; spēkā ir parastie tehniskie ierobežojumi vienam failam un vienai darbībai",
            "Kartīšu, birku un multivides imports un eksports starp mitināto un savā serverī darbināto instalāciju",
            "Pieteikšanās bez paroles ar vienreizēju kodu e-pastā",
          ],
          cta: {
            label: "Lietot mitināto lietotni bez maksas",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Mēneša abonements",
          highlighted: false,
          bullets: [
            "Jaunie abonenti, kuri atbilst nosacījumiem, var izmēģināt Premium 7 dienas bez maksas. Jānorāda maksāšanas veids",
            "Līdz 1000 ziņām MI tērzēšanā mēnesī",
            "Motīvi, krāsas, animācijas un padomi",
            "Viss, kas ir plānā „Bezmaksas“",
            "Viens abonements tavam kontam tīmeklī, iOS un Android",
            "Standarta cenā tīmeklī ir iekļauti nodokļi. Reģionālie un lietotņu veikalu piedāvājumi var atšķirties; galīgā cena tiek parādīta pirms pirkuma.",
            "Abonements tiek atjaunots katru mēnesi; atcel jebkurā laikā, un piekļuve saglabājas līdz perioda beigām",
          ],
          cta: {
            label: "Atvērt lietotni",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Savā serverī",
          price: "Bez maksas",
          highlighted: false,
          bullets: [
            "Atvērtā pirmkoda lietotne un AWS CDK infrastruktūra",
            "Pilns izvietošanas ceļš AWS un lokāla Docker/Postgres izstrādes vide",
            "Infrastruktūru, e-pastu, uzraudzību un MI piekļuves datus nodrošini un uztur pats",
            "Infrastruktūras un trešo pušu pakalpojumu izmaksas sedz pats",
            "Kartīšu, birku un multivides imports un eksports starp mitināto un savā serverī darbināto instalāciju",
          ],
          cta: {
            label: "Darbini savā serverī no GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
