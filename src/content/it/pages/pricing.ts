import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratis per iniziare. Premium per più IA.",
  description:
    "Premium mensile include gli stili e fino a 1.000 messaggi IA. L’acquisto una tantum, se disponibile, sblocca gli stili per sempre senza alzare il limite. Nell’app hai 3 messaggi al mese (UTC) come ospite e 7 in totale dopo l’accesso.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratis per iniziare. Premium per più IA.",
      intro:
        "Ripassa e sincronizza gratis senza carta di credito. Scegli l’abbonamento mensile a Premium o acquista solo gli stili, se disponibili separatamente. Se ospiti Nibomo sul tuo account, paghi i costi di AWS e dell’IA.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratis",
          price: "Gratis",
          highlighted: true,
          bullets: [
            "Nell’app i 3 messaggi IA al mese (UTC) da ospite contano nei 7 totali dopo l’accesso. Sul web gli ospiti hanno una prova separata.",
            "Usa la tua chiave API OpenAI; il suo utilizzo non rientra nel limite mensile",
            "Sincronizzazione tra web, iOS e Android inclusa",
            "Nessuna quota di piano su carte, file o spazio totale; valgono i normali limiti tecnici per file e per operazione",
            "Importa ed esporta carte, tag e media tra installazioni ospitate e in self-hosting",
            "Accesso senza password con un codice monouso via email",
          ],
          cta: {
            label: "Usa gratis l'app ospitata",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Abbonamento mensile",
          highlighted: false,
          bullets: [
            "I nuovi abbonati a Premium che soddisfano i requisiti possono provarlo gratis per 7 giorni. È necessario un metodo di pagamento",
            "Fino a 1.000 messaggi nella chat IA al mese",
            "Temi, colori, animazioni e suggerimenti",
            "Tutto ciò che è incluso nel piano Gratis",
            "Un solo abbonamento per il tuo account su web, iOS e Android",
            "Il prezzo web standard include le imposte. Le offerte regionali e degli store possono variare; il prezzo finale viene mostrato prima dell’acquisto.",
            "Rinnovo mensile; annulla quando vuoi e mantieni l'accesso fino alla fine del periodo",
          ],
          cta: {
            label: "Apri l'app",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Self-hosted",
          price: "Gratis",
          highlighted: false,
          bullets: [
            "Applicazione e infrastruttura AWS CDK open source",
            "Percorso completo di deploy su AWS più un ambiente di sviluppo locale con Docker/Postgres",
            "Infrastruttura, email, monitoraggio e credenziali IA le fornisci e le mantieni tu",
            "I costi di infrastruttura e dei provider esterni sono a tuo carico",
            "Importa ed esporta carte, tag e media tra installazioni ospitate e in self-hosting",
          ],
          cta: {
            label: "Fai self-hosting da GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
