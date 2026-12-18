import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "無料で始める。AI をもっと使うなら Premium。",
  description:
    "月額の Premium では外観設定が使え、AI メッセージを月に最大 1,000 件送れます。外観設定の買い切りが可能な場合も、AI の上限は変わりません。アプリではゲストは月に 3 件、ログイン後は合計 7 件までです（UTC 基準）。",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "無料で始める。AI をもっと使うなら Premium。",
      intro:
        "復習と同期は無料で、クレジットカードは不要です。月額の Premium のほか、提供されている場合は外観設定だけを買い切ることもできます。セルフホストでは AWS と AI の利用料がかかります。",
      tiers: [
        {
          type: "auth_tier",
          name: "無料",
          price: "無料",
          highlighted: true,
          bullets: [
            "アプリのゲストは月 3 件まで AI に送信できます（UTC 基準）。ログイン後の月 7 件には送信済みの分も含まれます。Web のゲストには別の体験枠があります。",
            "自分の OpenAI API キーを利用可能。その利用分は月間上限にカウントされません",
            "Web、iOS、Android 間の同期を利用可能",
            "カード数、ファイル数、総ストレージ容量にプラン別の上限なし（ファイル単位・操作単位の通常の技術的制限は適用）",
            "ホスト型とセルフホスト環境の間でカード、タグ、メディアをインポート・エクスポート",
            "メールのワンタイムコードでパスワードなしでサインイン",
          ],
          cta: {
            label: "ホスト型アプリを無料で使う",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "月額サブスクリプション",
          highlighted: false,
          bullets: [
            "対象の新規登録者は Premium を 7 日間無料で試せます。お支払い方法の登録が必要です",
            "AI チャットのメッセージは月に最大 1,000 件",
            "テーマ、色、アニメーション、ヒント",
            "無料プランのすべての機能",
            "1つのサブスクリプションで、Web、iOS、Android のアカウントに対応",
            "Webの標準価格は税込です。地域やストアによってオファーが異なる場合があります。最終価格は購入前に表示されます。",
            "毎月更新。いつでも解約でき、期間終了まで引き続き利用可能",
          ],
          cta: {
            label: "アプリを開く",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "セルフホスト",
          price: "無料",
          highlighted: false,
          bullets: [
            "アプリケーションと AWS CDK インフラはオープンソース",
            "AWS への完全なデプロイ手順と、Docker/Postgres を使うローカル開発環境",
            "インフラと、メール・監視・AI の認証情報は運用者が用意して管理",
            "インフラと外部プロバイダーの費用は運用者が負担",
            "ホスト型とセルフホスト環境の間でカード、タグ、メディアをインポート・エクスポート",
          ],
          cta: {
            label: "GitHub からセルフホスト",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
