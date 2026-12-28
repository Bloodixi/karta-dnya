import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import TarotCardView from "@/components/TarotCardView";
import RazborCta from "@/components/RazborCta";
import TelegramDaily from "@/components/TelegramDaily";
import TomorrowCard from "@/components/TomorrowCard";
import { cardOfDay, formatDateRu, todayKey } from "@/lib/daily";
import { findTarotExtra, getZodiac } from "@/lib/content";
import { ORG_ID, SITE, orgJsonLd } from "@/lib/site";
import ArticleLinks from "@/components/ArticleLinks";
import CardVideoBlock from "@/components/CardVideoBlock";
import DivinationDayBlock from "@/components/DivinationDayBlock";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: { absolute: "Карта дня Таро на сегодня: значение и совет дня" },
  description: "Карта дня Таро на сегодня: одна карта для всех, её значение в прямом или перевёрнутом положении, любовь, дела и совет на день. Новая карта каждую полночь.",
  alternates: { canonical: "/karta-dnya" },
};

const FAQ = [
  { q: "Что такое карта дня?", a: "Одна карта Таро, вытянутая на текущие сутки. Она не предсказывает события, а задаёт тему для внимания: на что посмотреть внимательнее и какой настрой выбрать." },
  { q: "Когда меняется карта дня на сегодня?", a: "Каждую полночь по московскому времени. Карта одна для всех посетителей, поэтому её можно обсудить с друзьями." },
  { q: "Что значит перевёрнутая карта дня?", a: "Перевёрнутое положение смягчает или переворачивает смысл карты: тема та же, но проявляется через задержку, сомнение или внутреннюю работу." },
  { q: "Чем карта дня отличается от гороскопа на сегодня?", a: "Гороскоп написан для вашего знака зодиака и опирается на положение планет, а карта дня одна для всех и работает как общий совет. Их удобно читать вместе." },
];

const DAILY_PRACTICES = [
  { href: "/runy/runa-dnya", label: "Руна дня" },
  { href: "/praktiki/affirmacii/dnya", label: "Аффирмация дня" },
  { href: "/goroskop", label: "Гороскоп на сегодня" },
  { href: "/lunnyy-kalendar", label: "Лунный день" },
];

export default function CardOfDayPage() {
  const date = todayKey();
  const today = cardOfDay(date);
  const extra = today ? findTarotExtra(today.card.slug) : null;
  const zodiac = getZodiac();
  const pageTitleText = `Карта дня на сегодня, ${formatDateRu(date)}`;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/karta-dnya", label: "Карта дня" }]} />
      <h1 className="text-3xl md:text-4xl font-semibold">{pageTitleText}</h1>
      <p className="text-muted mt-2 max-w-2xl">
        Одна карта на сегодня для всех. Прочитайте значение, выделите одну мысль и понаблюдайте, как она проявится в течение дня. Это не предсказание, а повод для внимательности.
      </p>
      <nav aria-label="Другие практики на сегодня" className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mono mr-1">Другие практики на сегодня:</span>
        {DAILY_PRACTICES.map((p) => (
          <Link key={p.href} href={p.href} className="chip hover:text-ink">{p.label}</Link>
        ))}
      </nav>
      {today ? (
        <div className="mt-8 grid gap-8 md:grid-cols-[260px_1fr] items-start">
          <div className="w-60 md:w-full md:sticky md:top-24">
            <TarotCardView slug={today.card.slug} name={today.card.name} reversed={today.reversed} flipIn priority sizes="(min-width: 768px) 260px, 106px" />
            <p className="text-xs text-muted mt-3 text-center">{today.card.arcana === "major" ? "Старший аркан" : today.card.suitName} · {today.card.keywords.slice(0, 3).join(" · ")}</p>
          </div>
          <div>
            <p className="mono">Сегодня выпала</p>
            <h2 className="display text-3xl md:text-4xl leading-tight mt-2">
              {today.card.name}
              <span className="text-accent-text"> · {today.reversed ? "перевёрнутая" : "прямая"}</span>
            </h2>
            <div className="card p-4 mt-4">
              <p className="mono mb-1">Совет карты дня за 10 секунд</p>
              <p className="text-sm text-muted">
                {today.card.advice} Ключевые темы: {today.card.keywords.slice(0, 3).join(", ")}{today.reversed ? " (в перевёрнутом положении — через паузу и внутреннюю проверку)" : ""}.
              </p>
            </div>
            <CardVideoBlock slug={today.card.slug} className="mt-6" />
            <div className="prose mt-4">
              <h2>Значение</h2>
              <p>{today.reversed ? today.card.reversed : today.card.upright}</p>
              <h2>В отношениях</h2>
              <p>{today.card.love}</p>
              <h2>В делах</h2>
              <p>{today.card.career}</p>
              {extra && (<><h2>Как прожить этот день</h2><p>{extra.dayCard}</p></>)}
              <h2>Совет дня</h2>
              <blockquote>{today.card.advice}</blockquote>
              <p>
                <Link href={`/taro/karty/${today.card.slug}`}>Подробнее о карте «{today.card.name}»</Link> · <Link href="/taro/karty">все 78 карт</Link> · <Link href="/taro">раздел Таро</Link>
              </p>
              <p className="text-sm text-muted">Любите символы попроще? Посмотрите <Link href="/runy/runa-dnya">руну дня</Link> из Старшего Футарка. Прогноз для своего знака — в <Link href="/goroskop">гороскопе на сегодня</Link>, а народные приметы на этот день собраны в статье <Link href="/praktiki/primety-na-segodnya">приметы на сегодня</Link>. Перед раскладом можно также уточнить, <Link href="/taro/kogda-mozhno-gadat-po-lunnomu-kalendaryu">какой сегодня день для гадания</Link>.</p>
            </div>
            <TomorrowCard campaign="karta-dnya" className="mt-6" />
            <TelegramDaily campaign="karta-dnya" text="Карта дня, настроение знаков и Луна — в 8:00 по Москве. Коротко, спокойно и без рекламы." className="mt-4" />
          </div>
        </div>
      ) : (
        <p className="mt-6 text-muted">Колода готовится, загляните чуть позже.</p>
      )}
      <section className="card p-5 mt-8" aria-labelledby="karta-zodiac-today">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 id="karta-zodiac-today" className="text-xl font-semibold">Карта дня + ваш знак зодиака сегодня</h2>
          <Link href="/goroskop/mesyats" className="text-sm text-accent-text underline">Гороскоп на месяц →</Link>
        </div>
        <p className="text-sm text-muted mb-3">Соедините общий символ Таро со своим солнечным знаком, чтобы увидеть, в какой сфере дня подсказка прозвучит ярче всего:</p>
        <div className="flex flex-wrap gap-2">
          {zodiac.map((z) => (
            <Link key={z.slug} href={`/goroskop/${z.slug}`} className="chip hover:text-ink">
              {z.symbol}{"\uFE0E"} {z.name}
            </Link>
          ))}
        </div>
      </section>
      <DivinationDayBlock date={date} className="mt-8" />
      <ArticleLinks path="/karta-dnya" />
      <RazborCta from="karta-dnya" tier="express" />
      <Faq items={FAQ} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE.url}/karta-dnya#webpage`,
          url: `${SITE.url}/karta-dnya`,
          name: pageTitleText,
          description: metadata.description,
          inLanguage: "ru",
          dateModified: date,
          isPartOf: { "@id": `${SITE.url}/#website` },
          publisher: { "@id": ORG_ID },
        }}
      />
      {today && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: `${pageTitleText}: ${today.card.name} (${today.reversed ? "перевёрнутая" : "прямая"})`,
            datePublished: date,
            dateModified: date,
            inLanguage: "ru",
            mainEntityOfPage: `${SITE.url}/karta-dnya`,
            author: orgJsonLd(),
            publisher: orgJsonLd(),
          }}
        />
      )}
    </div>
  );
}
