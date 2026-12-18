import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Zacznij za darmo. Więcej AI w Premium.",
  description:
    "Miesięczna subskrypcja Premium obejmuje style i do 1000 wiadomości AI. Jeśli style są dostępne osobno, kupujesz je raz na zawsze bez zwiększania limitu. Gość w aplikacji ma 3 wiadomości miesięcznie (UTC), po zalogowaniu łącznie 7.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Zacznij za darmo. Więcej AI w Premium.",
      intro:
        "Powtarzaj i synchronizuj fiszki bezpłatnie, bez karty płatniczej. Wybierz miesięczną subskrypcję Premium lub kup same ustawienia wyglądu, jeśli są dostępne osobno. Przy samodzielnym hostingu płacisz za AWS i AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Darmowy",
          price: "Za darmo",
          highlighted: true,
          bullets: [
            "W aplikacji 3 wiadomości AI miesięcznie (UTC) wysłane jako gość wliczają się do limitu 7 po zalogowaniu. Goście w przeglądarce mają osobny okres próbny.",
            "Możesz używać własnego klucza OpenAI API; zapytania z nim nie wliczają się do miesięcznego limitu",
            "Synchronizacja między wersją webową, iOS i Androidem w cenie",
            "Brak limitów planu na karty, pliki ani łączną przestrzeń; obowiązują zwykłe techniczne limity na plik i operację",
            "Importuj i eksportuj karty, tagi oraz media między instalacją hostowaną a własną",
            "Logowanie bez hasła jednorazowym kodem z e-maila",
          ],
          cta: {
            label: "Korzystaj z hostowanej aplikacji za darmo",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Miesięczna subskrypcja",
          highlighted: false,
          bullets: [
            "Uprawnieni nowi subskrybenci mogą wypróbować Premium bezpłatnie przez 7 dni. Wymagane jest podanie metody płatności",
            "Do 1000 wiadomości na czacie AI miesięcznie",
            "Motywy, kolory, animacje i wskazówki",
            "Wszystko, co w planie Darmowym",
            "Jedna subskrypcja dla konta w wersji webowej, na iOS i Androidzie",
            "Standardowa cena w wersji webowej zawiera podatki. Oferty regionalne i oferty w sklepach mogą się różnić; ostateczna cena jest wyświetlana przed zakupem.",
            "Odnawia się co miesiąc; anuluj w dowolnym momencie i zachowaj dostęp do końca okresu",
          ],
          cta: {
            label: "Otwórz aplikację",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Własny hosting",
          price: "Za darmo",
          highlighted: false,
          bullets: [
            "Aplikacja i infrastruktura AWS CDK z otwartym kodem",
            "Pełna ścieżka wdrożenia na AWS oraz lokalne środowisko deweloperskie na Docker/Postgres",
            "Infrastrukturę, pocztę, monitoring i dane dostępowe do AI zapewniasz i utrzymujesz samodzielnie",
            "Płacisz za infrastrukturę i usługi dostawców zewnętrznych",
            "Importuj i eksportuj karty, tagi oraz media między instalacją hostowaną a własną",
          ],
          cta: {
            label: "Uruchom u siebie z GitHuba",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
