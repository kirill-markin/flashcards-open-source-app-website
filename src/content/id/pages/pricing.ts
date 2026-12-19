import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratis untuk memulai. Premium untuk lebih banyak AI.",
  description:
    "Premium bulanan mencakup tampilan dan hingga 1.000 pesan AI. Jika dijual terpisah, sekali bayar untuk tampilan permanen tanpa menambah batas AI. Tamu di aplikasi mendapat 3 pesan per bulan (UTC), total 7 setelah masuk.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratis untuk memulai. Premium untuk lebih banyak AI.",
      intro:
        "Ulangi kartu dan sinkronkan secara gratis tanpa kartu kredit. Pilih langganan Premium bulanan atau beli tampilan saja jika tersedia. Jika mengelola hosting sendiri, Anda menanggung biaya AWS dan AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratis",
          price: "Gratis",
          highlighted: true,
          bullets: [
            "Di aplikasi, 3 pesan AI per bulan (UTC) sebagai tamu termasuk dalam total 7 pesan setelah masuk. Tamu di web mendapat uji coba terpisah.",
            "Gunakan kunci API OpenAI Anda sendiri; penggunaannya tidak dihitung dalam batas bulanan",
            "Sinkronisasi antara web, iOS, dan Android termasuk",
            "Tidak ada kuota berbasis paket untuk kartu, berkas, atau total penyimpanan; batas teknis biasa per berkas dan per operasi tetap berlaku",
            "Impor dan ekspor kartu, tag, serta media antara instalasi terkelola dan self-hosted",
            "Masuk tanpa kata sandi dengan kode sekali pakai lewat email",
          ],
          cta: {
            label: "Pakai aplikasi terkelola gratis",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Langganan bulanan",
          highlighted: false,
          bullets: [
            "Pelanggan baru yang memenuhi syarat dapat mencoba Premium gratis selama 7 hari. Metode pembayaran diperlukan",
            "Hingga 1.000 pesan obrolan AI per bulan",
            "Tema, warna, animasi, dan petunjuk",
            "Semua yang ada di paket Gratis",
            "Satu langganan untuk akun Anda di web, iOS, dan Android",
            "Harga web standar termasuk pajak. Penawaran regional dan toko dapat berbeda; harga akhir ditampilkan sebelum pembelian.",
            "Diperpanjang setiap bulan; batalkan kapan saja dan akses tetap berlaku hingga akhir periode",
          ],
          cta: {
            label: "Buka Aplikasi",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Self-Hosted",
          price: "Gratis",
          highlighted: false,
          bullets: [
            "Aplikasi dan infrastruktur AWS CDK yang open source",
            "Jalur deployment AWS lengkap plus setup pengembangan lokal dengan Docker/Postgres",
            "Anda menyediakan dan merawat infrastruktur, email, monitoring, dan kredensial AI",
            "Anda membayar biaya infrastruktur dan penyedia pihak ketiga",
            "Impor dan ekspor kartu, tag, serta media antara instalasi terkelola dan self-hosted",
          ],
          cta: {
            label: "Hosting sendiri dari GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
