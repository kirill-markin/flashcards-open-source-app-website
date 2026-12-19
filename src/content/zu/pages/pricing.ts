import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Qala mahhala. I-Premium ukuze uthole i-AI eningi.",
  description:
    "I-Premium ifaka izitayela nemilayezo ye-AI efika ku-1 000 ngenyanga. Uma zithengiswa zodwa, khokha kanye uzigcine unomphela ngaphandle kokwenyusa umkhawulo. Isivakashi kuhlelo sithola imilayezo engu-3 ngenyanga (UTC), ibe ngu-7 isiyonke ngemva kokungena.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Qala mahhala. I-Premium ukuze uthole i-AI eningi.",
      intro:
        "Buyekeza futhi uvumelanise amakhadi mahhala ngaphandle kwekhadi lesikweletu. Khetha ukubhalisa kwe-Premium kwanyanga zonke noma uthenge izitayela kuphela uma zithengiswa zodwa. Uma uzisingathela i-Nibomo, ukhokhela i-AWS ne-AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Mahhala",
          price: "Mahhala",
          highlighted: true,
          bullets: [
            "Isivakashi kuhlelo sithola imilayezo ye-AI engu-3 ngenyanga (UTC). Ibalwa kwengu-7 isiyonke ngemva kokungena. Kuwebhu izivakashi zinesivivinyo sazo.",
            "Sebenzisa ukhiye wakho we-OpenAI API; ukusetshenziswa kwawo akubalwa emkhawulweni wanyanga zonke",
            "Ukuvumelanisa phakathi kwewebhu, i-iOS ne-Android kufakiwe",
            "Ayikho imikhawulo yohlelo lwentengo kumakhadi, kumafayela noma kusikhala sokugcina sesamba; kusebenza imikhawulo evamile yobuchwepheshe yefayela ngalinye neyomsebenzi ngamunye",
            "Ngenisa futhi ukhiphe amakhadi, amathegi nemidiya phakathi kohlelo olusingathiwe nolusingathwe nguwe",
            "Ukungena ngaphandle kwephasiwedi usebenzisa ikhodi ye-imeyili yesikhathi esisodwa",
          ],
          cta: {
            label: "Sebenzisa uhlelo olusingathiwe mahhala",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Ukubhalisa kwanyanga zonke",
          highlighted: false,
          bullets: [
            "Ababhalisile abasha abafanelekayo bangazama i-Premium mahhala izinsuku ezingu-7. Kudingeka indlela yokukhokha",
            "Imilayezo yengxoxo ye-AI efika ku-1 000 ngenyanga",
            "Amatimu, imibala, ukugqwayiza namacebiso",
            "Konke okusohlelweni lwamahhala",
            "Ukubhalisa okukodwa kwe-akhawunti yakho kuwebhu, i-iOS ne-Android",
            "Intengo evamile yewebhu ihlanganisa izintela. Izipesheli zezifunda nezezitolo zingahluka; intengo yokugcina iboniswa ngaphambi kokuthenga.",
            "Kuvuselelwa njalo ngenyanga; khansela noma nini futhi ugcine ukufinyelela kuze kuphele isikhathi samanje",
          ],
          cta: {
            label: "Vula uhlelo",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Okuzisingathelwe",
          price: "Mahhala",
          highlighted: false,
          bullets: [
            "Uhlelo lokusebenza nengqalasizinda ye-AWS CDK okunomthombo ovulekile",
            "Indlela egcwele yokusebenzisa i-AWS kanye nokusetha kokuthuthukisa kwasendaweni nge-Docker/Postgres",
            "Wena unikeza futhi ugcine ingqalasizinda, i-imeyili, ukuqapha nemininingwane yokungena ye-AI",
            "Wena ukhokhela izindleko zengqalasizinda nezabahlinzeki bangaphandle",
            "Ngenisa futhi ukhiphe amakhadi, amathegi nemidiya phakathi kohlelo olusingathiwe nolusingathwe nguwe",
          ],
          cta: {
            label: "Zisingathele usuka ku-GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
