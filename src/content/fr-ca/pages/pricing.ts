import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratuit pour commencer. Premium pour plus d'IA.",
  description:
    "Premium comprend les styles et jusqu’à 1 000 messages IA par mois. L’achat à vie des styles, s’il est offert, ne change pas la limite. Dans l’application, les invités ont 3 messages par mois (UTC), 7 au total après connexion.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratuit pour commencer. Premium pour plus d'IA.",
      intro:
        "Révisez et synchronisez gratuitement, sans carte de crédit. Choisissez l’abonnement mensuel Premium ou achetez les styles séparément si l’option est offerte. Si vous hébergez Nibomo, vous payez les frais d’AWS et d’IA.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratuit",
          price: "Gratuit",
          highlighted: true,
          bullets: [
            "Dans l’application, les 3 messages IA par mois (UTC) en mode invité comptent dans le total de 7 après connexion. Les invités sur le Web ont un essai distinct.",
            "Utilisez votre propre clé API OpenAI ; son utilisation n'est pas décomptée de la limite mensuelle",
            "Synchronisation incluse entre le web, iOS et Android",
            "Aucun quota lié à une formule sur les cartes, les fichiers ou le stockage total ; les limites techniques habituelles par fichier et par opération s'appliquent",
            "Importez et exportez cartes, étiquettes et médias entre installations hébergées et auto-hébergées",
            "Connexion sans mot de passe avec un code à usage unique envoyé par courriel",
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
            "Les nouveaux abonnés Premium admissibles ont droit à un essai gratuit de 7 jours. Un mode de paiement est requis",
            "Jusqu’à 1 000 messages de clavardage avec l’IA par mois",
            "Thèmes, couleurs, animations et conseils",
            "Tout ce que comprend le forfait Gratuit",
            "Un seul abonnement pour votre compte sur le web, iOS et Android",
            "Le prix Web standard comprend les taxes. Les offres régionales et celles des boutiques peuvent varier ; le prix final est affiché avant l’achat.",
            "Renouvellement mensuel ; résiliez à tout moment et conservez l'accès jusqu'à la fin de la période",
          ],
          cta: {
            label: "Ouvrir l’application",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Auto-hébergé",
          price: "Gratuit",
          highlighted: false,
          bullets: [
            "Application et infrastructure AWS CDK à code source ouvert",
            "Chemin de déploiement AWS complet et environnement de développement local Docker/Postgres",
            "Vous fournissez et maintenez l’infrastructure, le service de courriel, la surveillance et les identifiants d’IA",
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
