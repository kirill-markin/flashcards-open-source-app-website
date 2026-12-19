import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratuït per començar. Premium per a més IA.",
  description:
    "Premium inclou estils i fins a 1.000 missatges d’IA al mes. La compra única, si s’ofereix, et dona els estils per sempre sense apujar el límit. A l’app tens 3 missatges al mes (UTC) com a convidat i 7 en total en iniciar sessió.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratuït per començar. Premium per a més IA.",
      intro:
        "Repassa i sincronitza de franc, sense targeta de crèdit. Tria la subscripció mensual a Premium o compra només els estils si s’ofereixen per separat. Si allotges Nibomo pel teu compte, pagues els serveis d’AWS i d’IA.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratuït",
          price: "Gratuït",
          highlighted: true,
          bullets: [
            "A l’app, els 3 missatges d’IA al mes (UTC) com a convidat compten dins del total de 7 en iniciar sessió. Al web, els convidats tenen una prova a part.",
            "Fes servir la teva pròpia clau de l'API d'OpenAI; el seu ús no compta dins del límit mensual",
            "Sincronització entre el web, iOS i Android inclosa",
            "Sense quotes per pla en targetes, fitxers ni emmagatzematge total; s'apliquen els límits tècnics habituals per fitxer i per operació",
            "Importa i exporta targetes, etiquetes i contingut multimèdia entre instal·lacions allotjades i autoallotjades",
            "Inici de sessió sense contrasenya amb un codi d'un sol ús per correu electrònic",
          ],
          cta: {
            label: "Fes servir l'app allotjada de franc",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Subscripció mensual",
          highlighted: false,
          bullets: [
            "Els nous subscriptors de Premium que compleixin els requisits tenen 7 dies de prova gratuïta. Cal un mètode de pagament",
            "Fins a 1.000 missatges al xat amb IA al mes",
            "Temes, colors, animacions i consells",
            "Tot el que inclou el pla Gratuït",
            "Una sola subscripció per al teu compte al web, iOS i Android",
            "El preu web estàndard inclou impostos. Les ofertes regionals i de les botigues poden variar; el preu final es mostra abans de comprar.",
            "Es renova cada mes; cancel·la quan vulguis i conserva l'accés fins al final del període",
          ],
          cta: {
            label: "Obre l'app",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Autoallotjat",
          price: "Gratuït",
          highlighted: false,
          bullets: [
            "Aplicació i infraestructura AWS CDK de codi obert",
            "Camí de desplegament complet a AWS més un entorn de desenvolupament local amb Docker/Postgres",
            "Tu proporciones i mantens la infraestructura, el correu, la monitorització i les credencials d'IA",
            "Tu pagues els costos d'infraestructura i dels proveïdors externs",
            "Importa i exporta targetes, etiquetes i contingut multimèdia entre instal·lacions allotjades i autoallotjades",
          ],
          cta: {
            label: "Autoallotja-ho des de GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
