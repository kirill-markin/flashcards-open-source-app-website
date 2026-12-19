import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "免费开始，升级 Premium 获得更多 AI。",
  description:
    "Premium 月度订阅包含外观设置和每月最多 1,000 条 AI 消息。如可单独购买外观，一次付费即可永久使用，AI 额度不变。应用内访客每月可发送 3 条 AI 消息，登录后共 7 条，按 UTC 自然月计算。",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "免费开始，升级 Premium 获得更多 AI。",
      intro:
        "无需信用卡即可免费复习和同步。你可以按月订阅 Premium，也可以在提供单独购买选项时只购买外观设置。自行托管时，AWS 和 AI 服务费用由你承担。",
      tiers: [
        {
          type: "auth_tier",
          name: "免费版",
          price: "免费",
          highlighted: true,
          bullets: [
            "在已安装的应用中，访客每个自然月（UTC）可发送 3 条 AI 消息，已用条数计入登录后每月共 7 条的额度。网页版访客可单独试用。",
            "可使用你自己的 OpenAI API 密钥；其用量不计入每月限额",
            "包含 Web、iOS 和 Android 之间的同步",
            "卡片、文件或总存储空间不设按套餐划分的配额；仍适用正常的单文件和单次操作技术限制",
            "可在托管版与自行托管版之间导入和导出卡片、标签及媒体",
            "使用电子邮件一次性验证码免密码登录",
          ],
          cta: {
            label: "免费使用托管应用",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "按月订阅",
          highlighted: false,
          bullets: [
            "符合条件的新订阅用户可免费试用 Premium 7 天，需提供付款方式",
            "每月最多 1,000 条 AI 聊天消息",
            "主题、颜色、动画和提示",
            "包含免费版的全部功能",
            "你的账户在 Web、iOS 和 Android 上共用一份订阅",
            "Web 标准价格包含税费。地区和应用商店的优惠可能有所不同；最终价格会在购买前显示。",
            "按月续订；可随时取消，访问权限保留至当期结束",
          ],
          cta: {
            label: "打开应用",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "自行托管",
          price: "免费",
          highlighted: false,
          bullets: [
            "应用和 AWS CDK 基础设施均为开源",
            "提供完整的 AWS 部署路径，以及基于 Docker/Postgres 的本地开发路径",
            "基础设施以及电子邮件、监控和 AI 凭证均由运营者提供和维护",
            "基础设施和第三方服务商费用由运营者承担",
            "可在托管版与自行托管版之间导入和导出卡片、标签及媒体",
          ],
          cta: {
            label: "从 GitHub 自行托管",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
