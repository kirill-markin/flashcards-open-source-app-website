import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Mula secara percuma, guna AI lebih banyak dengan Premium",
  description:
    "Premium bulanan merangkumi gaya dan sehingga 1,000 mesej AI. Jika ditawarkan, bayar sekali untuk gaya kekal tanpa menambah had AI. Tetamu dalam aplikasi mendapat 3 mesej sebulan (UTC), jumlahnya 7 selepas log masuk.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Mula secara percuma, guna AI lebih banyak dengan Premium",
      intro:
        "Ulang kaji dan segerakkan kad secara percuma tanpa kad kredit. Pilih langganan Premium bulanan atau beli gaya sahaja jika tersedia. Jika anda hos sendiri, anda menanggung kos AWS dan AI.",
      tiers: [
        {
          type: "auth_tier",
          name: "Percuma",
          price: "Percuma",
          highlighted: true,
          bullets: [
            "Dalam aplikasi, 3 mesej AI sebulan (UTC) sebagai tetamu dikira dalam jumlah 7 mesej selepas log masuk. Tetamu di web mendapat percubaan berasingan.",
            "Guna kunci API OpenAI sendiri. Penggunaan melalui kunci itu tidak dikira dalam had bulanan",
            "Penyegerakan antara web, iOS dan Android disertakan",
            "Tiada kuota mengikut pelan untuk kad, fail atau jumlah storan. Had teknikal biasa bagi setiap fail dan operasi masih terpakai",
            "Import dan eksport kad, tag dan media antara pemasangan yang kami hos dengan pemasangan yang anda hos sendiri",
            "Log masuk tanpa kata laluan menggunakan kod sekali guna melalui e-mel",
          ],
          cta: {
            label: "Guna aplikasi awan kami secara percuma",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Langganan bulanan",
          highlighted: false,
          bullets: [
            "Pelanggan baharu yang layak boleh mencuba Premium secara percuma selama 7 hari. Kaedah pembayaran diperlukan",
            "Sehingga 1,000 mesej sembang AI sebulan",
            "Tema, warna, animasi dan petua",
            "Semua yang ditawarkan dalam pelan Percuma",
            "Satu langganan untuk akaun anda pada web, iOS dan Android",
            "Harga web standard termasuk cukai. Tawaran mungkin berbeza mengikut rantau dan gedung aplikasi. Harga akhir dipaparkan sebelum pembelian",
            "Langganan diperbaharui setiap bulan. Batalkan pada bila-bila masa dan kekalkan akses sehingga tempoh semasa tamat",
          ],
          cta: {
            label: "Buka aplikasi",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Pengehosan sendiri",
          price: "Percuma",
          highlighted: false,
          bullets: [
            "Aplikasi sumber terbuka dan infrastruktur AWS CDK",
            "Persediaan lengkap untuk pelaksanaan pada AWS, serta persekitaran pembangunan setempat dengan Docker dan Postgres",
            "Anda menyediakan dan mengurus infrastruktur, e-mel, pemantauan dan kelayakan akses AI",
            "Anda menanggung kos infrastruktur dan penyedia pihak ketiga",
            "Import dan eksport kad, tag dan media antara pemasangan yang kami hos dengan pemasangan yang anda hos sendiri",
          ],
          cta: {
            label: "Hos sendiri dari GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
