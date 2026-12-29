import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import MoonPhase from "@/components/MoonPhase";
import MoonStrip from "@/components/MoonStrip";
import Starfield from "@/components/Starfield";
import TelegramDaily from "@/components/TelegramDaily";
import Faq from "@/components/Faq";
import { authorJsonLd, horoscopeAuthor } from "@/lib/authors";
import { formatDateRu, shiftKey, todayKey } from "@/lib/daily";
import { dayInfo, isMoonDayIndexed, LUNAR_DAYS, monthDays, PHASES, type PhaseKey } from "@/lib/moon";
import { getTreeDatesDec2026, TREE_FAQ_2026 } from "@/lib/lunarTree2027";
import { getSvyatkiDates2027, SVYATKI_FAQ_2027 } from "@/lib/svyatki2027";
import { lunarMonthWindow, monthLabel } from "@/lib/moon-month";
import { moonIllumination, mskNoon } from "@/lib/astro/engine";
import { SITE, orgJsonLd } from "@/lib/site";
import ArticleLinks from "@/components/ArticleLinks";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Лунный календарь на сегодня: лунный день и фаза Луны",
  description: "Лунный календарь на сегодня и на месяц: фаза Луны, лунный день, знак Луны, благоприятные дни для стрижки, посадок, гадания и важных дел на каждый день.",
  alternates: { canonical: "/lunnyy-kalendar" },
};

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const FAQ = [
  { q: "Как считается лунный день?", a: "Лунный день начинается с восхода Луны; в календаре на сайте он определяется по возрасту Луны на московский полдень, как в большинстве массовых календарей." },
  { q: "Почему в месяце бывает 29 или 30 лунных дней?", a: "Лунный цикл длится 29,53 суток, поэтому 30-й день случается не каждый месяц и обычно короткий." },
  { q: "Когда лучше стричься по лунному календарю?", a: "Традиционно на растущей Луне и в «сильные» лунные дни; на 9, 15, 23 и 29 день стрижку обычно откладывают." },
  ...TREE_FAQ_2026,
  ...SVYATKI_FAQ_2027,
];

const DIVINATION_BY_PHASE: Record<PhaseKey, string> = {
  "new": "Новолуние — время тихих вопросов о намерениях и новых планах на месяц; лучше вытянуть одну спокойную карту дня без перебора вариантов.",
  "waxing-crescent": "Молодая растущая Луна хорошо подходит для раскладов на начинания, отношения и перспективы роста в ближайшие недели.",
  "first-quarter": "Первая четверть помогает прояснить выбор и увидеть, что мешает движению вперёд — удобно использовать короткий вопрос «Да / Нет».",
  "waxing-gibbous": "Перед полнолунием интуиция обостряется: в этот день проще увидеть скрытые мотивы и проверить готовность к важному шагу.",
  "full": "Полнолуние — пик ясности для глубоких вопросов о результатах и отношениях; избегайте эмоциональной спешки и перепроверок одного и того же вопроса.",
  "waning-gibbous": "На убывающей Луне после полнолуния лучше спрашивать, что стоит завершить, отпустить или разобрать в делах.",
  "last-quarter": "Последняя четверть подходит для честного разбора накопленных сомнений и мягкого освобождения от лишних обязательств.",
  "waning-crescent": "Конец лунного цикла — время спокойной рефлексии и отдыха; для гадания подойдёт одна настраивающая карта или руна дня.",
};

const plural = (n: number, one: string, few: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many;

/** Ближайший день (не раньше завтра), с которого начинается фаза `phase`. */
function nextPhaseStart(today: string, phase: "new" | "full"): { key: string; inDays: number } | null {
  let prev = dayInfo(today).phase;
  for (let i = 1; i <= 31; i++) {
    const key = shiftKey(today, i);
    const cur = dayInfo(key).phase;
    if (cur === phase && prev !== phase) return { key, inDays: i };
    prev = cur;
  }
  return null;
}

export default function LunarPage() {
  const key = todayKey();
  const today = dayInfo(key);
  const [y, m] = key.split("-").map(Number);
  const days = monthDays(y, m);
  const ld = LUNAR_DAYS[today.lunarDay];
  const ph = PHASES[today.phase];
  const monthName = formatDateRu(key, { month: "long", year: "numeric" });
  // Освещённость — тем же расчётом и на тот же момент (12:00 МСК), что на «Луне в знаке», целым процентом.
  const illum = Math.round(moonIllumination(mskNoon(key)));
  // Смещение первого числа под строку «Пн…Вс» (неделя с понедельника).
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const upcoming = [
    { label: "Полнолуние", next: nextPhaseStart(key, "full") },
    { label: "Новолуние", next: nextPhaseStart(key, "new") },
  ]
    .filter((u): u is { label: string; next: { key: string; inDays: number } } => u.next !== null)
    .sort((a, b) => a.next.inDays - b.next.inDays);
  const author = horoscopeAuthor();
  const tips = [
    { t: "Благоприятно", v: ld.good },
    { t: "Лучше избегать", v: ld.avoid },
    { t: "Стрижка", v: ld.hair },
    { t: "Сад и огород", v: ld.garden },
  ];
  const treeDates = getTreeDatesDec2026();
  const bestTreeLabels = treeDates.filter((d) => d.verdict === "best").map((d) => d.label);
  const verdictLabel = { best: "Лучший день", good: "Подходит", avoid: "Лучше перенести" } as const;
  const svyatkiDates = getSvyatkiDates2027();
  return (
    <div>
      {/* Ночная шапка: крупная Луна текущей фазы и лента фаз на 30 дней. Тень Луны — «ночная» в обеих темах. */}
      <section className="night" style={{ "--moon-shadow": "#34323a" } as React.CSSProperties}>
        <Starfield />
        <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-14 md:pb-16">
          <div className="[&_.text-ink]:text-[var(--night-ink)] [&_a:hover]:text-[var(--night-ink)]">
            <Breadcrumbs items={[{ href: "/lunnyy-kalendar", label: "Лунный календарь" }]} />
          </div>
          <div className="grid gap-8 md:grid-cols-[1.15fr_0.85fr] items-center mt-4 md:mt-2">
            <div className="order-2 md:order-1">
              <p className="mono mb-4">сегодня · {formatDateRu(key, { weekday: "long" })} · {today.lunarDay}-й лунный день</p>
              <h1 className="text-3xl md:text-5xl leading-[1.1]">Лунный календарь на {formatDateRu(key)}</h1>
              <p className="display text-xl md:text-2xl mt-4 text-[var(--accent-soft)]">{ph.name}</p>
              <p className="text-muted mt-3 max-w-xl md:text-lg">{ph.text}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="chip">символ дня: {ld.symbol}</span>
                <Link href={`/goroskop/${today.sign.slug}`} className="chip hover:border-[var(--gold)] hover:text-[var(--night-ink)]">Луна в знаке {today.sign.name}</Link>
              </div>
              <nav aria-label="Лунный календарь по месяцам" className="mt-3 flex flex-wrap gap-2">
                {lunarMonthWindow(key).slice(1).map((mk) => {
                  const L = monthLabel(mk);
                  return <Link key={mk} href={`/lunnyy-kalendar/${mk}`} className="chip hover:border-[var(--gold)] hover:text-[var(--night-ink)]">{L.nom} {L.year}</Link>;
                })}
              </nav>
              {upcoming.length > 0 && (
                <ul className="mt-6 grid grid-cols-2 gap-px max-w-md border border-[var(--night-line)] rounded-[4px] overflow-hidden bg-[var(--night-line)]">
                  {upcoming.map((u) => {
                    const inner = (
                      <>
                        <span className="mono block">{u.label}</span>
                        <span className="display text-lg mt-1 block">{formatDateRu(u.next.key, { day: "numeric", month: "long" })}</span>
                        <span className="text-xs text-muted block">через {u.next.inDays} {plural(u.next.inDays, "день", "дня", "дней")}</span>
                      </>
                    );
                    return (
                      <li key={u.label} className="bg-[var(--night)]">
                        {isMoonDayIndexed(u.next.key, key) ? (
                          <Link href={`/lunnyy-kalendar/${u.next.key}`} className="block p-3 hover:bg-[var(--night-2)]">{inner}</Link>
                        ) : (
                          <div className="block p-3">{inner}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div className="order-1 md:order-2 justify-self-center grid justify-items-center">
              <div className="relative grid place-items-center">
                <div aria-hidden="true" className="absolute inset-[-22%] rounded-full bg-[radial-gradient(closest-side,rgba(207,195,227,0.2),rgba(207,195,227,0.05)_62%,transparent)]" />
                <div aria-hidden="true" className="absolute inset-[-8%] rounded-full border border-[var(--gold)] opacity-35" />
                <MoonPhase age={today.age} size={260} className="relative w-36 h-36 sm:w-52 sm:h-52 md:w-64 md:h-64" title={`${ph.name}, освещённость ${illum}%`} />
              </div>
              <p className="mono mt-6 text-center">освещённость {illum}% · на 12:00 МСК</p>
            </div>
          </div>
          <div className="mt-10">
            <h2 className="mono mb-3">Луна на 30 дней</h2>
            <MoonStrip today={key} />
          </div>
        </div>
      </section>
      <div className="night-edge" />

      <div className="mx-auto max-w-6xl px-4 py-8">
      <section aria-labelledby="today-tips">
        <h2 id="today-tips" className="text-2xl mb-3">{today.lunarDay}-й лунный день: что делать</h2>
        <div className="card overflow-hidden grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {tips.map((x) => (
            <div key={x.t} className="bg-surface p-4">
              <p className="mono mb-1">{x.t}</p>
              <p>{x.v}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted mt-3">Подробнее о дне — на странице <Link href={`/lunnyy-kalendar/${key}`} className="text-accent-text underline">{formatDateRu(key, { day: "numeric", month: "long" })}</Link>.</p>
      </section>
      <section aria-labelledby="today-divination" className="card p-5 mt-8">
        <h2 id="today-divination" className="text-xl font-semibold">Гадание и практики в {today.lunarDay}-й лунный день</h2>
        <p className="text-muted mt-2">
          {DIVINATION_BY_PHASE[today.phase]} Символ дня — «{ld.symbol}»: благоприятно {ld.good}, лучше избегать {ld.avoid}.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/karta-dnya" className="btn">Карта дня на сегодня</Link>
          <Link href="/taro/da-net" className="btn btn-ghost">Таро «Да / Нет»</Link>
          <Link href="/runy/runa-dnya" className="btn btn-ghost">Руна дня</Link>
        </div>
      </section>
      <TelegramDaily campaign="lunnyy-kalendar" text="Лунный день, фаза и карта дня — каждое утро в 8:00 по Москве. Коротко и без рекламы." />

      <section className="mt-10">
        <h2 className="text-2xl mb-3">Календарь на {monthName}</h2>
        <div className="hidden sm:grid grid-cols-7 gap-2 mb-2" aria-hidden="true">
          {WEEKDAYS.map((w) => <p key={w} className="mono text-center">{w}</p>)}
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {Array.from({ length: lead }, (_, i) => <div key={`lead-${i}`} className="hidden sm:block" aria-hidden="true" />)}
          {days.map((d) => {
            const isToday = d.key === key;
            const cls = `card p-2 text-center ${isToday ? "ring-2 ring-accent !bg-accent/10" : ""}`;
            const cell = (
              <>
                <p className={`text-xs ${isToday ? "font-semibold text-accent-text" : "text-muted"}`}>{Number(d.key.slice(8))}{isToday && <span className="sr-only">, сегодня</span>}</p>
                <MoonPhase age={d.age} size={34} className="mx-auto my-1" />
                <p className="text-xs">{d.lunarDay} л.д.</p>
              </>
            );
            return isMoonDayIndexed(d.key, key) ? (
              <Link key={d.key} href={`/lunnyy-kalendar/${d.key}`} aria-current={isToday ? "date" : undefined} className={`${cls} card-hover`}>
                {cell}
              </Link>
            ) : (
              <div key={d.key} aria-current={isToday ? "date" : undefined} className={cls}>
                {cell}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="by-month">
        <h2 id="by-month" className="text-2xl mb-3">По месяцам</h2>
        <p className="text-muted mb-3 max-w-2xl">Таблица всех дней месяца с лунным днём, фазой и знаком Луны, даты новолуния, полнолуния и затмений.</p>
        <div className="flex flex-wrap gap-2">
          {lunarMonthWindow(key).map((mk) => {
            const L = monthLabel(mk);
            const current = mk === key.slice(0, 7);
            return (
              <Link key={mk} href={`/lunnyy-kalendar/${mk}`} aria-current={current ? "page" : undefined} className={`chip hover:text-ink ${current ? "ring-1 ring-accent" : ""}`}>
                {L.nom[0].toUpperCase()}{L.nom.slice(1)} {L.year}
              </Link>
            );
          })}
        </div>
      </section>

      <section id="elka-2027" className="mt-10" aria-labelledby="elka-2027-heading">
        <h2 id="elka-2027-heading" className="text-2xl mb-3">Когда ставить и наряжать ёлку в декабре 2026 по лунному календарю</h2>
        <div className="card p-5 mb-4">
          <p className="text-sm md:text-base">
            Самые удачные дни для установки и украшения ёлки в декабре 2026 — период растущей Луны после зимнего солнцестояния:{" "}
            <strong>{bestTreeLabels.join(", ")}</strong>. В напряжённые лунные дни и накануне смены фаз лучше ограничиться спокойным разбором игрушек и подготовкой дома.
          </p>
        </div>
        <div className="overflow-x-auto card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 text-muted">
                <th className="py-2.5 px-3 font-medium">Дата</th>
                <th className="py-2.5 px-3 font-medium">Лунный день</th>
                <th className="py-2.5 px-3 font-medium">Фаза и знак</th>
                <th className="py-2.5 px-3 font-medium">Рекомендация</th>
                <th className="py-2.5 px-3 font-medium">Комментарий</th>
              </tr>
            </thead>
            <tbody>
              {treeDates.map((row) => (
                <tr key={row.date} className="border-b border-border/40 last:border-0">
                  <td className="py-2 px-3 whitespace-nowrap font-medium">{row.label}</td>
                  <td className="py-2 px-3 whitespace-nowrap">{row.lunarDay}-й</td>
                  <td className="py-2 px-3 whitespace-nowrap">{row.phaseName} · {row.signName}</td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span className={row.verdict === "best" ? "text-accent-text font-medium" : row.verdict === "avoid" ? "text-muted" : ""}>
                      {verdictLabel[row.verdict]}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-muted">{row.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card p-5 mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-medium">Персональный ориентир на 2027 год</p>
            <p className="text-sm text-muted mt-1">Сохраните лунный календарь в Telegram или получите короткий персональный фокус на год.</p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a href="https://t.me/karta_dnya_ru_bot?start=shpargalka" target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm">
              Получить лунный календарь и карту дня в боте
            </a>
            <Link href="/razbor?tier=express&from=elka-2027#express-oplata" className="btn-primary text-sm">
              Экспресс-фокус на 2027 год за 149 ₽
            </Link>
          </div>
        </div>
      </section>

      <section id="svyatki-2027" className="mt-10 scroll-mt-24" aria-labelledby="svyatki-2027-heading">
        <h2 id="svyatki-2027-heading" className="text-2xl mb-3">Гадание на Святки 2027 по лунному календарю (6–19 января)</h2>
        <div className="card p-5 mb-4">
          <p className="text-sm md:text-base">
            Святки в 2027 году идут с 6 по 19 января: они начинаются на рубеже <strong>новолуния 7 января</strong> и
            проходят на растущей Луне — это спокойное время для ясных намерений и мягких раскладов без суеты.
            Выберите вечер в таблице ниже и перейдите к подходящему инструменту:{" "}
            <Link href="/taro/rasklady#svyatki-2027" className="text-accent-text underline">святочные расклады</Link>,{" "}
            <Link href="/taro/rasklady/podkova" className="text-accent-text underline">«Подкова» на 7 карт</Link>,{" "}
            <Link href="/taro/da-net" className="text-accent-text underline">Таро «Да / Нет»</Link>,{" "}
            <Link href="/karta-dnya" className="text-accent-text underline">карта дня</Link> или{" "}
            <Link href="/numerologiya/po-date-rozhdeniya" className="text-accent-text underline">расчёт по дате рождения</Link>.
          </p>
        </div>
        <div className="overflow-x-auto card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 text-muted">
                <th className="py-2.5 px-3 font-medium">Дата</th>
                <th className="py-2.5 px-3 font-medium">Лунный день</th>
                <th className="py-2.5 px-3 font-medium">Фаза и знак</th>
                <th className="py-2.5 px-3 font-medium">Фокус вечера</th>
                <th className="py-2.5 px-3 font-medium">Подходящая практика</th>
              </tr>
            </thead>
            <tbody>
              {svyatkiDates.map((row) => (
                <tr key={row.date} className="border-b border-border/40 last:border-0">
                  <td className="py-2 px-3 whitespace-nowrap font-medium">
                    {row.label}
                    {row.highlight ? (
                      <span className="block text-xs text-accent-text font-normal">{row.highlight}</span>
                    ) : null}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">{row.lunarDay}-й</td>
                  <td className="py-2 px-3 whitespace-nowrap">{row.phaseName} · {row.signName}</td>
                  <td className="py-2 px-3 text-muted">{row.focus}</td>
                  <td className="py-2 px-3 text-muted">{row.practice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card p-5 mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-medium">Спокойный ориентир на Святки и весь 2027 год</p>
            <p className="text-sm text-muted mt-1">
              Получайте карту дня и фазу Луны каждое утро в боте или откройте короткий личный разбор по дате рождения.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a href="https://t.me/karta_dnya_ru_bot?start=svyatki" target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm">
              Получать карту дня и лунный день в боте
            </a>
            <Link href="/razbor?tier=express&from=svyatki-2027#express-oplata" className="btn-primary text-sm">
              Экспресс-фокус на 2027 год за 149 ₽
            </Link>
          </div>
        </div>
      </section>

      <section className="prose mt-10">
        <h2>Как пользоваться лунным календарём</h2>
        <p>Растущая Луна, от новолуния до полнолуния, подходит для начинаний, роста и накопления: стартовать проекты, <Link href="/lunnyy-kalendar/strizhki">стричься по лунному календарю на 2027 год</Link> для быстрого роста волос, сажать то, что растёт над землёй. Убывающая Луна помогает завершать, очищать и отпускать: уборка, отдых, корнеплоды, разбор долгов. Полнолуние и новолуние лучше оставить для отдыха и планирования. Подробнее в статье <Link href="/astrologiya/lunnyy-kalendar-kak-polzovatsya">как пользоваться фазами Луны</Link>.</p>
      </section>
      <ArticleLinks path="/lunnyy-kalendar" />
      <Faq items={FAQ} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `Лунный календарь на ${formatDateRu(key)}: ${today.lunarDay}-й лунный день`,
          datePublished: key,
          dateModified: key,
          inLanguage: "ru",
          mainEntityOfPage: `${SITE.url}/lunnyy-kalendar`,
          author: author ? authorJsonLd(author) : orgJsonLd(),
          publisher: orgJsonLd(),
        }}
      />
      </div>
    </div>
  );
}
