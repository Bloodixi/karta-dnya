import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import RazborCta from "@/components/RazborCta";
import { dayInfo, LUNAR_DAYS, monthDays, type DayInfo } from "@/lib/moon";
import { monthLabel } from "@/lib/moon-month";
import { orgJsonLd, pageTitle, SITE } from "@/lib/site";

const PATH = "/lunnyy-kalendar/strizhki";

export const metadata: Metadata = {
  title: pageTitle("Лунный календарь стрижек на декабрь 2026 и 2027 год"),
  description:
    "Благоприятные и неблагоприятные дни для стрижки волос по лунному календарю на декабрь 2026 и весь 2027 год: фазы Луны, лунные дни и советы по уходу.",
  alternates: { canonical: PATH },
};

const FAQ = [
  {
    q: "В какие лунные дни лучше всего стричь волосы в 2027 году?",
    a: "Традиционно благоприятными считаются дни растущей Луны, а также 5, 6, 8, 11, 13, 14, 19, 21, 22, 26 и 27 лунные сутки. В эти дни стрижка поддерживает рост и густоту волос.",
  },
  {
    q: "Когда стрижку лучше отложить?",
    a: "Неблагоприятными по лунному календарю обычно считают 9, 15, 23 и 29 лунные дни, а также дни новолуния и затмений (в 2027 году это 6 февраля, 20–21 февраля, 18 июля, 2 августа и 17 августа).",
  },
  {
    q: "Влияет ли фаза Луны на скорость роста волос?",
    a: "Считается, что стрижка на растущей Луне ускоряет рост волос, а на убывающей — помогает дольше сохранять форму стрижки и укрепляет корни.",
  },
  {
    q: "Как выбрать день для окрашивания и ухода?",
    a: "Для окрашивания и питательных масок хорошо подходят дни растущей Луны и спокойные нейтральные сутки. Агрессивные процедуры лучше не планировать на полнолуние и 9, 15, 23, 29 лунные дни.",
  },
];

type HairRating = "good" | "avoid" | "neutral";

function rateHairDay(d: DayInfo): HairRating {
  const hair = (LUNAR_DAYS[d.lunarDay]?.hair ?? "").toLowerCase();
  if (hair.includes("не стоит") || hair.includes("неблагоприят") || hair.includes("отлож")) return "avoid";
  if (hair.includes("можно") || hair.includes("благоприят") || hair.includes("на пользу") || hair.includes("удач")) {
    return "good";
  }
  return "neutral";
}

function summarizeMonth(year: number, month: number) {
  const days = monthDays(year, month);
  const good: number[] = [];
  const avoid: number[] = [];

  for (const d of days) {
    const dayNum = Number(d.key.slice(8, 10));
    const rating = rateHairDay(d);
    if (rating === "good") good.push(dayNum);
    else if (rating === "avoid") avoid.push(dayNum);
  }

  return {
    label: monthLabel(`${year}-${String(month).padStart(2, "0")}`),
    good,
    avoid,
  };
}

const MONTHS_2027 = Array.from({ length: 12 }, (_, i) => i + 1);

export default function HaircutCalendarPage() {
  const dec2026 = summarizeMonth(2026, 12);
  const year2027 = MONTHS_2027.map((m) => ({ month: m, ...summarizeMonth(2027, m) }));
  const sampleGood = dayInfo("2027-01-14");

  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs
        items={[
          { href: "/lunnyy-kalendar", label: "Лунный календарь" },
          { href: PATH, label: "Календарь стрижек 2027" },
        ]}
      />

      <h1 className="text-3xl md:text-4xl font-semibold">
        Лунный календарь стрижек на декабрь 2026 и 2027 год
      </h1>
      <p className="mt-3 max-w-3xl text-muted">
        <strong>Коротко:</strong> ниже собраны благоприятные и неблагоприятные дни для стрижки волос на декабрь 2026 и
        каждый месяц 2027 года. Расчёт выполнен по лунным дням и фазам Луны на московский полдень — выберите удобную
        дату заранее или сверьте сегодняшний день в{" "}
        <Link href="/lunnyy-kalendar" className="text-accent-text underline">
          лунном календаре на сегодня
        </Link>
        .
      </p>

      <section className="mt-8 card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold">Декабрь 2026 — ближайшие дни для стрижки</h2>
          <span className="chip">актуально сейчас</span>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Благоприятные дни</h3>
            <p className="mt-2 text-base">{dec2026.good.join(", ")} декабря</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Лучше отложить</h3>
            <p className="mt-2 text-base">{dec2026.avoid.join(", ")} декабря</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted">
          Остальные числа месяца — нейтральные: подходят для подравнивания кончиков и привычного ухода.
        </p>
      </section>

      <section className="mt-10">
        <div className="ornament mb-4">
          <h2 className="text-2xl">Календарь стрижек на 2027 год по месяцам</h2>
          <span className="mono">12 месяцев</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {year2027.map((m) => (
            <div key={m.month} className="card p-5">
              <h3 className="text-xl font-semibold capitalize">{m.label.nom}</h3>
              <p className="mt-3 text-sm">
                <strong className="text-foreground">Благоприятные:</strong>{" "}
                <span className="text-muted">{m.good.join(", ")}</span>
              </p>
              <p className="mt-2 text-sm">
                <strong className="text-foreground">Неблагоприятные:</strong>{" "}
                <span className="text-muted">{m.avoid.join(", ")}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="prose mt-10">
        <h2>Как пользоваться лунным календарём стрижек</h2>
        <p>
          В основе расчёта — лунные сутки и смена фаз Луны. Например, на растущей Луне (как {sampleGood.lunarDay}-й
          лунный день) стрижка традиционно помогает волосам быстрее восстанавливаться, а на убывающей — дольше держит
          форму.
        </p>
        <p>
          Если вы планируете смену образа в дни коридоров затмений 2027 года, лучше сверить даты в{" "}
          <Link href="/astrologiya/zatmeniya-2027">календаре затмений 2027</Link> и перенести визит к мастеру на
          спокойный день. Общий настрой года смотрите также в{" "}
          <Link href="/goroskop/2027">гороскопе на 2027 год</Link> и{" "}
          <Link href="/kitayskiy-goroskop/2027">китайском гороскопе 2027</Link>.
        </p>
      </section>

      <RazborCta from="lunnyy-kalendar-strizhki" tier="express" />

      <Faq items={FAQ} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Лунный календарь стрижек на декабрь 2026 и 2027 год",
          url: `${SITE.url}${PATH}`,
          inLanguage: "ru",
          author: orgJsonLd(),
          publisher: orgJsonLd(),
        }}
      />
    </article>
  );
}
