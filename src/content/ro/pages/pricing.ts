import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Începe gratuit. Mai mult AI cu Premium.",
  description:
    "Premium include stiluri și până la 1.000 de mesaje AI pe lună. Dacă există opțiunea de plată unică, păstrezi stilurile definitiv fără a crește limita. Ca vizitator în aplicație ai 3 mesaje pe lună (UTC), iar după autentificare 7 în total.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Începe gratuit. Mai mult AI cu Premium.",
      intro:
        "Repetă și sincronizează gratuit, fără card de credit. Alege abonamentul lunar Premium sau cumpără doar stilurile, dacă sunt disponibile separat. Dacă găzduiești singur aplicația, plătești serviciile AWS și AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratuit",
          price: "Gratuit",
          highlighted: true,
          bullets: [
            "Cele 3 mesaje AI pe lună (UTC) ca vizitator în aplicație intră în totalul de 7 după autentificare. Pe web, vizitatorii au o perioadă de probă separată.",
            "Folosește propria cheie OpenAI API; utilizarea ei nu se scade din limita lunară",
            "Sincronizare între web, iOS și Android inclusă",
            "Fără cote în funcție de plan pentru fișe, fișiere sau spațiu total; se aplică limitele tehnice obișnuite per fișier și per operațiune",
            "Importă și exportă fișe, etichete și fișiere media între instalările găzduite și cele proprii",
            "Autentificare fără parolă, cu un cod unic trimis pe e-mail",
          ],
          cta: {
            label: "Folosește gratuit aplicația găzduită",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Abonament lunar",
          highlighted: false,
          bullets: [
            "Abonații noi eligibili pot încerca Premium gratuit timp de 7 zile. Este necesară o metodă de plată",
            "Până la 1.000 de mesaje în chatul AI pe lună",
            "Teme, culori, animații și sugestii",
            "Tot ce include planul Gratuit",
            "Un singur abonament pentru contul tău pe web, iOS și Android",
            "Prețul standard pe web include taxele. Ofertele regionale și cele din magazine pot diferi; prețul final este afișat înainte de cumpărare.",
            "Se reînnoiește lunar; anulezi oricând și păstrezi accesul până la sfârșitul perioadei",
          ],
          cta: {
            label: "Deschide aplicația",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Găzduire proprie",
          price: "Gratuit",
          highlighted: false,
          bullets: [
            "Aplicație open source și infrastructură AWS CDK",
            "Traseu complet de implementare pe AWS, plus o configurare locală de dezvoltare cu Docker/Postgres",
            "Tu asiguri și întreții infrastructura, e-mailul, monitorizarea și credențialele AI",
            "Tu plătești costurile de infrastructură și pe cele ale furnizorilor terți",
            "Importă și exportă fișe, etichete și fișiere media între instalările găzduite și cele proprii",
          ],
          cta: {
            label: "Găzduiește singur din GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
