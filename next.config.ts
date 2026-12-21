import type { NextConfig } from "next";
import { UMAMI_INTERNAL_URL } from "./src/lib/umami";
import { allPairs, canonicalPairSlug } from "./src/lib/compat";

// Префикс короткой ссылки → [utm_source, utm_medium].
const SHORT_LINKS: Record<string, [string, string]> = {
  yt: ["youtube", "shorts"],
  tg: ["telegram", "social"],
  vk: ["vk", "social"],
  dz: ["dzen", "social"],
  ig: ["instagram", "social"],
};

const SECURITY_HEADERS = [
  // без preload: из списка предзагрузки браузеров домен потом не убрать быстро
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // form-action: формы сайта уходят на свой адрес; оформление оплаты отвечает 303 на confirmation_url ЮKassa
  // (yoomoney.ru/…), а Chrome проверяет form-action по всей цепочке переадресаций — домены ЮKassa/ЮMoney нужны.
  // script-src не задаём: инлайн-скрипты Next и Метрики потребуют nonce.
  {
    key: "Content-Security-Policy",
    value: [
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://yoomoney.ru https://*.yoomoney.ru https://yookassa.ru https://*.yookassa.ru",
    ].join("; "),
  },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Картинки из public/ без хэша в имени: карты, камни, сонник, обложки, авторы, логотип и иконки.
// Имена стабильные (при замене картинки меняется и её имя или это допустимо раз в месяц), поэтому 30 дней без immutable.
const LONG_CACHE = [{ key: "Cache-Control", value: "public, max-age=2592000" }];
const STATIC_ASSETS = ["/cards/:path*", "/stones/:path*", "/dreams/:path*", "/articles/:path*", "/authors/:path*", "/logo-:file", "/icon.png", "/apple-icon.png", "/favicon.ico"];

// Личные страницы покупателя (ссылка = доступ к разбору/чеку): адрес не должен уходить в Referer и поисковики.
const PRIVATE_PATHS = ["/r/:path*", "/razbor/r/:path*", "/razbor/chek/:path*", "/razbor/spasibo"];

const nextConfig: NextConfig = {
  output: "standalone",
  images: { unoptimized: true },
  trailingSlash: false,
  poweredByHeader: false,
  // Шрифты для OG-картинок читаются через fs в рантайме (карта дня и луна пересчитываются по дате).
  outputFileTracingIncludes: { "/**": ["./src/app/_og/*.ttf"] },
  // Заголовки безопасности для всех ответов; для личных страниц разбора — без Referer и без индексации.
  // Правило ниже по списку перекрывает тот же заголовок выше (Referrer-Policy у личных страниц).
  headers: async () => [
    { source: "/:path*", headers: SECURITY_HEADERS },
    ...STATIC_ASSETS.map((source) => ({ source, headers: LONG_CACHE })),
    ...PRIVATE_PATHS.map((source) => ({
      source,
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    })),
  ],
  // Umami через свой домен: скрипт и приём событий проксируются во внутренний сервис (src/lib/umami.ts).
  rewrites: async () => [
    { source: "/u/k.js", destination: `${UMAMI_INTERNAL_URL}/k.js` },
    { source: "/u/api/send", destination: `${UMAMI_INTERNAL_URL}/api/send` },
  ],
  // Статьи, которые поглотили отдельные страницы-инструменты: старый адрес статьи → новая страница.
  redirects: async () => [
    // Единое зеркало: www → основной домен (постоянная переадресация, чтобы не плодить дубли в индексе).
    {
      source: "/:path*",
      has: [{ type: "host", value: "www.karta-dnya.ru" }],
      destination: "https://karta-dnya.ru/:path*",
      permanent: true,
    },
    { source: "/astrologiya/voshodyaschiy-znak-asc", destination: "/astrologiya/voshodyaschiy-znak", permanent: true },
    { source: "/taro/karta-dnya", destination: "/karta-dnya", statusCode: 301 },
    { source: "/praktiki/affirmaciya-dnya", destination: "/praktiki/affirmacii/dnya", statusCode: 301 },
    // Гороскоп на сегодня живёт по адресу знака без периода: /goroskop/oven/segodnya → /goroskop/oven.
    { source: "/goroskop/:sign(oven|telets|bliznetsy|rak|lev|deva|vesy|skorpion|strelets|kozerog|vodoley|ryby)/segodnya", destination: "/goroskop/:sign", statusCode: 301 },
    { source: "/goroskop/segodnya", destination: "/goroskop", statusCode: 301 },
    // Короткие ссылки для описаний роликов и постов: karta-dnya.ru/yt/chislo-sudby → страница с UTM-метками площадки.
    // Временная переадресация: метки могут поменяться, браузеры не должны её запоминать.
        // Короткие чистые ссылки для роликов и автоответчика -> Экспресс-фокус 2027 на сайте.
    { source: "/yol", destination: "/razbor?tier=express&utm_source=social&utm_campaign=yol#express-oplata", permanent: false },
    { source: "/123", destination: "/razbor?tier=express&utm_source=social&utm_campaign=pick3#express-oplata", permanent: false },
    { source: "/luna", destination: "/razbor?tier=express&utm_source=social&utm_campaign=luna#express-oplata", permanent: false },
    { source: "/2027", destination: "/razbor?tier=express&utm_source=social&utm_campaign=2027#express-oplata", permanent: false },
    ...Object.entries(SHORT_LINKS).flatMap(([key, [source, medium]]) => [
      { source: `/${key}`, destination: `/?utm_source=${source}&utm_medium=${medium}`, permanent: false },
      { source: `/${key}/:path+`, destination: `/:path+?utm_source=${source}&utm_medium=${medium}`, permanent: false },
    ]),
    // Статьи, поглощённые инструментами и страницами символов сонника (текст — content/tools и content/data/sonnik-extra).
    { source: "/taro/taro-da-net", destination: "/taro/da-net", permanent: true },
    { source: "/taro/starshie-arkany-taro", destination: "/taro/arkany/starshie", permanent: true },
    { source: "/taro/rasklad-tri-karty", destination: "/taro/tri-karty", permanent: true },
    { source: "/numerologiya/numerologicheskaya-sovmestimost", destination: "/numerologiya/sovmestimost", permanent: true },
    { source: "/numerologiya/znachenie-chisel-na-chasah", destination: "/numerologiya/chisla-na-chasah", permanent: true },
    { source: "/sonnik/k-chemu-snitsya-voda", destination: "/sonnik/voda", permanent: true },
    { source: "/sonnik/k-chemu-snitsya-zmeya", destination: "/sonnik/zmeya", permanent: true },
    { source: "/sonnik/k-chemu-snyatsya-zuby", destination: "/sonnik/zuby", permanent: true },
    { source: "/sonnik/k-chemu-snitsya-beremennost", destination: "/sonnik/beremennost", permanent: true },
    { source: "/sonnik/k-chemu-snitsya-byvshiy", destination: "/sonnik/byvshiy", permanent: true },
    { source: "/sonnik/k-chemu-snyatsya-umershie", destination: "/sonnik/umershiy-rodstvennik", permanent: true },
    // 66 зеркал совместимости знаков зодиака → 301 на канонический адрес (в порядке зодиака).
    ...allPairs()
      .filter((p) => p.slug !== canonicalPairSlug(p.a, p.b))
      .map((p) => ({
        source: `/sovmestimost/${p.slug}`,
        destination: `/sovmestimost/${canonicalPairSlug(p.a, p.b)}`,
        statusCode: 301,
      })),
  ],
};

export default nextConfig;
