import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratuit pour commencer. Premium pour plus d'IA.",
  description:
    "Premium inclut les styles et jusqu’à 1 000 messages IA par mois. L’achat à vie des styles, s’il est proposé, ne change pas la limite. Dans l’appli, les invités ont 3 messages par mois (UTC), 7 au total après connexion.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratuit pour commencer. Premium pour plus d'IA.",
      intro:
        "Révisez et synchronisez gratuitement, sans carte bancaire. Optez pour l’abonnement mensuel Premium ou, si l’option existe, achetez uniquement les styles. Si vous hébergez Nibomo, vous payez les frais d’AWS et d’IA.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratuit",
          price: "Gratuit",
          highlighted: true,
          bullets: [
            "Dans l’appli, les 3 messages IA par mois (UTC) en mode invité comptent dans le total de 7 après connexion. Les invités sur le Web ont un essai à part.",
            "Utilisez votre propre clé API OpenAI ; son utilisation n'est pas décomptée de la limite mensuelle",
            "Synchronisation incluse entre le web, iOS et Android",
            "Aucun quota lié à une formule sur les cartes, les fichiers ou le stockage total ; les limites techniques habituelles par fichier et par opération s'appliquent",
            "Importez et exportez cartes, étiquettes et médias entre installations hébergées et auto-hébergées",
            "Connexion sans mot de passe avec un code à usage unique envoyé par e-mail",
          ],
          cta: {
            label: "Utiliser l'application hébergée gratuitement",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Abonnement mensuel",
          highlighted: false,
          bullets: [
            "Les nouveaux abonnés Premium éligibles bénéficient de 7 jours d’essai gratuit. Un moyen de paiement est requis",
            "Jusqu’à 1 000 messages de chat avec l’IA par mois",
            "Thèmes, couleurs, animations et conseils",
            "Tout ce que comprend la formule Gratuit",
            "Un seul abonnement pour votre compte sur le web, iOS et Android",
            "Le prix web standard inclut les taxes. Les offres régionales et celles des boutiques peuvent varier ; le prix final est affiché avant l’achat.",
            "Renouvellement mensuel ; résiliez à tout moment et conservez l'accès jusqu'à la fin de la période",
          ],
          cta: {
            label: "Ouvrir l'app",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Auto-hébergé",
          price: "Gratuit",
          highlighted: false,
          bullets: [
            "Application et infrastructure AWS CDK open source",
            "Chemin de déploiement AWS complet et environnement de développement local Docker/Postgres",
            "Vous fournissez et maintenez l'infrastructure, l'e-mail, la supervision et les identifiants d'IA",
            "Vous payez les coûts d'infrastructure et des fournisseurs tiers",
            "Importez et exportez cartes, étiquettes et médias entre installations hébergées et auto-hébergées",
          ],
          cta: {
            label: "Auto-héberger depuis GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
