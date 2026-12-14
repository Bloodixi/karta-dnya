import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AuthorCard from "@/components/AuthorCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { authorJsonLd, horoscopeAuthor } from "@/lib/authors";
import { SITE, orgJsonLd } from "@/lib/site";
import HoroscopeCard from "@/components/HoroscopeCard";
import HoroscopeGrid from "@/components/HoroscopeGrid";
import PeriodNav from "@/components/PeriodNav";
import RazborCta from "@/components/RazborCta";
import TarotHint from "@/components/TarotHint";
import ZodiacSign from "@/components/ZodiacSign";
import GenderHoroscope from "@/components/GenderHoroscope";
import Faq from "@/components/Faq";
import Year2027Teaser from "@/components/Year2027";
import TelegramDaily from "@/components/TelegramDaily";
import { findTarot, findZodiac, getStones, getZodiac } from "@/lib/content";
import { signCardOfDay, ZODIAC_ARCANA } from "@/lib/tarot-links";
import { hubMeta, signMeta } from "@/lib/horoscopeMeta";
import { dayInfo, PHASES } from "@/lib/moon";
import { allHoroscopes, horoscopeFor, PERIODS, PERIOD_KEYS, periodLabel, todayKey, type PeriodKey } from "@/lib/daily";
import { canonicalPairSlug } from "@/lib/compat";

export const revalidate = 1800;
export const dynamicParams = false;

const isPeriod = (s: string): s is Exclude<PeriodKey, "segodnya"> => (PERIOD_KEYS as string[]).includes(s) && s !== "segodnya";

export function generateStaticParams() {
  return [...getZodiac().map((z) => ({ sign: z.slug })), ...PERIOD_KEYS.filter((p) => p !== "segodnya").map((p) => ({ sign: p }))];
}

export async function generateMetadata({ params }: PageProps<"/goroskop/[sign]">): Promise<Metadata> {
  const { sign } = await params;
  if (isPeriod(sign)) {
    return { ...hubMeta(sign), alternates: { canonical: `/goroskop/${sign}` } };
  }
  const z = findZodiac(sign);
  if (!z) return {};
  return { ...signMeta(z.name, "segodnya"), alternates: { canonical: `/goroskop/${sign}` } };
}

const periodAnswer: Record<Exclude<PeriodKey, "segodnya">, string> = {
  vchera: "Гороскоп на вчера помогает спокойно сверить астрологический фон прошедшего дня с реальными событиями: какие темы выходили на первый план в отношениях, работе и самочувствии и на что стоит опереться сегодня.",
  zavtra: "Гороскоп на завтра обновляется заранее и показывает общий фон дня для каждого из 12 знаков: настроение, любовь, рабочие задачи, деньги, здоровье и главный совет. Для точной картины учитывайте не только солнечный знак, но и Асцендент.",
  nedelya: "Гороскоп на неделю выделяет ключевые тенденции ближайших семи дней для всех знаков зодиака: когда проще договариваться, где стоит притормозить, на что обратить внимание в финансах и как распределить силы.",
  mesyats: "Гороскоп на месяц задаёт общую рамку на весь календарный месяц: основные акценты в личной жизни, работе, ресурсах и самочувствии для каждого знака, чтобы планировать важные шаги без спешки.",
  god: "Годовой гороскоп показывает главные векторы года для каждого знака зодиака: ключевые перемены, фокус в отношениях и делах, периоды активности и восстановления, а также практический совет на год.",
};

const periodFaq = (period: Exclude<PeriodKey, "segodnya">) => [
  {
    q: `Когда обновляется гороскоп ${PERIODS[period].title}?`,
    a: period === "zavtra"
      ? "Прогноз на завтра публикуется заранее и обновляется каждые сутки в полночь по московскому времени, чтобы вы могли сверить планы на следующий день."
      : "Ежедневные прогнозы обновляются в полночь по Москве, а обзоры на неделю, месяц и год — с началом нового календарного периода.",
  },
  {
    q: "По какому знаку лучше читать прогноз — по Солнцу или по Асценденту?",
    a: "Солнечный знак описывает внутреннее состояние и общие темы периода, а восходящий знак (Асцендент) точнее указывает, в каких сферах жизни проиграются события. Удобнее всего прочитать прогноз для обоих знаков.",
  },
  {
    q: "Чем общий гороскоп по знакам отличается от личного разбора по дате рождения?",
    a: "Общий гороскоп отражает фон для всего знака зодиака. Персональный разбор учитывает точную дату рождения — число судьбы, квадрат Пифагора и ваш личный год на двенадцать месяцев вперёд.",
  },
];

const signFaq = (name: string) => [
  {
    q: "Чем гороскоп для женщины отличается от гороскопа для мужчины?",
    a: `Общий прогноз для знака ${name} один: положение планет одинаково для всех, кто родился под этим знаком. Блоки «Для женщины» и «Для мужчины» не меняют его смысл и не приписывают полу особый характер — они показывают тот же прогноз в разных жизненных ролях: в паре, в семье, с друзьями, на работе. Можно прочитать оба и взять то, что ближе к вашей ситуации.`,
  },
  {
    q: "Когда обновляется гороскоп на сегодня?",
    a: "Каждый день в полночь по Москве. Прогноз на завтра доступен заранее, а гороскопы на неделю и месяц обновляются с началом нового периода.",
  },
  {
    q: "Какой гороскоп читать, если день рождения на границе знаков?",
    a: "Даты перехода Солнца из знака в знак немного сдвигаются от года к году. Если день рождения приходится на границу, точный солнечный знак покажет натальная карта по дате, времени и месту рождения; а дополнить портрет поможет восходящий знак.",
  },
];

export default async function SignPage({ params }: PageProps<"/goroskop/[sign]">) {
  const { sign } = await params;
  const date = todayKey();
  const author = horoscopeAuthor();
  if (isPeriod(sign)) {
    const items = allHoroscopes(sign, date);
    const periodDate = items[0]?.key ?? date;
    const moonTomorrow = sign === "zavtra" ? dayInfo(periodDate) : null;
    const periodHeading = sign === "god" ? `Гороскоп на ${periodLabel(sign, date)}` : `Гороскоп ${PERIODS[sign].title}: ${periodLabel(sign, date)}`;
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Breadcrumbs items={[{ href: "/goroskop", label: "Гороскоп" }, { href: `/goroskop/${sign}`, label: PERIODS[sign].title }]} />
        <h1 className="text-3xl md:text-4xl font-semibold">{periodHeading}</h1>
        <p className="text-muted mt-2 max-w-2xl">Прогноз {PERIODS[sign].title} для каждого знака: общий фон, любовь, дела, самочувствие и совет.</p>
        <div className="mt-4"><PeriodNav current={sign} /></div>
        <section className="card p-4 md:p-5 mt-6" aria-labelledby="period-answer">
          <h2 id="period-answer" className="text-lg font-semibold">Что важно знать о гороскопе {PERIODS[sign].title}</h2>
          <p className="text-sm text-muted mt-1.5">{periodAnswer[sign]}</p>
          {moonTomorrow && (
            <p className="text-sm text-muted mt-2">
              Лунный ориентир на завтра: {moonTomorrow.lunarDay}-й лунный день, {PHASES[moonTomorrow.phase].name.toLowerCase()}, Луна в знаке {moonTomorrow.sign.name}.{" "}
              <Link href="/razbor" className="text-accent hover:underline">Персональный разбор натальной карты</Link>{" "}
              покажет, какие сферы затронет день именно у вас.
            </p>
          )}
          {sign === "nedelya" && (
            <p className="text-sm text-muted mt-2">
              Чтобы увидеть картину шире семи дней, сверьте{" "}
              <Link href="/goroskop/mesyats" className="text-accent hover:underline">гороскоп на месяц</Link>{" "}
              и{" "}
              <Link href="/goroskop/2027" className="text-accent hover:underline">прогноз на 2027 год</Link>,
              а для персональных акцентов по дате рождения откройте{" "}
              <Link href="/razbor?tier=express#express-oplata" className="text-accent hover:underline">экспресс-разбор</Link>.
            </p>
          )}
          {sign === "mesyats" && (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-muted">
                Сезонный ориентир на {periodLabel("mesyats", date)}: время подвести итоги уходящего года, спокойно завершить начатые дела и наметить главные опоры на 2027 год. Посмотрите{" "}
                <Link href="/goroskop/2027" className="text-accent hover:underline">подробный прогноз на 2027 год</Link>{" "}
                или закажите{" "}
                <Link href="/razbor?tier=express#express-oplata" className="text-accent hover:underline">экспресс-разбор по дате рождения</Link>,
                чтобы увидеть ключевые акценты перехода в новый год.
              </p>
              <div className="border-t border-border/60 pt-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted mb-2">
                  Быстрая сводка по 12 знакам на {periodLabel("mesyats", date)}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 text-sm">
                  {items.map((h) => (
                    <li key={h.sign.slug} className="truncate">
                      <Link href={`/goroskop/${h.sign.slug}/mesyats`} className="font-medium text-accent hover:underline">
                        {h.sign.symbol} {h.sign.name}
                      </Link>
                      <span className="text-muted"> — {h.advice}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
        {(sign === "god" || sign === "mesyats") && <Year2027Teaser />}
        <HoroscopeGrid items={items} period={sign} />
        <RazborCta from={sign === "mesyats" ? "dekabr-2026" : "goroskop-period-hub"} />
        <Faq items={periodFaq(sign)} />
        {author && items.some((h) => h.source === "astro") && <AuthorCard author={author} note="гороскопы ведёт" className="mt-10" />}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: periodHeading,
            datePublished: periodDate,
            dateModified: periodDate,
            inLanguage: "ru",
            mainEntityOfPage: `${SITE.url}/goroskop/${sign}`,
            author: author ? authorJsonLd(author) : orgJsonLd(),
            publisher: orgJsonLd(),
          }}
        />
      </div>
    );
  }
  const z = findZodiac(sign);
  if (!z) notFound();
  const h = horoscopeFor(z, "segodnya", date);
  const all = getZodiac();
  const name = (s: string) => all.find((x) => x.slug === s);
  const stones = getStones().filter((s) => s.zodiac.includes(z.slug)).slice(0, 4);
  const dayCard = signCardOfDay(z.slug, date);
  const signArcana = findTarot(ZODIAC_ARCANA[z.slug] || "");
  const tarotItems = [
    ...(dayCard ? [{ card: dayCard, label: `карта дня · ${z.name}` }] : []),
    ...(signArcana && signArcana.slug !== dayCard?.slug ? [{ card: signArcana, label: "аркан знака" }] : []),
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/goroskop", label: "Гороскоп" }, { href: `/goroskop/${sign}`, label: z.name }]} />
      <div className="flex items-center gap-4">
        <ZodiacSign symbol={z.symbol} element={z.element} slug={`sign-${z.slug}`} size={84} className="shrink-0 size-16 sm:size-[84px]" />
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h1 className="text-3xl md:text-4xl font-semibold">{z.name}: гороскоп на сегодня</h1>
          <p className="text-muted">{z.dates} · {z.element} · {z.planet}</p>
        </div>
      </div>
      <div className="mt-4"><PeriodNav current="segodnya" sign={z.slug} /></div>
      {h && <div className="mt-4"><HoroscopeCard h={h} /></div>}
      {h && <GenderHoroscope h={h} />}
      <section className="card p-4 md:p-5 mt-6" aria-labelledby="sign-quick">
        <h2 id="sign-quick" className="text-lg font-semibold">Короткий маршрут для знака {z.name}</h2>
        <p className="text-sm text-muted mt-1.5">
          {z.name} — знак стихии «{z.element}» под управлением {z.planet} ({z.dates}). Сверьте{" "}
          <Link href={`/goroskop/${z.slug}/zavtra`} className="text-accent-text underline">прогноз на завтра</Link>,{" "}
          <Link href="/goroskop/mesyats" className="text-accent-text underline">гороскоп на месяц</Link>,{" "}
          <Link href={`/goroskop/${z.slug}/2027`} className="text-accent-text underline">прогноз для знака на 2027 год</Link>,{" "}
          <Link href="/goroskop/2027" className="text-accent-text underline">общий гороскоп на 2027 год</Link> и{" "}
          <Link href="/astrologiya/tranzity" className="text-accent-text underline">транзиты планет сегодня</Link>, посмотрите{" "}
          <Link href="/karta-dnya" className="text-accent-text underline">общую карту дня Таро</Link>, а для индивидуального портрета —{" "}
          <Link href="/astrologiya/natalnaya-karta" className="text-accent-text underline">натальную карту</Link> или{" "}
          <Link href="/razbor?tier=express#express-oplata" className="text-accent-text underline">экспресс-разбор на 2027 год</Link>.
        </p>
      </section>
      <Year2027Teaser sign={z.slug} name={z.name} />

      <section className="prose mt-10">
        <h2>Характер знака {z.name}</h2>
        <p>{z.description}</p>
        <p className="text-sm text-muted">Это портрет солнечного знака — внутреннего ядра. За первое впечатление отвечает <Link href={`/astrologiya/voshodyaschiy-znak#asc-${z.slug}`}>восходящий знак (Асцендент)</Link>: его можно рассчитать по дате, времени и городу рождения.</p>
        <div className="grid sm:grid-cols-2 gap-6 not-prose mt-4">
          <div className="card p-4"><p className="font-semibold">Сильные стороны</p><ul className="mt-2 text-sm text-muted list-disc ml-5">{z.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div className="card p-4"><p className="font-semibold">Над чем работать</p><ul className="mt-2 text-sm text-muted list-disc ml-5">{z.weaknesses.map((s) => <li key={s}>{s}</li>)}</ul></div>
        </div>
        <h2>В любви</h2>
        <p>{z.love}</p>
        <h2>В работе и деньгах</h2>
        <p>{z.career}</p>
        <h2>Самочувствие</h2>
        <p>{z.health}</p>
        <h2>Совместимость</h2>
        <p>
          Лучше всего: {z.compatibility.best.map((s, i) => { const o = name(s); return o ? <span key={s}>{i > 0 && ", "}<Link href={`/sovmestimost/${canonicalPairSlug(z, o)}`}>{o.name}</Link></span> : null; })}.
          Сложнее: {z.compatibility.hard.map((s, i) => { const o = name(s); return o ? <span key={s}>{i > 0 && ", "}<Link href={`/sovmestimost/${canonicalPairSlug(z, o)}`}>{o.name}</Link></span> : null; })}.
          {" "}<Link href="/sovmestimost">Проверить любую пару →</Link>
        </p>
        <h2>Талисманы</h2>
        <p>Камень: {z.stone}. Цвет: {z.color}. Счастливые числа: {z.luckyNumbers.join(", ")}.</p>
        {stones.length > 0 && <p>Подробнее о камнях: {stones.map((s, i) => <span key={s.slug}>{i > 0 && ", "}<Link href={`/kamni/${s.slug}`}>{s.name}</Link></span>)}. <Link href={`/kamni/po-znaku-zodiaka/${z.slug}`}>Все камни для знака {z.name} →</Link></p>}
      </section>

      <TarotHint
        title={`Таро для знака ${z.name}`}
        lede={<>Карта дня для знака {z.name} меняется каждый день и дополняет гороскоп одним образом. Аркан знака{signArcana ? <> — «{signArcana.name}»</> : null} постоянный: в традиции Таро он описывает характер знака языком карт.</>}
        items={tarotItems}
      />
      <section className="card p-4 md:p-5 mt-4" aria-labelledby="karta-plus-znak">
        <h2 id="karta-plus-znak" className="text-base font-semibold">Карта дня + ваш знак зодиака сегодня</h2>
        <p className="text-sm text-muted mt-1">
          Гороскоп знака {z.name} задаёт общий фон, а <Link href="/karta-dnya" className="text-accent-text underline">карта дня Таро на сегодня</Link> помогает поймать ключевой акцент суток. Перед раскладом можно также уточнить, <Link href="/taro/kogda-mozhno-gadat-po-lunnomu-kalendaryu" className="text-accent-text underline">какой сегодня день для гадания</Link>.
        </p>
      </section>

      <RazborCta from="goroskop-znak" />
      <TelegramDaily campaign="goroskop" text="Настроение знаков, карта дня и Луна — в 8:00 по Москве. Коротко и без рекламы." />

      <Faq items={signFaq(z.name)} />

      <section className="mt-10">
        <h2 className="text-2xl mb-3">Другие знаки</h2>
        <div className="flex flex-wrap gap-2">
          {all.filter((x) => x.slug !== z.slug).map((x) => (
            <Link key={x.slug} href={`/goroskop/${x.slug}`} className="chip hover:text-ink">{x.symbol}{"\uFE0E"} {x.name}</Link>
          ))}
        </div>
      </section>
      {author && h?.source === "astro" && <AuthorCard author={author} note="гороскопы ведёт" className="mt-10" />}
      {h && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: `${z.name}: гороскоп на сегодня, ${h.label}`,
            datePublished: h.key,
            dateModified: h.key,
            inLanguage: "ru",
            mainEntityOfPage: `${SITE.url}/goroskop/${sign}`,
            author: author ? authorJsonLd(author) : orgJsonLd(),
            publisher: orgJsonLd(),
          }}
        />
      )}
    </div>
  );
}
