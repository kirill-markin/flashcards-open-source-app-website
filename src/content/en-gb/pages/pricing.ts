import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Free to start. Premium for more AI.",
  description:
    "Premium includes styles and more AI messages. Where offered, buy styles once and keep them forever without increasing your current AI limit. App guests get 3 messages a month (UTC), 7 total after sign-in.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Free to start. Premium for more AI.",
      intro:
        "Review and sync for free without a credit card. Subscribe to Premium or, where available, buy styles separately. If you self-host, you pay for AWS and AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Free",
          price: "Free",
          highlighted: true,
          bullets: [
            "App guests get 3 AI messages per month (UTC). Messages sent as a guest count toward the 7 total after sign-in. Web guests have a separate trial.",
            "Use your own OpenAI API key; its usage does not count against the monthly limit",
            "Sync across web, iOS, and Android included",
            "No plan-based quotas on cards, files, or total storage; normal per-file and per-operation technical limits apply",
            "Import and export cards, tags, and media between hosted and self-hosted installations",
            "Passwordless sign-in with a one-time email code",
          ],
          cta: {
            label: "Use the hosted app free",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Subscription",
          highlighted: false,
          bullets: [
            "Eligible new subscribers can try this plan free for 7 days. A payment method is required",
            "More AI chat messages",
            "Themes, colours, animations and hints",
            "Everything in Free",
            "One subscription for your account on web, iOS, and Android",
            "The standard web price includes taxes. Regional and store offers may differ; the final price is shown before purchase.",
            "Renews monthly; cancel any time and keep access until the end of the period",
          ],
          cta: {
            label: "Open App",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Self-Hosted",
          price: "Free",
          highlighted: false,
          bullets: [
            "Open-source application and AWS CDK infrastructure",
            "Full AWS deployment path plus a local Docker/Postgres development setup",
            "You supply and maintain infrastructure, email, monitoring, and AI credentials",
            "You pay infrastructure and third-party provider costs",
            "Import and export cards, tags, and media between hosted and self-hosted installations",
          ],
          cta: {
            label: "Self-host from GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
