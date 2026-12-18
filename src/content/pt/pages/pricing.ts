import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Grátis para começar. Premium para mais IA.",
  description:
    "O Premium mensal inclui estilos e até 1.000 mensagens de IA. A compra avulsa, se disponível, libera os estilos para sempre sem elevar o limite. No app, visitantes têm 3 mensagens por mês (UTC) e 7 no total após o login.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Grátis para começar. Premium para mais IA.",
      intro:
        "Revise e sincronize de graça, sem cartão de crédito. Escolha a assinatura mensal do Premium ou compre só os estilos, se essa opção estiver disponível. Se hospedar o Nibomo por conta própria, você paga pelos serviços da AWS e de IA.",
      tiers: [
        {
          type: "auth_tier",
          name: "Grátis",
          price: "Grátis",
          highlighted: true,
          bullets: [
            "No app, as 3 mensagens de IA por mês (UTC) como visitante contam para o total de 7 após o login. Na web, visitantes têm um teste à parte.",
            "Use sua própria chave da OpenAI API; o uso com ela não conta no limite mensal",
            "Sincronização entre web, iOS e Android incluída",
            "Sem cotas de plano para cartões, arquivos ou armazenamento total; valem os limites técnicos normais por arquivo e por operação",
            "Importe e exporte cartões, tags e mídias entre instalações hospedadas e auto-hospedadas",
            "Login sem senha, com um código de uso único enviado por e-mail",
          ],
          cta: {
            label: "Usar o app hospedado de graça",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Assinatura mensal",
          highlighted: false,
          bullets: [
            "Novos assinantes do Premium que atendam aos requisitos têm 7 dias de teste grátis. É preciso informar uma forma de pagamento",
            "Até 1.000 mensagens de chat com IA por mês",
            "Temas, cores, animações e dicas",
            "Tudo o que o plano Grátis oferece",
            "Uma única assinatura para sua conta na web, no iOS e no Android",
            "O preço padrão na web inclui impostos. As ofertas regionais e das lojas podem variar; o preço final é mostrado antes da compra.",
            "Renovação mensal; cancele quando quiser e mantenha o acesso até o fim do período",
          ],
          cta: {
            label: "Abrir o app",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Auto-hospedado",
          price: "Grátis",
          highlighted: false,
          bullets: [
            "Aplicativo e infraestrutura AWS CDK de código aberto",
            "Caminho completo de deploy na AWS e um ambiente local de desenvolvimento com Docker/Postgres",
            "Você fornece e mantém a infraestrutura e as credenciais de e-mail, monitoramento e IA",
            "Você paga os custos de infraestrutura e dos provedores externos",
            "Importe e exporte cartões, tags e mídias entre instalações hospedadas e auto-hospedadas",
          ],
          cta: {
            label: "Hospedar você mesmo pelo GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
