import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "시작은 무료. 더 많은 AI는 Premium.",
  description:
    "Premium 월 구독에는 꾸미기 설정과 월 최대 1,000개의 AI 메시지가 포함됩니다. 별도 구매가 가능하면 한 번 결제로 꾸미기 설정을 영구 이용할 수 있습니다. 기존 AI 메시지 한도는 늘어나지 않습니다. 앱 게스트는 매월 3개, 로그인 후에는 총 7개까지 보낼 수 있습니다(UTC 기준).",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "시작은 무료. 더 많은 AI는 Premium.",
      intro:
        "카드 복습과 동기화는 신용카드 없이 무료로 이용하세요. Premium을 월 단위로 구독하거나 별도 구매가 가능할 때 꾸미기 설정만 구매할 수 있습니다. 직접 호스팅하면 AWS와 AI 비용은 본인이 부담합니다.",
      tiers: [
        {
          type: "auth_tier",
          name: "무료",
          price: "무료",
          highlighted: true,
          bullets: [
            "앱에서 게스트로 보낸 월 3개의 AI 메시지는 로그인 후 월 한도 7개에 포함됩니다(UTC 기준). 웹 게스트에게는 별도 체험이 제공됩니다.",
            "내 OpenAI API 키 사용 가능. 이 사용량은 월간 한도에 포함되지 않습니다",
            "웹, iOS, Android 간 동기화 포함",
            "카드, 파일, 전체 저장 용량에 요금제 할당량 없음. 파일 단위와 작업 단위의 일반 기술 제한은 적용됩니다",
            "호스팅 설치와 셀프 호스팅 설치 사이에서 카드, 태그, 미디어를 가져오고 내보내기",
            "이메일 일회용 코드로 비밀번호 없이 로그인",
          ],
          cta: {
            label: "호스팅 앱 무료로 쓰기",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "월간 구독",
          highlighted: false,
          bullets: [
            "조건을 충족하는 신규 구독자는 Premium을 7일간 무료로 체험할 수 있습니다. 결제 수단 등록이 필요합니다",
            "매월 AI 채팅 메시지 최대 1,000개",
            "테마, 색상, 애니메이션, 도움말",
            "무료 요금제의 모든 기능",
            "웹, iOS, Android 어디서나 계정 하나에 구독 하나",
            "웹 표준 가격에는 세금이 포함됩니다. 지역 및 스토어별 혜택은 다를 수 있으며, 최종 가격은 구매 전에 표시됩니다.",
            "매월 갱신. 언제든 취소할 수 있으며 기간이 끝날 때까지 이용 가능",
          ],
          cta: {
            label: "앱 열기",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "셀프 호스팅",
          price: "무료",
          highlighted: false,
          bullets: [
            "오픈 소스 애플리케이션과 AWS CDK 인프라",
            "AWS 전체 배포 경로와 로컬 Docker/Postgres 개발 환경",
            "인프라, 이메일, 모니터링, AI 자격 증명은 직접 준비하고 관리합니다",
            "인프라와 외부 제공업체 비용은 직접 부담합니다",
            "호스팅 설치와 셀프 호스팅 설치 사이에서 카드, 태그, 미디어를 가져오고 내보내기",
          ],
          cta: {
            label: "GitHub에서 셀프 호스팅",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
