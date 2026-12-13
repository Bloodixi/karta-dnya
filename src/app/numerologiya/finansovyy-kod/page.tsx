import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import ArticleLinks from "@/components/ArticleLinks";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import NumerologyNav from "@/components/NumerologyNav";
import { DateField, FormError, ShareLink, dateErrorText } from "@/components/NumerologyFields";
import RazborCta from "@/components/RazborCta";
import ScrollToResult from "@/components/ScrollToResult";
import { authorJsonLd, horoscopeAuthor } from "@/lib/authors";
import { getFinCodeDigits } from "@/lib/content";
import { financialCode, formatDate, parseDate } from "@/lib/numerology";
import { EXPRESS } from "@/lib/razborExpress";
import { orgJsonLd, pageTitle, SITE } from "@/lib/site";

const PATH = "/numerologiya/finansovyy-kod";

export const metadata: Metadata = {
  title: pageTitle("Финансовый код по дате рождения: расчёт онлайн и расшифровка"),
  description:
    "Калькулятор финансового кода по дате рождения онлайн: 4-значный денежный код, пошаговый расчёт, расшифровка цифр 1–9 и главная точка роста дохода.",
  alternates: { canonical: PATH },
};

const FAQ = [
  {
    q: "Как рассчитывается 4-значный финансовый код по дате рождения?",
    a: "Первая цифра — сумма цифр дня рождения, вторая — сумма цифр месяца, третья — сумма цифр года рождения (все сводятся до 1–9). Четвёртая — сумма первых трёх цифр, также сведённая до одной цифры. Для 14.08.1992 получается 5, 8, 3 и 7 — код 5837.",
  },
  {
    q: "Нужно ли сохранять мастер-числа 11 и 22 в финансовом коде?",
    a: "Нет. Чтобы код оставался четырёхзначным, все слагаемые и итоговую сумму последовательно сводят к одной цифре от 1 до 9: например, 11 → 2, 22 → 4. Мастер-числа можно учитывать отдельно при чтении числа судьбы.",
  },
  {
    q: "Меняется ли денежный код со временем?",
    a: "Нет, базовый финансовый код считается по дате рождения и не меняется в течение жизни. Меняется лишь ритм календарного периода — его удобно сверять в расчёте личного года на 2027-й.",
  },
  {
    q: "Что означает повторяющаяся цифра в финансовом коде?",
    a: "Если одна и та же цифра встречается два или три раза, её деловой стиль и точка внимания усиливаются. Например, две четвёрки подчёркивают ставку на систему и порядок, а две восьмёрки — на управление ресурсами.",
  },
  {
    q: "Какая цифра в финансовом коде самая важная?",
    a: "Смотреть стоит на всю четвёрку целиком, но особое внимание обычно уделяют четвёртой итоговой цифре: она объединяет первые три показателя и подсказывает сценарий, через который проще выходить на новый уровень дохода.",
  },
];

const POSITION_LABELS = [
  { title: "1-я цифра · День", hint: "личный стиль действий и старта" },
  { title: "2-я цифра · Месяц", hint: "привычки в переговорах и ритм" },
  { title: "3-я цифра · Год", hint: "масштаб и долгосрочная среда" },
  { title: "4-я цифра · Итог", hint: "ключевой вектор роста дохода" },
] as const;

export default async function FinancialCodePage({ searchParams }: PageProps<typeof PATH>) {
  const sp = await searchParams;
  const date = parseDate(sp.d);
  const invalid = sp.d !== undefined && !date;
  const digitsInfo = getFinCodeDigits();
  const byNum = new Map(digitsInfo.map((d) => [d.number, d]));

  let result: React.ReactNode = null;
  if (date) {
    const fc = financialCode(date.d, date.m, date.y);
    const finalInfo = byNum.get(fc.digits[3]);
    const uniqueCards = fc.uniqueDigits.map((n) => byNum.get(n)).filter((x): x is NonNullable<typeof x> => Boolean(x));

    result = (
      <section className="mt-8 scroll-mt-24" id="rezultat">
        <div className="ornament mb-4">
          <h2 className="text-2xl">Финансовый код для {formatDate(date)}</h2>
          <span className="mono">4 цифры кода</span>
        </div>

        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <div className="card p-6 text-center content-center">
            <p className="mono">Ваш финансовый код</p>
            <p className="display text-6xl mt-2 tracking-widest text-accent-text tabular-nums">{fc.code}</p>
            <ul className="mt-4 grid gap-1 text-xs text-muted text-left">
              {fc.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fc.digits.map((num, idx) => {
              const info = byNum.get(num);
              const pos = POSITION_LABELS[idx];
              return (
                <div key={`${idx}-${num}`} className={`card p-5 ${idx === 3 ? "border-accent/40" : ""}`}>
                  <p className="mono">{pos.title}</p>
                  <p className="display text-4xl mt-1">
                    {num} {info && <span className="text-base text-muted">· {info.archetype}</span>}
                  </p>
                  <p className="text-xs text-muted mt-1">{pos.hint}</p>
                  {info && <p className="text-sm mt-2">{info.income}.</p>}
                </div>
              );
            })}
          </div>
        </div>

        {finalInfo && (
          <div className="card p-6 mt-4">
            <p className="mono text-accent-text">Главная точка роста · 4-я цифра ({fc.digits[3]})</p>
            <p className="display text-2xl mt-1">{finalInfo.archetype}</p>
            <p className="text-sm mt-2">{finalInfo.resultRole}</p>
            <p className="text-sm text-muted mt-2">
              <strong>На что обратить внимание:</strong> {finalInfo.watch}
            </p>
            <p className="text-sm mt-2">
              <strong>Практический шаг:</strong> {finalInfo.advice}
            </p>
          </div>
        )}

        <div className="card p-5 mt-4">
          <p className="mono">Повторы и баланс в коде {fc.code}</p>
          {fc.repeated.length > 0 ? (
            <p className="text-sm mt-2">
              В вашем коде усиливаются повторяющиеся цифры:{" "}
              <strong>
                {fc.repeated
                  .map((n) => `${n} (${byNum.get(n)?.archetype.toLowerCase() ?? "цифра"})`)
                  .join(", ")}
              </strong>
              . Их качества звучат заметнее всего — опирайтесь на них при выборе задач и не пропускайте зону риска из описания ниже.
            </p>
          ) : (
            <p className="text-sm mt-2">
              Все четыре цифры в коде разные — это сбалансированный профиль: доход подпитывается сочетанием нескольких разных навыков, а итоговая цифра {fc.digits[3]} задаёт общий ориентир.
            </p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2 mt-4">
          {uniqueCards.map((d) => (
            <div key={d.number} className="card p-5">
              <p className="display text-3xl">
                {d.number} <span className="text-lg text-muted">· {d.archetype}</span>
              </p>
              <p className="text-sm mt-2">
                <strong>Сильная опора:</strong> {d.strength}
              </p>
              <p className="text-sm text-muted mt-1">
                <strong>Где теряется ресурс:</strong> {d.watch}
              </p>
              <p className="text-sm mt-2">
                <strong>Совет:</strong> {d.advice}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-4 flex flex-wrap gap-2">
          <Link href={`/numerologiya/lichnyy-god?d=${date.iso}&y=2027`} className="btn btn-ghost">
            Личный год 2027
          </Link>
          <Link href={`/numerologiya/po-date-rozhdeniya?d=${date.iso}`} className="btn btn-ghost">
            Полный расчёт по дате
          </Link>
          <Link href={`/kvadrat-pifagora?d=${date.iso}`} className="btn btn-ghost">
            Квадрат Пифагора
          </Link>
          <Link href={`/matrica-sudby?d=${date.iso}`} className="btn btn-ghost">
            Матрица судьбы
          </Link>
        </p>
        <ShareLink path={`https://karta-dnya.ru${PATH}?d=${date.iso}`} />
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/numerologiya", label: "Нумерология" }, { href: PATH, label: "Финансовый код" }]} />
      <h1 className="text-3xl md:text-4xl">Финансовый код по дате рождения</h1>
      <p className="text-muted mt-3 max-w-2xl text-lg">
        Узнайте свою четырёхзначную комбинацию по дате рождения: через какие деловые привычки вам проще выстраивать стабильный доход и на что стоит обращать внимание в расходах и переговорах.
      </p>

      <section className="card p-5 mt-5 max-w-3xl">
        <p className="text-sm leading-relaxed">
          <strong>Коротко о расчёте:</strong> финансовый код складывается из четырёх цифр <strong>1–9</strong> — отдельно свёрнутых дня, месяца, года рождения и их общей суммы. Например, для даты <strong>14.08.1992</strong>: 1 + 4 = <strong>5</strong>, 0 + 8 = <strong>8</strong>, 1 + 9 + 9 + 2 = 21 → <strong>3</strong>, 5 + 8 + 3 = 16 → <strong>7</strong> — получается код <strong>5837</strong>. Код не обещает мгновенного богатства, а служит спокойной шпаргалкой ваших сильных деловых качеств.
        </p>
      </section>

      <div className="card p-6 mt-6 max-w-3xl">
        <Form action={PATH} className="flex flex-wrap gap-3 items-end">
          <DateField name="d" label="Дата рождения" defaultValue={date?.iso ?? (typeof sp.d === "string" ? sp.d : "")} invalid={invalid} />
          <button type="submit" className="btn min-h-11">
            Рассчитать код
          </button>
        </Form>
        <FormError text={invalid ? dateErrorText(sp.d, "Введите настоящую дату рождения.") : undefined} />
      </div>

      {result}
      <ScrollToResult key={date?.iso} id="rezultat" when={!!date} />

      <RazborCta from="finansovyy-kod" date={date?.iso} tier="express" keepFrom price={EXPRESS.price} className="mt-8" />

      <section className="mt-12">
        <div className="ornament mb-4">
          <h2 className="text-2xl">Значение цифр финансового кода 1–9</h2>
          <span className="mono">справочник</span>
        </div>
        <div className="overflow-x-auto not-prose">
          <table className="w-full text-sm border-collapse card">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-3">Цифра</th>
                <th className="p-3">Архетип</th>
                <th className="p-3">Главный источник дохода</th>
                <th className="p-3">На что обратить внимание</th>
              </tr>
            </thead>
            <tbody>
              {digitsInfo.map((d) => (
                <tr key={d.number} className="border-b border-border/60 align-top">
                  <td className="p-3 font-semibold whitespace-nowrap">{d.number}</td>
                  <td className="p-3 font-medium">{d.archetype}</td>
                  <td className="p-3">{d.income}</td>
                  <td className="p-3 text-muted">{d.watch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="prose mt-12">
        <h2>Как рассчитать финансовый код вручную</h2>
        <p>
          Для ручного расчёта запишите дату в формате ДД.ММ.ГГГГ и сведите каждый компонент к одной цифре от 1 до 9. Возьмём для примера <strong>14.08.1992</strong>:
        </p>
        <ol>
          <li>
            <strong>День рождения:</strong> 1 + 4 = <strong>5</strong>. Если день от 1 до 9, цифра остаётся как есть.
          </li>
          <li>
            <strong>Месяц рождения:</strong> 0 + 8 = <strong>8</strong> (октябрь даёт 1, ноябрь 2, декабрь 3).
          </li>
          <li>
            <strong>Год рождения:</strong> 1 + 9 + 9 + 2 = 21 → 2 + 1 = <strong>3</strong>.
          </li>
          <li>
            <strong>Итоговая сумма первых трёх цифр:</strong> 5 + 8 + 3 = 16 → 1 + 6 = <strong>7</strong>.
          </li>
        </ol>
        <p>
          Мастер-числа 11 и 22 в этом расчёте принято сводить к 2 и 4, чтобы комбинация оставалась строго четырёхзначной. Подробный разбор значений и бытовых способов использовать код как визуальный якорь смотрите в статье{" "}
          <Link href="/numerologiya/kod-denezhnogo-izobiliya-po-date">«Код денежного изобилия по дате рождения»</Link>.
        </p>
        <h2>Как применять код на практике без суеверий</h2>
        <p>
          Нумерологический код работает как напоминание о вашей рабочей стратегии, а не вместо финансового учёта. Если в коде сильна 4 или 8 — делайте ставку на порядок и управление; если 2 или 6 — проверяйте, не занижаете ли вы цену из вежливости; если 3 или 5 — регулярно ведите учёт мелких трат и формируйте запас на спокойные месяцы.
        </p>
        <p>
          Чтобы увидеть полную картину, полезно сопоставить код с{" "}
          <Link href="/chislo-sudby">числом судьбы</Link>, проверить запас энергии и выносливости в{" "}
          <Link href="/kvadrat-pifagora">квадрате Пифагора</Link>, а темп наступающего года — в калькуляторе{" "}
          <Link href="/numerologiya/lichnyy-god">личного года 2027</Link>. Из символических практик многим помогают подбор{" "}
          <Link href="/kamni/po-date-rozhdeniya">камня по дате рождения</Link>,{" "}
          <Link href="/praktiki/affirmacii/na-dengi">спокойные аффирмации на деньги</Link> или готовый{" "}
          <Link href="/razbor?tier=express#express-oplata">экспресс-разбор 2027 по дате рождения</Link>.
        </p>
      </section>

      <ArticleLinks path={PATH} />
      <Faq items={FAQ} />
      <NumerologyNav current={PATH} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Калькулятор финансового кода по дате рождения",
          url: `${SITE.url}${PATH}`,
          dateModified: "2026-12-13",
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Any",
          inLanguage: "ru",
          offers: { "@type": "Offer", price: "0", priceCurrency: "RUB" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Финансовый код по дате рождения: расчёт онлайн и расшифровка",
          description: metadata.description,
          inLanguage: "ru",
          dateModified: "2026-12-13",
          mainEntityOfPage: `${SITE.url}${PATH}`,
          author: (() => {
            const a = horoscopeAuthor();
            return a ? authorJsonLd(a) : orgJsonLd();
          })(),
          publisher: orgJsonLd(),
        }}
      />
    </div>
  );
}
