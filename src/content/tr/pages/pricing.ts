import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Ücretsiz başlayın. Daha fazla yapay zekâ için Premium.",
  description:
    "Aylık Premium aboneliğine görünüm ayarları ve 1.000’e kadar yapay zekâ mesajı dahildir. Ayrı satılıyorsa tek ödemeyle görünüm kalıcı olur, mesaj sınırı değişmez. Uygulamada misafire ayda 3, oturum açınca toplam 7 mesaj verilir (UTC).",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Ücretsiz başlayın. Daha fazla yapay zekâ için Premium.",
      intro:
        "Kredi kartı olmadan ücretsiz tekrar yapın ve kartlarınızı eşitleyin. Aylık Premium aboneliğini veya varsa yalnızca görünüm ayarlarını satın almayı seçin. Kendiniz barındırırsanız AWS ve yapay zekâ ücretlerini siz ödersiniz.",
      tiers: [
        {
          type: "auth_tier",
          name: "Ücretsiz",
          price: "Ücretsiz",
          highlighted: true,
          bullets: [
            "Uygulamada misafire aylık 3 yapay zekâ mesajı verilir (UTC). Bunlar giriş sonrası toplam 7 mesaja dahildir. Web’de misafirlerin ayrı denemesi vardır.",
            "Kendi OpenAI API anahtarınızı kullanın; bu anahtarla yapılan kullanım aylık sınıra dahil edilmez",
            "Web, iOS ve Android arasında senkronizasyon dahil",
            "Kart, dosya veya toplam depolama için plana bağlı kota yok; olağan dosya ve işlem başına teknik sınırlar geçerlidir",
            "Barındırılan ve kendi sunucunuzdaki kurulumlar arasında kart, etiket ve medya içe/dışa aktarma",
            "E-postayla gelen tek kullanımlık kodla parolasız giriş",
          ],
          cta: {
            label: "Barındırılan uygulamayı ücretsiz kullan",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Aylık abonelik",
          highlighted: false,
          bullets: [
            "Koşulları karşılayan yeni aboneler Premium’u 7 gün ücretsiz deneyebilir. Ödeme yöntemi gereklidir",
            "Ayda 1.000’e kadar yapay zekâ sohbet mesajı",
            "Temalar, renkler, animasyonlar ve ipuçları",
            "Ücretsiz plandaki her şey",
            "Web, iOS ve Android'de hesabınız için tek abonelik",
            "Standart web fiyatına vergiler dahildir. Bölgesel teklifler ve mağaza teklifleri farklı olabilir; nihai fiyat satın almadan önce gösterilir.",
            "Her ay yenilenir; istediğiniz zaman iptal edin, erişiminiz dönem sonuna kadar sürer",
          ],
          cta: {
            label: "Uygulamayı Aç",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Kendi Sunucunuzda",
          price: "Ücretsiz",
          highlighted: false,
          bullets: [
            "Açık kaynak uygulama ve AWS CDK altyapısı",
            "Eksiksiz AWS dağıtım yolu ve yerel Docker/Postgres geliştirme kurulumu",
            "Altyapıyı, e-postayı, izlemeyi ve yapay zekâ kimlik bilgilerini siz sağlar ve siz yönetirsiniz",
            "Altyapı ve üçüncü taraf sağlayıcı masraflarını siz ödersiniz",
            "Barındırılan ve kendi sunucunuzdaki kurulumlar arasında kart, etiket ve medya içe/dışa aktarma",
          ],
          cta: {
            label: "GitHub'dan kendi sunucunuzda barındırın",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
