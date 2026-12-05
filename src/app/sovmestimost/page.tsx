import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import CompatCta from "@/components/CompatCta";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import PairPicker from "@/components/PairPicker";
import RazborCta from "@/components/RazborCta";
import { getZodiac } from "@/lib/content";
import { canonicalPairSlug, compatibility } from "@/lib/compat";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Совместимость знаков зодиака: таблица пар в любви",
  description: "Совместимость знаков зодиака в любви, дружбе и работе: выберите два знака и получите процент и разбор пары. Полная таблица 12×12 и лучшие пары.",
  alternates: { canonical: "/sovmestimost" },
};

const FAQ = [
  {
    q: "Какие знаки зодиака лучше всего подходят друг другу?",
    a: "Традиционно гармоничнее всего сочетаются пары дружественных стихий — Огонь с Воздухом (например, Овен и Водолей, Лев и Весы) и Земля с Водой (Телец и Рак, Дева и Скорпион), а также знаки одной стихии при уважении границ.",
  },
  {
    q: "Что делать, если по таблице совместимости низкий процент?",
    a: "Низкий балл показывает зоны разного темпа и привычек, но не запрет на отношения. На практике ключевую роль играют не только солнечные знаки, но и полные даты рождения, а также готовность договариваться в быту.",
  },
  {
    q: "В чём разница между совместимостью по знаку зодиака и по дате рождения?",
    a: "Совместимость по знакам оценивает общую динамику стихий и характера. Расчёт по дате рождения в нумерологии дополняет картину числами судьбы, общими задачами и динамикой пары по годам.",
  },
  {
    q: "Как получить подробный разбор конкретной пары?",
    a: "Выберите оба знака в калькуляторе выше для базового разбора или перейдите к персональному разбору совместимости по точным датам рождения с акцентом на любовь, брак, конфликты и перспективы пары.",
  },
];

/** Текстовый вариант глифа знака: без него телефоны рисуют цветные эмодзи. */
const VS = "\uFE0E";

export default function CompatIndex() {
  const signs = getZodiac();
  const best = signs.flatMap((a) => signs.filter((b) => a.slug < b.slug).map((b) => ({ a, b, c: compatibility(a, b) }))).sort((x, y) => y.c.score - x.c.score).slice(0, 8);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sovmestimost", label: "Совместимость" }]} />
      <h1 className="text-3xl md:text-4xl font-semibold">Совместимость знаков зодиака</h1>
      <p className="text-muted mt-2 max-w-2xl">Выберите два знака и узнайте, насколько они подходят друг другу в любви, дружбе и работе. Оценка строится на стихиях и характере знаков.</p>
      <div className="mt-6 max-w-2xl"><PairPicker signs={signs} /></div>

      <section className="card p-5 mt-8 max-w-3xl">
        <p className="text-sm font-semibold">Как работает совместимость знаков зодиака</p>
        <p className="text-sm text-muted mt-1">
          В основе расчёта лежит баланс четырёх стихий (Огонь и Воздух усиливают друг друга, Земля и Вода дают устойчивость и глубину). Для более точной картины пары дополните знак зодиака{" "}
          <Link href="/numerologiya/sovmestimost" className="text-accent-text hover:underline font-medium">совместимостью по дате рождения</Link>{" "}
          или откройте{" "}
          <Link href="/sovmestimost-razbor" className="text-accent-text hover:underline font-medium">персональный разбор пары →</Link>
        </p>
      </section>

      {best.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl mb-3">Самые гармоничные пары</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {best.map(({ a, b, c }) => (
              <Link key={a.slug + b.slug} href={`/sovmestimost/${canonicalPairSlug(a, b)}`} className="card card-hover p-4">
                <p className="font-semibold">{a.symbol}{VS} {a.name} + {b.symbol}{VS} {b.name}</p>
                <p className="text-sm text-muted mt-1">{c.score}% · {c.verdict}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {signs.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl mb-3">Таблица совместимости</h2>
          <p className="sm:hidden flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted mb-2" aria-hidden="true">
            {signs.map((s) => <span key={s.slug} className="whitespace-nowrap">{s.symbol}{VS} {s.name}</span>)}
          </p>
          <div className="relative">
          <div className="relative overflow-x-auto card p-2">
            <table className="text-xs sm:text-sm w-full">
              <thead>
                <tr>
                  <th className="p-1"></th>
                  {signs.map((b) => <th key={b.slug} className="p-1 text-center" title={b.name}><span aria-hidden="true">{b.symbol}{VS}</span><span className="sr-only">{b.name}</span></th>)}
                </tr>
              </thead>
              <tbody>
                {signs.map((a) => (
                  <tr key={a.slug}>
                    <th className="p-1 text-left whitespace-nowrap sticky left-0 z-[1] bg-surface">{a.symbol}{VS} {a.name}</th>
                    {signs.map((b) => {
                      const c = compatibility(a, b);
                      const bg = c.score >= 80 ? "bg-accent/35 font-semibold" : c.score >= 65 ? "bg-accent/15" : "bg-sunk text-muted";
                      return (
                        <td key={b.slug} className={`p-1 text-center ${bg}`}>
                          <Link href={`/sovmestimost/${canonicalPairSlug(a, b)}`} className="block min-w-9 py-2 sm:min-w-0 sm:py-0">{c.score}</Link>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            {/* подсказка, что таблица листается вбок */}
            <div className="pointer-events-none absolute inset-y-px right-px w-8 rounded-r bg-linear-to-l from-surface to-transparent lg:hidden" aria-hidden="true" />
          </div>
          <p className="text-xs text-muted mt-2">Строка — первый знак, столбец — второй. Нажмите на число, чтобы открыть разбор пары.</p>
          <p className="text-sm text-muted mt-3 max-w-3xl">
            В разборе каждой пары есть разделы: в любви, в браке и быту, в дружбе, в работе, близость и нежность, «он — один знак, она — другой» и наоборот, сильные стороны, трудности и частые вопросы. Например: <Link href="/sovmestimost/oven-lev#lyubov" className="underline">Овен и Лев в любви</Link>, <Link href="/sovmestimost/rak-kozerog#brak" className="underline">Рак и Козерог в браке</Link>, <Link href="/sovmestimost/bliznetsy-vodoley#druzhba" className="underline">Близнецы и Водолей в дружбе</Link>, <Link href="/sovmestimost/oven-ryby#on-oven-ona-ryby" className="underline">он Овен, она Рыбы</Link>.
          </p>
        </section>
      )}
      <section className="prose mt-10">
        <h2>Как считается совместимость знаков зодиака</h2>
        <p>Оценка пары в процентах рассчитывается по сочетанию стихий (огонь, земля, воздух, вода), качеств знаков и их положения в зодиакальном круге. Знаки дружественных стихий — огонь с воздухом и земля с водой — получают более высокий базовый балл, а итоговый процент уточняется по сильным сторонам и типичным точкам напряжения пары.</p>
        <h2>Как читать оценку пары</h2>
        <p>Процент складывается из стихий и характера знаков: огонь легче понимает воздух, земля — воду, а знаки одной стихии быстро находят общий язык, но могут соперничать. Низкая оценка не приговор: она показывает, где паре придётся чаще договариваться. Откуда берутся такие правила и как к ним относиться, рассказано в статье <Link href="/astrologiya/sovmestimost-znakov-zodiaka">почему одни знаки сходятся легче</Link>.</p>
        <p>Если не уверены в знаке партнёра, особенно когда день рождения на стыке, сверьтесь с таблицей <Link href="/astrologiya/znaki-zodiaka-po-datam">знаков зодиака по датам</Link>. Взгляд нумерологии на ту же пару даёт <Link href="/numerologiya/sovmestimost">совместимость по дате рождения</Link>.</p>
      </section>
      <Faq items={FAQ} />
      <CompatCta from="sovmestimost" />
      <RazborCta from="sovmestimost" className="mt-6" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Калькулятор совместимости знаков зодиака",
          url: `${SITE.url}/sovmestimost`,
          dateModified: "2026-12-01",
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Any",
          inLanguage: "ru",
          offers: { "@type": "Offer", price: "0", priceCurrency: "RUB" },
        }}
      />
    </div>
  );
}
