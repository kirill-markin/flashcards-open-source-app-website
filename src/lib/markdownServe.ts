import { DOC_SLUGS } from "@/data/docs";
import {
  CONNECTOR_DIRECTORIES,
  getConnectorDirectoryLabel,
} from "@/lib/connectorDirectories";
import { listBlogPosts, readBlogPost } from "@/lib/blog";
import {
  renderBlogDeckResourceMarkdown,
  resolveBlogDeckResource,
} from "@/lib/blogDeckResource";
import { getDocs, readDoc } from "@/lib/docs";
import {
  getLocalizedPathname,
  resolveLocaleFromPathname,
  SUPPORTED_LOCALES,
  type AppLocale,
} from "@/lib/i18n";
import { localizeInternalLinks } from "@/lib/localizeInternalLinks";
import {
  getAvailableLocalizedPathname,
  hasRouteTranslation,
} from "@/lib/routeTranslations";
import {
  getMarketingPageFromPath,
  hasMarketingPageTranslation,
  listMarketingPagePaths,
  readAllMarketingPages,
  readPageContent,
} from "@/lib/content/readPageContent";
import {
  renderMarketingPageMarkdown,
  type MarketingPageMarkdownContext,
  type MarkdownSiteContext,
} from "@/lib/content/renderMarkdown";
import { renderMarkdownLink } from "@/lib/markdownLinks";
import { PRODUCT_API_ORIGIN, PRODUCT_APP_ORIGIN, SITE_URL } from "@/lib/site";
import { CANONICAL_APP_STORE_URL, CANONICAL_GOOGLE_PLAY_URL } from "@/lib/humanPlatforms";
import {
  globalActivityPlatforms,
  globalActivitySnapshotUrl,
  type GlobalActivitySnapshot,
  type GlobalActivitySnapshotDay,
} from "@/lib/globalActivitySnapshot";
import {
  formatActivityDateRange,
  formatActivityNumber,
  formatActivityTimestamp,
} from "@/lib/activityFormatting";
import { getHomeShowcaseImagePath } from "@/lib/homeShowcaseImage";
import {
  DASHBOARDS_ROUTE_PATHNAME,
  getDashboardDisplay,
  getDashboardsPageDescription,
  getDashboardsPageTitle,
} from "@/lib/dashboardsPage";
import type { LevelOneDashboardSnapshot } from "@/lib/levelOneDashboardSnapshot";
import { levelOneDashboardSnapshotUrl } from "@/lib/levelOneDashboardSnapshotBuild";
import {
  getMcpPageDescription,
  MCP_PAGE_TITLE,
  MCP_ROUTE_PATHNAME,
} from "@/lib/mcpPage";
import { getMcpPageEndpointConnector } from "@/lib/mcpPageConnector";
import { getUiCopy } from "@/lib/uiCopy";
import {
  listPublicCatalogMarkdownPagePaths,
  renderPublicCatalogLlmsSection,
  renderPublicCatalogMarkdownDocument,
} from "@/lib/publicCatalogMarkdown";
import type { PublicCatalogReadModel } from "@/lib/publicCatalogReadModel";

const SITE_CONTEXT: MarkdownSiteContext = {
  siteUrl: SITE_URL,
  appUrl: PRODUCT_APP_ORIGIN,
  githubUrl: "https://github.com/kirill-markin/flashcards-open-source-app",
};
const DISCOVERY_URL = `${PRODUCT_API_ORIGIN}/v1/`;
const MCP_URL = "https://mcp.nibomo.com/mcp";
const DASHBOARDS_NORMALIZED_ROUTE_PATHNAME =
  DASHBOARDS_ROUTE_PATHNAME.replace(/\/+$/, "");
const MCP_NORMALIZED_ROUTE_PATHNAME = MCP_ROUTE_PATHNAME.replace(/\/+$/, "");
type MarkdownResult = {
  readonly markdown: string;
  readonly status: 200 | 404;
};

export interface MarkdownRenderContext extends MarketingPageMarkdownContext {
  readonly dashboardSnapshot?: LevelOneDashboardSnapshot;
  readonly publicCatalog: PublicCatalogReadModel | null;
}

function getMaxGlobalActivityDailyValue(
  days: ReadonlyArray<GlobalActivitySnapshotDay>,
  getValue: (day: GlobalActivitySnapshotDay) => number,
  label: string
): number {
  const [firstDay] = days;

  if (firstDay === undefined) {
    throw new Error(`Global activity snapshot days must not be empty when rendering llms.txt ${label}.`);
  }

  return days.reduce<number>(
    (maxValue, day) => Math.max(maxValue, getValue(day)),
    getValue(firstDay)
  );
}

export interface BlogMeta {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly date: string;
}

function getOriginalPageUrl(pagePath: string): string {
  if (pagePath === "") {
    return `${SITE_CONTEXT.siteUrl}/`;
  }

  return `${SITE_CONTEXT.siteUrl}/${pagePath}/`;
}

function appendMarkdownFooter(
  markdown: string,
  locale: AppLocale,
  pagePath: string
): string {
  const englishCopy = {
    agent: `*AI agents can create an account for the user in this service by starting with \`GET ${DISCOVERY_URL}\`. Once set up, they can also connect over MCP at \`${MCP_URL}\`.*`,
    htmlVersionLabel: "View the styled HTML version of this page",
    markdownTip: `*Tip: Append \`.md\` to any URL on ${SITE_CONTEXT.siteUrl} to get a clean Markdown version of that page.*`,
  };
  const frenchCopy = {
    agent: `*Les agents IA peuvent créer un compte pour l'utilisateur dans ce service en commençant par \`GET ${DISCOVERY_URL}\`. Une fois configurés, ils peuvent aussi se connecter en MCP à \`${MCP_URL}\`.*`,
    htmlVersionLabel: "Voir la version HTML mise en forme de cette page",
    markdownTip: `*Astuce : ajoutez \`.md\` à n'importe quelle URL sur ${SITE_CONTEXT.siteUrl} pour obtenir une version Markdown épurée de cette page.*`,
  };
  const footerCopyByLocale: Readonly<
    Record<
      AppLocale,
      {
        readonly agent: string;
        readonly htmlVersionLabel: string;
        readonly markdownTip: string;
      }
    >
  > = {
    en: englishCopy,
    es: {
      agent: `*Los agentes de IA pueden crear una cuenta para el usuario en este servicio empezando con \`GET ${DISCOVERY_URL}\`. Una vez configurados, también pueden conectarse por MCP en \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Ver la versión HTML con estilo de esta página",
      markdownTip: `*Consejo: añade \`.md\` a cualquier URL en ${SITE_CONTEXT.siteUrl} para obtener una versión limpia en Markdown de esa página.*`,
    },
    ar: {
      agent: `*يمكن لوكلاء الذكاء الاصطناعي إنشاء حساب للمستخدم في هذه الخدمة بدءًا من \`GET ${DISCOVERY_URL}\`. وبعد الإعداد، يمكنهم أيضًا الاتصال عبر MCP على \`${MCP_URL}\`.*`,
      htmlVersionLabel: "عرض النسخة المنسقة HTML من هذه الصفحة",
      markdownTip: `*نصيحة: أضف \`.md\` إلى أي رابط على ${SITE_CONTEXT.siteUrl} للحصول على نسخة Markdown نظيفة من الصفحة.*`,
    },
    de: {
      agent: `*KI-Agenten können in diesem Dienst ein Benutzerkonto anlegen, beginnend mit \`GET ${DISCOVERY_URL}\`. Nach der Einrichtung können sie sich auch über MCP unter \`${MCP_URL}\` verbinden.*`,
      htmlVersionLabel: "Die gestaltete HTML-Version dieser Seite ansehen",
      markdownTip: `*Tipp: Hänge \`.md\` an jede URL auf ${SITE_CONTEXT.siteUrl} an, um eine saubere Markdown-Version der Seite zu erhalten.*`,
    },
    hi: {
      agent: `*AI agent इस सेवा में उपयोगकर्ता का अकाउंट \`GET ${DISCOVERY_URL}\` से शुरू करके बना सकते हैं। सेटअप के बाद, वे MCP के जरिए \`${MCP_URL}\` पर भी कनेक्ट कर सकते हैं।*`,
      htmlVersionLabel: "इस पेज का styled HTML संस्करण देखें",
      markdownTip: `*टिप: ${SITE_CONTEXT.siteUrl} पर किसी भी URL के अंत में \`.md\` जोड़ें ताकि उसका साफ़ Markdown संस्करण मिले।*`,
    },
    ja: {
      agent: `*AI エージェントは \`GET ${DISCOVERY_URL}\` から開始して、このサービスでユーザーアカウントを作成できます。設定後は、\`${MCP_URL}\` の MCP 経由で接続することもできます。*`,
      htmlVersionLabel: "このページのスタイル付き HTML 版を見る",
      markdownTip: `*ヒント: ${SITE_CONTEXT.siteUrl} の任意の URL に \`.md\` を付けると、ページのクリーンな Markdown 版を取得できます。*`,
    },
    fr: frenchCopy,
    pt: {
      agent: `*Agentes de IA podem criar uma conta para o usuário neste serviço começando por \`GET ${DISCOVERY_URL}\`. Depois da configuração, eles também podem se conectar por MCP em \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Ver a versão HTML estilizada desta página",
      markdownTip: `*Dica: adicione \`.md\` a qualquer URL em ${SITE_CONTEXT.siteUrl} para obter uma versão Markdown limpa da página.*`,
    },
    ru: {
      agent: `*ИИ-агенты могут создать аккаунт пользователя в этом сервисе, начиная с \`GET ${DISCOVERY_URL}\`. После настройки они также могут подключиться по MCP по адресу \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Открыть оформленную HTML-версию этой страницы",
      markdownTip: `*Совет: добавьте \`.md\` к любому URL на ${SITE_CONTEXT.siteUrl}, чтобы получить чистую Markdown-версию страницы.*`,
    },
    zh: {
      agent: `*AI agent 可以从 \`GET ${DISCOVERY_URL}\` 开始，为用户在该服务中创建账号。完成设置后，也可以通过 MCP 连接 \`${MCP_URL}\`。*`,
      htmlVersionLabel: "查看此页面的带样式 HTML 版本",
      markdownTip: `*提示：在 ${SITE_CONTEXT.siteUrl} 上任意 URL 后追加 \`.md\`，即可获得该页面的纯 Markdown 版本。*`,
    },
    it: {
      agent: `*Gli agenti AI possono creare un account per l'utente in questo servizio partendo da \`GET ${DISCOVERY_URL}\`. Una volta configurati, possono anche connettersi via MCP su \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Vedi la versione HTML con stile di questa pagina",
      markdownTip: `*Suggerimento: aggiungi \`.md\` a qualsiasi URL su ${SITE_CONTEXT.siteUrl} per ottenere una versione Markdown pulita di quella pagina.*`,
    },
    ko: {
      agent: `*AI 에이전트는 \`GET ${DISCOVERY_URL}\`으로 시작해 이 서비스에서 사용자 계정을 만들 수 있습니다. 설정이 끝나면 \`${MCP_URL}\`의 MCP로 연결할 수도 있습니다.*`,
      htmlVersionLabel: "이 페이지의 스타일이 적용된 HTML 버전 보기",
      markdownTip: `*팁: ${SITE_CONTEXT.siteUrl}의 어떤 URL 뒤에든 \`.md\`를 붙이면 해당 페이지의 깔끔한 Markdown 버전을 받을 수 있습니다.*`,
    },
    id: {
      agent: `*Agen AI bisa membuat akun untuk pengguna di layanan ini dengan memulai dari \`GET ${DISCOVERY_URL}\`. Setelah disiapkan, mereka juga bisa terhubung lewat MCP di \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Lihat versi HTML bergaya dari halaman ini",
      markdownTip: `*Tips: tambahkan \`.md\` ke URL mana pun di ${SITE_CONTEXT.siteUrl} untuk mendapatkan versi Markdown yang bersih dari halaman itu.*`,
    },
    tr: {
      agent: `*AI agent'lar \`GET ${DISCOVERY_URL}\` ile başlayarak bu serviste kullanıcı için bir hesap oluşturabilir. Kurulumdan sonra \`${MCP_URL}\` adresinden MCP üzerinden de bağlanabilirler.*`,
      htmlVersionLabel: "Bu sayfanın biçimlendirilmiş HTML sürümünü görüntüle",
      markdownTip: `*İpucu: ${SITE_CONTEXT.siteUrl} üzerindeki herhangi bir URL'nin sonuna \`.md\` ekleyin ve sayfanın temiz Markdown sürümünü alın.*`,
    },
    nl: {
      agent: `*AI-agents kunnen in deze dienst een account voor de gebruiker aanmaken door te beginnen met \`GET ${DISCOVERY_URL}\`. Na het instellen kunnen ze ook via MCP verbinden op \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Bekijk de opgemaakte HTML-versie van deze pagina",
      markdownTip: `*Tip: voeg \`.md\` toe aan elke URL op ${SITE_CONTEXT.siteUrl} voor een schone Markdown-versie van die pagina.*`,
    },
    pl: {
      agent: `*Agenci AI mogą utworzyć konto użytkownika w tej usłudze, zaczynając od \`GET ${DISCOVERY_URL}\`. Po konfiguracji mogą też połączyć się przez MCP pod adresem \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Zobacz sformatowaną wersję HTML tej strony",
      markdownTip: `*Wskazówka: dodaj \`.md\` do dowolnego adresu URL w ${SITE_CONTEXT.siteUrl}, aby otrzymać czystą wersję Markdown tej strony.*`,
    },
    vi: {
      agent: `*AI agent có thể tạo tài khoản cho người dùng trong dịch vụ này bằng cách bắt đầu với \`GET ${DISCOVERY_URL}\`. Sau khi thiết lập, chúng cũng có thể kết nối qua MCP tại \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Xem bản HTML có định dạng của trang này",
      markdownTip: `*Mẹo: thêm \`.md\` vào bất kỳ URL nào trên ${SITE_CONTEXT.siteUrl} để nhận bản Markdown gọn gàng của trang đó.*`,
    },
    th: {
      agent: `*AI agent สามารถสร้างบัญชีให้ผู้ใช้ในบริการนี้ได้ โดยเริ่มจาก \`GET ${DISCOVERY_URL}\` หลังตั้งค่าเสร็จแล้ว ยังเชื่อมต่อผ่าน MCP ที่ \`${MCP_URL}\` ได้ด้วย*`,
      htmlVersionLabel: "ดูหน้านี้ในเวอร์ชัน HTML ที่จัดรูปแบบแล้ว",
      markdownTip: `*เคล็ดลับ: เติม \`.md\` ต่อท้าย URL ใดก็ได้บน ${SITE_CONTEXT.siteUrl} เพื่อรับเวอร์ชัน Markdown ที่สะอาดของหน้านั้น*`,
    },
    uk: {
      agent: `*AI-агенти можуть створити акаунт користувача в цьому сервісі, почавши з \`GET ${DISCOVERY_URL}\`. Після налаштування вони також можуть підключитися по MCP за адресою \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Відкрити оформлену HTML-версію цієї сторінки",
      markdownTip: `*Порада: додайте \`.md\` до будь-якого URL на ${SITE_CONTEXT.siteUrl}, щоб отримати чисту Markdown-версію сторінки.*`,
    },
    he: {
      agent: `*סוכני AI יכולים ליצור חשבון למשתמש בשירות הזה, החל מ-\`GET ${DISCOVERY_URL}\`. לאחר ההגדרה הם יכולים גם להתחבר דרך MCP בכתובת \`${MCP_URL}\`.*`,
      htmlVersionLabel: "הצג את גרסת ה-HTML המעוצבת של הדף הזה",
      markdownTip: `*טיפ: הוסיפו \`.md\` לכל כתובת URL באתר ${SITE_CONTEXT.siteUrl} כדי לקבל גרסת Markdown נקייה של הדף.*`,
    },
    sv: {
      agent: `*AI-agenter kan skapa ett konto åt användaren i den här tjänsten genom att börja med \`GET ${DISCOVERY_URL}\`. När allt är uppsatt kan de även ansluta via MCP på \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Visa den formaterade HTML-versionen av den här sidan",
      markdownTip: `*Tips: lägg till \`.md\` efter vilken URL som helst på ${SITE_CONTEXT.siteUrl} för att få en ren Markdown-version av sidan.*`,
    },
    da: {
      agent: `*AI-agenter kan oprette en konto til brugeren i denne tjeneste ved at starte med \`GET ${DISCOVERY_URL}\`. Når det er sat op, kan de også forbinde via MCP på \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Se den formaterede HTML-version af denne side",
      markdownTip: `*Tip: føj \`.md\` til enhver URL på ${SITE_CONTEXT.siteUrl} for at få en ren Markdown-version af siden.*`,
    },
    nb: {
      agent: `*AI-agenter kan opprette en konto for brukeren i denne tjenesten ved å starte med \`GET ${DISCOVERY_URL}\`. Når det er satt opp, kan de også koble seg til via MCP på \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Se den stilsatte HTML-versjonen av denne siden",
      markdownTip: `*Tips: Legg \`.md\` til slutt i en hvilken som helst URL på ${SITE_CONTEXT.siteUrl} for å få en ren Markdown-versjon av den siden.*`,
    },
    fi: {
      agent: `*Tekoälyagentit voivat luoda käyttäjälle tilin tähän palveluun aloittamalla osoitteesta \`GET ${DISCOVERY_URL}\`. Kun ne on määritetty, ne voivat myös yhdistää MCP:llä osoitteessa \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Katso tämän sivun muotoiltu HTML-versio",
      markdownTip: `*Vinkki: lisää \`.md\` mihin tahansa osoitteeseen sivustolla ${SITE_CONTEXT.siteUrl}, niin saat sivusta selkeän Markdown-version.*`,
    },
    cs: {
      agent: `*AI agenti mohou v této službě vytvořit uživateli účet tak, že začnou s \`GET ${DISCOVERY_URL}\`. Po nastavení se mohou také připojit přes MCP na adrese \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Zobrazit naformátovanou HTML verzi této stránky",
      markdownTip: `*Tip: připojte \`.md\` k libovolné adrese URL na ${SITE_CONTEXT.siteUrl} a získáte čistou Markdown verzi dané stránky.*`,
    },
    el: {
      agent: `*Οι πράκτορες AI μπορούν να δημιουργήσουν λογαριασμό για τον χρήστη σε αυτήν την υπηρεσία ξεκινώντας με \`GET ${DISCOVERY_URL}\`. Μετά τη ρύθμιση, μπορούν επίσης να συνδεθούν μέσω MCP στο \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Δείτε τη μορφοποιημένη έκδοση HTML αυτής της σελίδας",
      markdownTip: `*Συμβουλή: προσθέστε \`.md\` σε οποιοδήποτε URL στο ${SITE_CONTEXT.siteUrl} για να λάβετε μια καθαρή έκδοση της σελίδας σε Markdown.*`,
    },
    ro: {
      agent: `*Agenții AI pot crea un cont pentru utilizator în acest serviciu începând cu \`GET ${DISCOVERY_URL}\`. După configurare, se pot conecta și prin MCP la \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Vezi versiunea HTML stilizată a acestei pagini",
      markdownTip: `*Sfat: adaugă \`.md\` la orice URL de pe ${SITE_CONTEXT.siteUrl} ca să obții o versiune Markdown curată a paginii.*`,
    },
    hu: {
      agent: `*Az AI-ügynökök a \`GET ${DISCOVERY_URL}\` hívással kezdve létre tudnak hozni fiókot a felhasználónak ebben a szolgáltatásban. A beállítás után MCP-n keresztül is csatlakozhatnak a \`${MCP_URL}\` címen.*`,
      htmlVersionLabel: "Az oldal formázott HTML-változatának megtekintése",
      markdownTip: `*Tipp: írj \`.md\` végződést a ${SITE_CONTEXT.siteUrl} bármelyik URL-je után, és megkapod az oldal letisztult Markdown-változatát.*`,
    },
    fa: {
      agent: `*عامل‌های هوش مصنوعی می‌توانند با شروع از \`GET ${DISCOVERY_URL}\` در این سرویس برای کاربر حساب بسازند. پس از راه‌اندازی، می‌توانند از طریق MCP هم به \`${MCP_URL}\` وصل شوند.*`,
      htmlVersionLabel: "مشاهدهٔ نسخهٔ HTML قالب‌بندی‌شدهٔ این صفحه",
      markdownTip: `*نکته: به هر URL در ${SITE_CONTEXT.siteUrl} پسوند \`.md\` اضافه کنید تا نسخهٔ تمیز Markdown آن صفحه را بگیرید.*`,
    },
    ca: {
      agent: `*Els agents d'IA poden crear un compte per a l'usuari en aquest servei començant per \`GET ${DISCOVERY_URL}\`. Un cop configurats, també es poden connectar per MCP a \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Mostra la versió HTML amb estil d'aquesta pàgina",
      markdownTip: `*Consell: afegeix \`.md\` a qualsevol URL de ${SITE_CONTEXT.siteUrl} per obtenir una versió neta en Markdown d'aquesta pàgina.*`,
    },
    bn: {
      agent: `*AI এজেন্ট \`GET ${DISCOVERY_URL}\` দিয়ে শুরু করে এই সার্ভিসে ব্যবহারকারীর অ্যাকাউন্ট তৈরি করতে পারে। সেটআপ হয়ে গেলে তারা \`${MCP_URL}\`-এ MCP দিয়েও যুক্ত হতে পারে।*`,
      htmlVersionLabel: "এই পেজের স্টাইল করা HTML সংস্করণ দেখুন",
      markdownTip: `*টিপ: ${SITE_CONTEXT.siteUrl}-এর যেকোনো URL-এর শেষে \`.md\` যোগ করলে সেই পেজের পরিষ্কার Markdown সংস্করণ পাবেন।*`,
    },
    gu: {
      agent: `*AI એજન્ટ \`GET ${DISCOVERY_URL}\` થી શરૂ કરીને આ સેવામાં વપરાશકર્તા માટે ખાતું બનાવી શકે છે. સેટઅપ પછી તેઓ \`${MCP_URL}\` પર MCP દ્વારા પણ જોડાઈ શકે છે.*`,
      htmlVersionLabel: "આ પેજની સ્ટાઇલવાળી HTML આવૃત્તિ જુઓ",
      markdownTip: `*ટીપ: ${SITE_CONTEXT.siteUrl} પરની કોઈ પણ URL ના અંતે \`.md\` ઉમેરો, જેથી તે પેજની સ્વચ્છ Markdown આવૃત્તિ મળે.*`,
    },
    kn: {
      agent: `*AI ಏಜೆಂಟ್‌ಗಳು \`GET ${DISCOVERY_URL}\` ನಿಂದ ಆರಂಭಿಸಿ ಈ ಸೇವೆಯಲ್ಲಿ ಬಳಕೆದಾರರಿಗೆ ಖಾತೆ ರಚಿಸಬಹುದು. ಸೆಟಪ್ ಆದ ಮೇಲೆ ಅವು \`${MCP_URL}\` ನಲ್ಲಿ MCP ಮೂಲಕವೂ ಸಂಪರ್ಕಿಸಬಹುದು.*`,
      htmlVersionLabel: "ಈ ಪುಟದ ಶೈಲಿಯುಕ್ತ HTML ಆವೃತ್ತಿಯನ್ನು ನೋಡಿ",
      markdownTip: `*ಸಲಹೆ: ${SITE_CONTEXT.siteUrl} ನಲ್ಲಿನ ಯಾವುದೇ URL ಕೊನೆಗೆ \`.md\` ಸೇರಿಸಿದರೆ ಆ ಪುಟದ ಸ್ವಚ್ಛ Markdown ಆವೃತ್ತಿ ಸಿಗುತ್ತದೆ.*`,
    },
    ml: {
      agent: `*AI ഏജന്റുകൾക്ക് \`GET ${DISCOVERY_URL}\` ൽ തുടങ്ങി ഈ സേവനത്തിൽ ഉപയോക്താവിന് അക്കൗണ്ട് ഉണ്ടാക്കാം. സജ്ജീകരണത്തിനു ശേഷം അവയ്ക്ക് \`${MCP_URL}\` ൽ MCP വഴിയും ബന്ധിപ്പിക്കാം.*`,
      htmlVersionLabel: "ഈ പേജിന്റെ ശൈലിയുള്ള HTML പതിപ്പ് കാണുക",
      markdownTip: `*സൂചന: ${SITE_CONTEXT.siteUrl} ലെ ഏത് URL ന്റെ അവസാനവും \`.md\` ചേർത്താൽ ആ പേജിന്റെ വൃത്തിയുള്ള Markdown പതിപ്പ് ലഭിക്കും.*`,
    },
    mr: {
      agent: `*AI एजंट \`GET ${DISCOVERY_URL}\` ने सुरुवात करून या सेवेत वापरकर्त्याचे खाते तयार करू शकतात. सेटअपनंतर ते \`${MCP_URL}\` वर MCP द्वारेही जोडू शकतात.*`,
      htmlVersionLabel: "या पानाची शैलीबद्ध HTML आवृत्ती पाहा",
      markdownTip: `*टीप: ${SITE_CONTEXT.siteUrl} वरील कोणत्याही URL च्या शेवटी \`.md\` जोडा, म्हणजे त्या पानाची स्वच्छ Markdown आवृत्ती मिळेल.*`,
    },
    pa: {
      agent: `*AI ਏਜੰਟ \`GET ${DISCOVERY_URL}\` ਤੋਂ ਸ਼ੁਰੂ ਕਰ ਕੇ ਇਸ ਸੇਵਾ ਵਿੱਚ ਵਰਤੋਂਕਾਰ ਦਾ ਖਾਤਾ ਬਣਾ ਸਕਦੇ ਹਨ। ਸੈੱਟਅੱਪ ਤੋਂ ਬਾਅਦ ਉਹ \`${MCP_URL}\` ਉੱਤੇ MCP ਰਾਹੀਂ ਵੀ ਜੁੜ ਸਕਦੇ ਹਨ।*`,
      htmlVersionLabel: "ਇਸ ਸਫ਼ੇ ਦਾ ਸਟਾਈਲ ਵਾਲਾ HTML ਰੂਪ ਵੇਖੋ",
      markdownTip: `*ਸੁਝਾਅ: ${SITE_CONTEXT.siteUrl} ਉੱਤੇ ਕਿਸੇ ਵੀ URL ਦੇ ਅੰਤ ਵਿੱਚ \`.md\` ਜੋੜੋ, ਤਾਂ ਉਸ ਸਫ਼ੇ ਦਾ ਸਾਫ਼ Markdown ਰੂਪ ਮਿਲੇਗਾ।*`,
    },
    ta: {
      agent: `*AI முகவர்கள் \`GET ${DISCOVERY_URL}\` இல் தொடங்கி இந்தச் சேவையில் பயனருக்குக் கணக்கை உருவாக்க முடியும். அமைத்த பிறகு \`${MCP_URL}\` இல் MCP வழியாகவும் இணைய முடியும்.*`,
      htmlVersionLabel: "இந்தப் பக்கத்தின் வடிவமைக்கப்பட்ட HTML பதிப்பைப் பாருங்கள்",
      markdownTip: `*குறிப்பு: ${SITE_CONTEXT.siteUrl} இல் உள்ள எந்த URL இன் இறுதியிலும் \`.md\` சேர்த்தால் அந்தப் பக்கத்தின் சுத்தமான Markdown பதிப்பு கிடைக்கும்.*`,
    },
    te: {
      agent: `*AI ఏజెంట్లు \`GET ${DISCOVERY_URL}\` తో మొదలుపెట్టి ఈ సేవలో వినియోగదారుకు ఖాతా సృష్టించగలవు. సెటప్ అయ్యాక అవి \`${MCP_URL}\` వద్ద MCP ద్వారా కూడా అనుసంధానం కాగలవు.*`,
      htmlVersionLabel: "ఈ పేజీ యొక్క శైలితో కూడిన HTML వెర్షన్ చూడండి",
      markdownTip: `*చిట్కా: ${SITE_CONTEXT.siteUrl} లోని ఏ URL చివరన అయినా \`.md\` జోడిస్తే ఆ పేజీ యొక్క శుభ్రమైన Markdown వెర్షన్ వస్తుంది.*`,
    },
    ur: {
      agent: `*AI ایجنٹس \`GET ${DISCOVERY_URL}\` سے شروع کر کے اس سروس میں صارف کا اکاؤنٹ بنا سکتے ہیں۔ سیٹ اپ کے بعد وہ \`${MCP_URL}\` پر MCP کے ذریعے بھی جُڑ سکتے ہیں۔*`,
      htmlVersionLabel: "اس صفحے کا طرز شدہ HTML ورژن دیکھیں",
      markdownTip: `*مشورہ: ${SITE_CONTEXT.siteUrl} پر کسی بھی URL کے آخر میں \`.md\` لگائیں تاکہ اس صفحے کا صاف Markdown ورژن مل جائے۔*`,
    },
    sw: {
      agent: `*Mawakala wa AI wanaweza kumfungulia mtumiaji akaunti katika huduma hii wakianza na \`GET ${DISCOVERY_URL}\`. Baada ya kusanidiwa, wanaweza pia kuunganisha kupitia MCP kwenye \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Tazama toleo la HTML lenye mtindo la ukurasa huu",
      markdownTip: `*Dokezo: ongeza \`.md\` mwishoni mwa URL yoyote kwenye ${SITE_CONTEXT.siteUrl} ili kupata toleo safi la Markdown la ukurasa huo.*`,
    },
    bg: {
      agent: `*ИИ агентите могат да създадат акаунт за потребителя в тази услуга, като започнат с \`GET ${DISCOVERY_URL}\`. След настройката могат и да се свържат през MCP на адрес \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Вижте оформената HTML версия на тази страница",
      markdownTip: `*Съвет: добавете \`.md\` към всеки URL на ${SITE_CONTEXT.siteUrl}, за да получите чиста Markdown версия на тази страница.*`,
    },
    et: {
      agent: `*AI-agendid saavad selles teenuses kasutajale konto luua, alustades päringust \`GET ${DISCOVERY_URL}\`. Pärast seadistamist saavad nad ühenduda ka MCP kaudu aadressil \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Vaata selle lehe kujundatud HTML-versiooni",
      markdownTip: `*Vihje: lisa saidil ${SITE_CONTEXT.siteUrl} mis tahes aadressi lõppu \`.md\`, et saada lehest puhas Markdowni versioon.*`,
    },
    hr: {
      agent: `*AI agenti mogu korisniku stvoriti račun u ovoj usluzi tako da krenu od \`GET ${DISCOVERY_URL}\`. Nakon postavljanja mogu se povezati i preko MCP-a na \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Pogledajte oblikovanu HTML verziju ove stranice",
      markdownTip: `*Savjet: dodajte \`.md\` bilo kojoj adresi na ${SITE_CONTEXT.siteUrl} i dobit ćete čistu Markdown verziju te stranice.*`,
    },
    is: {
      agent: `*Gervigreindarumboð geta stofnað aðgang fyrir notandann í þessari þjónustu með því að byrja á \`GET ${DISCOVERY_URL}\`. Þegar uppsetningu er lokið geta þau einnig tengst um MCP á \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Skoða uppsettu HTML-útgáfuna af þessari síðu",
      markdownTip: `*Ábending: bættu \`.md\` aftan við hvaða slóð sem er á ${SITE_CONTEXT.siteUrl} til að fá hreina Markdown-útgáfu af síðunni.*`,
    },
    lt: {
      agent: `*DI agentai gali šioje paslaugoje sukurti naudotojui paskyrą pradėdami nuo \`GET ${DISCOVERY_URL}\`. Sukonfigūravę jie taip pat gali prisijungti per MCP adresu \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Peržiūrėti stilizuotą šio puslapio HTML versiją",
      markdownTip: `*Patarimas: prie bet kurio ${SITE_CONTEXT.siteUrl} adreso pridėkite \`.md\` ir gausite švarią to puslapio Markdown versiją.*`,
    },
    lv: {
      agent: `*MI aģenti šajā pakalpojumā var izveidot lietotājam kontu, sākot ar \`GET ${DISCOVERY_URL}\`. Pēc iestatīšanas tie var arī pieslēgties caur MCP adresē \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Skatīt šīs lapas noformēto HTML versiju",
      markdownTip: `*Padoms: pievieno \`.md\` jebkurai adresei vietnē ${SITE_CONTEXT.siteUrl}, lai iegūtu tīru lapas Markdown versiju.*`,
    },
    sk: {
      agent: `*AI agenti môžu v tejto službe vytvoriť používateľovi účet tak, že začnú s \`GET ${DISCOVERY_URL}\`. Po nastavení sa môžu pripojiť aj cez MCP na adrese \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Zobraziť naformátovanú HTML verziu tejto stránky",
      markdownTip: `*Tip: pripojte \`.md\` k ľubovoľnej adrese URL na ${SITE_CONTEXT.siteUrl} a získate čistú Markdown verziu danej stránky.*`,
    },
    sl: {
      agent: `*Agenti AI lahko v tej storitvi ustvarijo račun za uporabnika tako, da začnejo z \`GET ${DISCOVERY_URL}\`. Po nastavitvi se lahko povežejo tudi prek MCP na \`${MCP_URL}\`.*`,
      htmlVersionLabel: "Oglejte si oblikovano različico HTML te strani",
      markdownTip: `*Namig: kateremu koli naslovu URL na ${SITE_CONTEXT.siteUrl} dodajte \`.md\` in dobili boste čisto različico Markdown te strani.*`,
    },
    zu: {
      agent: `*Ama-ejenti e-AI angadalela umsebenzisi i-akhawunti kule sevisi ngokuqala nge-\`GET ${DISCOVERY_URL}\`. Uma sekulungisiwe, angaxhuma futhi nge-MCP ku-\`${MCP_URL}\`.*`,
      htmlVersionLabel: "Buka inguqulo ye-HTML enesitayela yaleli khasi",
      markdownTip: `*Ithiphu: Engeza \`.md\` kunoma iyiphi i-URL ku-${SITE_CONTEXT.siteUrl} ukuze uthole inguqulo ye-Markdown ehlanzekile yalelo khasi.*`,
    },
    "zh-hant": {
      agent: `*AI 助理可以從 \`GET ${DISCOVERY_URL}\` 開始，在這項服務中為使用者建立帳號。完成設定後，也可以透過 MCP 連線至 \`${MCP_URL}\`。*`,
      htmlVersionLabel: "查看此頁面的排版 HTML 版本",
      markdownTip: `*提示：在 ${SITE_CONTEXT.siteUrl} 的任何網址末尾加上 \`.md\`，即可取得該頁面的純 Markdown 版本。*`,
    },
    "en-au": englishCopy,
    "en-ca": englishCopy,
    "en-gb": englishCopy,
    "fr-ca": frenchCopy,
    "pt-pt": {
      agent: `*Os agentes de IA podem criar uma conta para o utilizador neste serviço começando por \`GET ${DISCOVERY_URL}\`. Após a configuração, também podem ligar-se a \`${MCP_URL}\` por MCP.*`,
      htmlVersionLabel: "Ver a versão HTML formatada desta página",
      markdownTip: `*Sugestão: acrescente \`.md\` no fim de qualquer URL em ${SITE_CONTEXT.siteUrl} para obter a versão em Markdown dessa página.*`,
    },
    ms: {
      agent: `*Ejen AI boleh membuat akaun untuk pengguna dalam perkhidmatan ini dengan menghantar permintaan \`GET ${DISCOVERY_URL}\` terlebih dahulu. Selepas persediaan selesai, ejen juga boleh menyambung ke \`${MCP_URL}\` melalui MCP.*`,
      htmlVersionLabel: "Lihat versi HTML berformat bagi halaman ini",
      markdownTip: `*Petua: Tambahkan \`.md\` pada hujung mana-mana URL di ${SITE_CONTEXT.siteUrl} untuk mendapatkan versi Markdown halaman tersebut.*`,
    },
    or: {
      agent: `*AI ଏଜେଣ୍ଟ \`GET ${DISCOVERY_URL}\` ରୁ ଆରମ୍ଭ କରି ଏହି ସେବାରେ ବ୍ୟବହାରକାରୀଙ୍କ ପାଇଁ ଆକାଉଣ୍ଟ ତିଆରି କରିପାରିବେ। ସେଟଅପ୍ ସରିଲେ, ସେମାନେ \`${MCP_URL}\` ରେ MCP ମାଧ୍ୟମରେ ମଧ୍ୟ ଯୋଡ଼ି ହୋଇପାରିବେ।*`,
      htmlVersionLabel: "ଏହି ପୃଷ୍ଠାର ଫର୍ମାଟ୍ ହୋଇଥିବା HTML ସଂସ୍କରଣ ଦେଖନ୍ତୁ",
      markdownTip: `*ପରାମର୍ଶ: ${SITE_CONTEXT.siteUrl} ର ଯେକୌଣସି URLର ଶେଷରେ \`.md\` ଯୋଡ଼ିଲେ ସେହି ପୃଷ୍ଠାର Markdown ସଂସ୍କରଣ ମିଳିବ।*`,
    },
  };
  const footerCopy = footerCopyByLocale[locale];

  const htmlVersionLink = renderMarkdownLink(
    footerCopy.htmlVersionLabel,
    getOriginalPageUrl(pagePath),
    "Markdown footer HTML version URL",
  );

  return `${markdown.trim()}\n\n---\n*${htmlVersionLink}*\n\n${footerCopy.agent}\n\n${footerCopy.markdownTip}`;
}

function renderMarketingPageMarkdownDocument(
  pagePath: string,
  context: MarketingPageMarkdownContext
): MarkdownResult {
  const page = getMarketingPageFromPath(pagePath);

  if (page === null) {
    return { markdown: `# 404\n\nPage not found: /${pagePath}`, status: 404 };
  }

  if (!hasMarketingPageTranslation(page.slug, page.locale)) {
    return { markdown: `# 404\n\nPage not found: /${pagePath}`, status: 404 };
  }

  const pageContent = readPageContent(page.slug, page.locale);

  return {
    markdown: appendMarkdownFooter(
      renderMarketingPageMarkdown(pageContent, page.locale, context),
      page.locale,
      pagePath
    ),
    status: 200,
  };
}

function renderDashboardsMarkdown(
  locale: AppLocale,
  snapshot: LevelOneDashboardSnapshot,
): MarkdownResult {
  const uiCopy = getUiCopy(locale);
  const dashboard = getDashboardDisplay(locale, snapshot);
  const pagePath = getPagePath(
    getLocalizedPathname(locale, DASHBOARDS_ROUTE_PATHNAME)
  );
  const lines = [
    `# ${getDashboardsPageTitle(locale)}`,
    "",
    getDashboardsPageDescription(locale),
    "",
    `- [${uiCopy.home.activity.sourceLabel}](${levelOneDashboardSnapshotUrl})`,
    `- ${dashboard.dateRange}`,
    `- ${uiCopy.home.activity.lastUpdatedLabel}: ${dashboard.generatedAt}`,
  ];

  for (const chart of dashboard.charts) {
    lines.push("", `## ${chart.title}`, "", chart.note, "");
    lines.push("<details>", `<summary>${chart.detailsLabel}</summary>`, "",
      chart.details.join("\n\n"), "", "</details>", "");
    if (chart.id === "firstLaunch") {
      lines.push(chart.range, "");
      for (const column of chart.columns) {
        const [count] = column.counts;
        const values = [count.text, ...column.shares].filter((text) => text !== "");
        const annotation = values.length === 0 ? "" : ` — ${values.join(" · ")}`;
        lines.push(`- **${column.label}**${annotation}`);
      }
    } else {
      const header = ["UTC", ...chart.legend.map(({ label }) => label)];
      const rows = chart.columns.map(({ label, counts }) => [label, ...counts.map(({ text }) => text)]);
      for (const row of [header, header.map(() => "---"), ...rows]) {
        lines.push(`| ${row.join(" | ")} |`);
      }
    }
  }

  lines.push("", `![${uiCopy.home.appPreviewAlt}](${getHomeShowcaseImagePath(locale)})`);

  return {
    markdown: appendMarkdownFooter(lines.join("\n"), locale, pagePath),
    status: 200,
  };
}

function renderMcpPageMarkdown(locale: AppLocale): MarkdownResult {
  const connector = getMcpPageEndpointConnector(locale);
  const docsPathname = getAvailableLocalizedPathname(locale, "/docs/mcp-connector/");
  const lines = [
    `# ${MCP_PAGE_TITLE}`,
    "",
    getMcpPageDescription(locale),
    "",
    ...CONNECTOR_DIRECTORIES.map((directory) =>
      `- [${getConnectorDirectoryLabel(locale, directory.name)}](${directory.href}): ${directory.products}`),
    "",
    connector.caption,
    "",
    "```text",
    connector.link.href,
    "```",
    "",
    `[${getUiCopy(locale).footer.documentationLabel}](${SITE_CONTEXT.siteUrl}${docsPathname})`,
  ];

  return {
    markdown: appendMarkdownFooter(
      lines.join("\n"),
      locale,
      getPagePath(getLocalizedPathname(locale, MCP_ROUTE_PATHNAME))
    ),
    status: 200,
  };
}

export function renderDocsListingMarkdown(locale: AppLocale): MarkdownResult {
  const uiCopy = getUiCopy(locale);
  const lines: string[] = [
    `# ${uiCopy.docs.title}`,
    "",
  ];

  for (const doc of getDocs(locale, DOC_SLUGS)) {
    const docPath = getLocalizedPathname(locale, `/docs/${doc.slug}/`);

    lines.push(
      `- [${doc.title}](${SITE_CONTEXT.siteUrl}${docPath}): ${doc.description}`
    );
  }

  return {
    markdown: appendMarkdownFooter(
      lines.join("\n"),
      locale,
      getPagePath(getLocalizedPathname(locale, "/docs/"))
    ),
    status: 200,
  };
}

export function getBlogPosts(locale: AppLocale): ReadonlyArray<BlogMeta> {
  return listBlogPosts(locale).map((post): BlogMeta => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
  }));
}

export function renderDocMarkdown(
  locale: AppLocale,
  slug: string
): MarkdownResult {
  const doc = readDoc(locale, slug);

  if (doc === null) {
    return { markdown: `# 404\n\nDocument not found: ${slug}`, status: 404 };
  }

  const docPath = getPagePath(getLocalizedPathname(locale, `/docs/${slug}/`));

  return {
    markdown: appendMarkdownFooter(
      `# ${doc.title}\n\n${localizeInternalLinks(doc.bodyMarkdown, locale)}`,
      locale,
      docPath
    ),
    status: 200,
  };
}

export function renderBlogListingMarkdown(locale: AppLocale): MarkdownResult {
  const posts = getBlogPosts(locale);
  const uiCopy = getUiCopy(locale);

  const lines: string[] = [
    `# ${uiCopy.blog.title}`,
    "",
  ];

  if (posts.length === 0) {
    lines.push(uiCopy.blog.empty);
  }

  for (const post of posts) {
    const postPath = getLocalizedPathname(locale, `/blog/${post.slug}/`);

    lines.push(
      `- [${post.title}](${SITE_CONTEXT.siteUrl}${postPath}) — ${post.date}: ${post.description}`
    );
  }

  return {
    markdown: appendMarkdownFooter(
      lines.join("\n"),
      locale,
      getPagePath(getLocalizedPathname(locale, "/blog/"))
    ),
    status: 200,
  };
}

export function renderBlogPostMarkdown(
  locale: AppLocale,
  slug: string,
  publicCatalog: PublicCatalogReadModel | null,
): MarkdownResult {
  const post = readBlogPost(locale, slug);

  if (post === null) {
    return { markdown: `# 404\n\nBlog post not found: ${slug}`, status: 404 };
  }

  const postPath = getPagePath(getLocalizedPathname(locale, `/blog/${slug}/`));
  const resource = resolveBlogDeckResource(slug, locale, publicCatalog);
  const resourceMarkdown = resource === null
    ? ""
    : `\n\n${renderBlogDeckResourceMarkdown(resource, locale)}`;

  return {
    markdown: appendMarkdownFooter(
      `# ${post.title}\n\n*${post.date}*\n\n${localizeInternalLinks(
        post.bodyMarkdown.trim(),
        locale
      )}${resourceMarkdown}`,
      locale,
      postPath
    ),
    status: 200,
  };
}

export function listMarkdownPagePaths(
  publicCatalog: PublicCatalogReadModel | null,
): ReadonlyArray<string> {
  const localizedDashboardPaths = SUPPORTED_LOCALES.filter((locale) =>
    hasRouteTranslation(DASHBOARDS_ROUTE_PATHNAME, locale)
  ).map((locale) =>
    getPagePath(getLocalizedPathname(locale, DASHBOARDS_ROUTE_PATHNAME))
  );
  const localizedMcpPaths = SUPPORTED_LOCALES.filter((locale) =>
    hasRouteTranslation(MCP_ROUTE_PATHNAME, locale)
  ).map((locale) =>
    getPagePath(getLocalizedPathname(locale, MCP_ROUTE_PATHNAME))
  );
  const localizedDocsAndBlogPaths = SUPPORTED_LOCALES.flatMap((locale) => {
    const blogPostPaths = getBlogPosts(locale).map((post) =>
      getPagePath(getLocalizedPathname(locale, `/blog/${post.slug}/`))
    );
    const docPaths = getDocs(locale, DOC_SLUGS).map((doc) =>
      getPagePath(getLocalizedPathname(locale, `/docs/${doc.slug}/`))
    );
    const docsIndexPath = hasRouteTranslation("/docs/", locale)
      ? [getPagePath(getLocalizedPathname(locale, "/docs/"))]
      : [];
    const blogIndexPath = hasRouteTranslation("/blog/", locale)
      ? [getPagePath(getLocalizedPathname(locale, "/blog/"))]
      : [];

    return [...docsIndexPath, ...docPaths, ...blogIndexPath, ...blogPostPaths];
  });

  return [
    ...listMarketingPagePaths(),
    ...localizedDashboardPaths,
    ...localizedMcpPaths,
    ...localizedDocsAndBlogPaths,
    ...(publicCatalog === null
      ? []
      : listPublicCatalogMarkdownPagePaths(publicCatalog)),
  ];
}

export function renderMarkdownDocument(
  pagePath: string,
  context: MarkdownRenderContext
): MarkdownResult {
  const marketingPageResult = renderMarketingPageMarkdownDocument(pagePath, context);

  if (marketingPageResult.status === 200) {
    return marketingPageResult;
  }

  const pagePathname = pagePath === "" ? "/" : `/${pagePath}/`;
  const { locale, routePathname } = resolveLocaleFromPathname(pagePathname);
  const normalizedRoutePathname = routePathname.replace(/\/+$/, "") || "/";

  if (
    normalizedRoutePathname === DASHBOARDS_NORMALIZED_ROUTE_PATHNAME &&
    hasRouteTranslation(DASHBOARDS_ROUTE_PATHNAME, locale)
  ) {
    if (context.dashboardSnapshot === undefined) {
      throw new Error(`The Level 1 dashboard snapshot is required to render Markdown for ${pagePathname}.`);
    }
    return renderDashboardsMarkdown(locale, context.dashboardSnapshot);
  }

  if (
    normalizedRoutePathname === MCP_NORMALIZED_ROUTE_PATHNAME &&
    hasRouteTranslation(MCP_ROUTE_PATHNAME, locale)
  ) {
    return renderMcpPageMarkdown(locale);
  }

  if (normalizedRoutePathname === "/docs" && hasRouteTranslation("/docs/", locale)) {
    return renderDocsListingMarkdown(locale);
  }

  if (normalizedRoutePathname.startsWith("/docs/")) {
    return renderDocMarkdown(locale, normalizedRoutePathname.replace(/^\/docs\//, ""));
  }

  if (normalizedRoutePathname === "/blog" && hasRouteTranslation("/blog/", locale)) {
    return renderBlogListingMarkdown(locale);
  }

  if (normalizedRoutePathname.startsWith("/blog/")) {
    return renderBlogPostMarkdown(
      locale,
      normalizedRoutePathname.replace(/^\/blog\//, ""),
      context.publicCatalog,
    );
  }

  if (context.publicCatalog !== null) {
    const publicCatalogDocument = renderPublicCatalogMarkdownDocument(
      pagePath,
      context.publicCatalog,
    );

    if (publicCatalogDocument !== null) {
      return {
        markdown: appendMarkdownFooter(
          publicCatalogDocument.markdown,
          publicCatalogDocument.locale,
          pagePath,
        ),
        status: 200,
      };
    }
  }

  return marketingPageResult;
}

export function renderLlmsText(
  globalActivitySnapshot: GlobalActivitySnapshot,
  publicCatalog: PublicCatalogReadModel | null,
): string {
  const activityCopy = getUiCopy("en").home.activity;
  const peakDailyReviewEvents = getMaxGlobalActivityDailyValue(
    globalActivitySnapshot.days,
    (day) => day.reviewEvents.total,
    "peak daily review events"
  );
  const peakDailyUniqueUsers = getMaxGlobalActivityDailyValue(
    globalActivitySnapshot.days,
    (day) => day.uniqueReviewingUsers,
    "peak daily unique users"
  );
  const dashboardsPageTitle = getDashboardsPageTitle("en");
  const dashboardsPageDescription = getDashboardsPageDescription("en");
  const dashboardsPageUrl = `${SITE_CONTEXT.siteUrl}${DASHBOARDS_ROUTE_PATHNAME}`;
  const dashboardsPageLine =
    `- [${dashboardsPageTitle}](${dashboardsPageUrl}): ${dashboardsPageDescription}`;
  const mcpPageLine =
    `- [${MCP_PAGE_TITLE}](${SITE_CONTEXT.siteUrl}${MCP_ROUTE_PATHNAME}): ${getMcpPageDescription("en")}`;
  const pagesSection = readAllMarketingPages("en")
    .map((pageContent) => {
      const pageHref =
        pageContent.slug === "home"
          ? `${SITE_CONTEXT.siteUrl}/`
          : `${SITE_CONTEXT.siteUrl}/${pageContent.slug}/`;

      return `- [${pageContent.title}](${pageHref}): ${pageContent.description}`;
    })
    .concat(dashboardsPageLine, mcpPageLine)
    .join("\n");

  const posts = getBlogPosts("en");

  const docsSection = getDocs("en", DOC_SLUGS).map(
    (doc) =>
      `- [${doc.title}](${SITE_CONTEXT.siteUrl}/docs/${doc.slug}/): ${doc.description}`
  ).join("\n");

  const blogSection =
    posts.length > 0
      ? posts
          .map(
            (post) =>
              `- [${post.title}](${SITE_CONTEXT.siteUrl}/blog/${post.slug}/): ${post.description}`
          )
          .join("\n")
      : "- Posts coming soon.";
  const publicActivitySection = [
    `- [${activityCopy.sourceLabel}](${globalActivitySnapshotUrl})`,
    `- ${activityCopy.lastUpdatedLabel}: ${formatActivityTimestamp("en", globalActivitySnapshot.generatedAtUtc)}`,
    `- ${activityCopy.dateRangeLabel}: ${formatActivityDateRange("en", globalActivitySnapshot.from, globalActivitySnapshot.to)}`,
    `- ${activityCopy.totalReviewEventsLabel}: ${formatActivityNumber("en", globalActivitySnapshot.totals.reviewEvents.total)}`,
    `- ${activityCopy.usersWithReviewEventsLabel}: ${formatActivityNumber("en", globalActivitySnapshot.totals.uniqueReviewingUsers)}`,
    `- ${activityCopy.daysInRangeLabel}: ${formatActivityNumber("en", globalActivitySnapshot.days.length)}`,
    `- ${activityCopy.peakDailyVolumeLabel}: ${formatActivityNumber("en", peakDailyReviewEvents)}`,
    `- ${activityCopy.peakDailyUniqueUsersLabel}: ${formatActivityNumber("en", peakDailyUniqueUsers)}`,
    `- ${activityCopy.dailyUniqueUsersChartTitle}: ${activityCopy.dailyUniqueUsersChartDescription}`,
    `- ${activityCopy.platformActivityChartTitle}: ${activityCopy.platformActivityChartDescription}`,
    ...globalActivityPlatforms.map((platform) =>
      `- ${activityCopy.platformLabels[platform]}: ${formatActivityNumber("en", globalActivitySnapshot.totals.reviewEvents.byPlatform[platform])}`),
  ].join("\n");
  const publicCatalogSection = publicCatalog === null
    ? ""
    : `\n\n## Public Catalog\n\n${renderPublicCatalogLlmsSection(publicCatalog)}`;

  return `# Nibomo

> Open-source flashcards app with spaced repetition, web, iOS, and Android clients, agent-ready onboarding, and a self-hosted AWS/Postgres deployment path.

## MCP integrations

${CONNECTOR_DIRECTORIES.map((directory) => `- [Nibomo in the ${directory.name} directory](${directory.href})`).join("\n")}
- Remote MCP endpoint: https://mcp.nibomo.com/mcp (Streamable HTTP).
- Requires a Nibomo account and OAuth authorization; create cards, manage decks, and review due cards with spaced repetition.
- [Connection instructions](${SITE_CONTEXT.siteUrl}/docs/mcp-connector/).
- Claude Code: authorized claude.ai connectors are available when using the same Claude subscription login; check /mcp. Direct MCP configuration is also supported.

## Pages

${pagesSection}

## Documentation

${docsSection}

## Blog

${blogSection}
${publicCatalogSection}

## Public Activity Snapshot

${publicActivitySection}

## Links

- [GitHub Repository](${SITE_CONTEXT.githubUrl})
- [Cloud App](${SITE_CONTEXT.appUrl})
- [iOS App (App Store)](${CANONICAL_APP_STORE_URL})
- [Android App (Google Play)](${CANONICAL_GOOGLE_PLAY_URL})

## Markdown Access

Any page on this site is available as clean Markdown for LLM consumption:
- Append \`.md\` to any URL (e.g. ${SITE_CONTEXT.siteUrl}/.md, ${SITE_CONTEXT.siteUrl}/pricing.md, ${SITE_CONTEXT.siteUrl}/docs/api.md)
- Or send the HTTP header \`Accept: text/markdown\` to get Markdown from the original URL`;
}

function getPagePath(pathname: string): string {
  return pathname === "/" ? "" : pathname.replace(/^\/+/, "").replace(/\/+$/, "");
}
