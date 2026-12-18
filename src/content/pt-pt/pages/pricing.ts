import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Comece gratuitamente. Premium para mais IA.",
  description:
    "O Premium mensal inclui estilos e até 1 000 mensagens de IA. A compra única, se disponível, dá acesso permanente aos estilos sem aumentar o limite. Na aplicação, os visitantes têm 3 mensagens por mês (UTC) e 7 no total após iniciarem sessão.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Comece gratuitamente. Premium para mais IA.",
      intro:
        "Reveja e sincronize gratuitamente, sem cartão de crédito. Escolha a subscrição mensal do Premium ou compre só os estilos se essa opção estiver disponível. Se alojar o Nibomo, suporta os custos da AWS e da IA.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratuito",
          price: "Gratuito",
          highlighted: true,
          bullets: [
            "Na aplicação, as 3 mensagens de IA por mês (UTC) como visitante contam para o total de 7 após iniciar sessão. Na Web, os visitantes têm um período experimental à parte.",
            "Utilize a sua chave da API da OpenAI. A utilização dessa chave não conta para o limite mensal",
            "Sincronização incluída entre Web, iOS e Android",
            "Sem quotas de cartões, ficheiros ou armazenamento total associadas ao plano. Aplicam-se os limites técnicos habituais por ficheiro e por operação",
            "Importe e exporte cartões, etiquetas e ficheiros multimédia entre instalações alojadas e instalações com alojamento próprio",
            "Início de sessão sem palavra-passe, com um código de utilização única enviado por e-mail",
          ],
          cta: {
            label: "Usar a aplicação alojada gratuitamente",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Subscrição mensal",
          highlighted: false,
          bullets: [
            "Os novos subscritores elegíveis do Premium têm 7 dias de experiência gratuita. É necessário indicar um método de pagamento",
            "Até 1 000 mensagens de chat com IA por mês",
            "Temas, cores, animações e sugestões",
            "Tudo o que o plano Gratuito oferece",
            "Uma única subscrição para a sua conta na Web, no iOS e no Android",
            "O preço normal na Web inclui impostos. As ofertas regionais e das lojas podem variar. O preço final é apresentado antes da compra.",
            "Renovação mensal. Pode cancelar a qualquer momento e manter o acesso até ao fim do período",
          ],
          cta: {
            label: "Abrir a aplicação",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Alojamento próprio",
          price: "Gratuito",
          highlighted: false,
          bullets: [
            "Aplicação e infraestrutura AWS CDK de código aberto",
            "Processo completo de implementação na AWS e ambiente de desenvolvimento local com Docker/Postgres",
            "Fornece e mantém a infraestrutura, o serviço de e-mail, a monitorização e as credenciais de IA",
            "Suporta os custos da infraestrutura e dos fornecedores externos",
            "Importe e exporte cartões, etiquetas e ficheiros multimédia entre instalações alojadas e instalações com alojamento próprio",
          ],
          cta: {
            label: "Alojar o Nibomo a partir do GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
