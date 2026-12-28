import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import ArticleLinks from "@/components/ArticleLinks";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import NumerologyNav from "@/components/NumerologyNav";
import RazborCta from "@/components/RazborCta";
import { DateField, FormError, ShareLink, TextField } from "@/components/NumerologyFields";
import { authorJsonLd, horoscopeAuthor } from "@/lib/authors";
import { getBirthdayNumbers, getLuckyNumbers, getNameNumbers, getNumerology, getPersonalYears } from "@/lib/content";
import { birthdayNumber, cleanName, currentYearMsk, destinyNumber, formatDate, isMaster, luckyNumbers, nameNumbers, parseDate, personalYear } from "@/lib/numerology";
import { orgJsonLd, SITE } from "@/lib/site";

const PATH = "/numerologiya/po-date-rozhdeniya";

export const metadata: Metadata = {
  title: "Нумерология по дате рождения: расчёт онлайн и таблица",
  description: "Нумерология по дате рождения и имени: онлайн-расчёт бесплатно + таблица значений чисел судьбы, дня рождения, имени, души, личности и личного года.",
  alternates: { canonical: PATH },
};

const FAQ = [
  { q: "Чем число судьбы отличается от числа дня рождения?", a: "Число судьбы считается по всей дате и описывает общий вектор жизни. Число дня рождения берётся только из дня месяца и добавляет к портрету одну заметную черту характера." },
  { q: "Какое имя вводить: полное или короткое?", a: "Чаще всего берут имя, данное при рождении, в той форме, которой вы пользуетесь в документах. Можно отдельно посчитать и домашнюю форму имени и сравнить результаты." },
  { q: "Почему результат отличается от другого сайта?", a: "Существуют разные таблицы букв и разные способы сворачивать дату. Мы используем таблицу по порядку русского алфавита и складываем все цифры даты подряд, сохраняя мастер-числа 11, 22 и 33." },
  { q: "Как считать личный год, если день рождения в конце декабря (после 21.12)?", a: "Календарный расчёт личного года привязан к году на календаре и меняется с 1 января. Но если день рождения приходится на последнюю декаду декабря после 21 числа, переход к новой теме года часто ощущается уже в конце декабря." },
  { q: "Почему при расчёте личного года 2027 используется 2+0+2+7 = 11 → 2?", a: "Сумма цифр 2027 года равна 11 — в нумерологии это мастер-число, а в простом сложении оно сворачивается до 2 (1 + 1 = 2). Поэтому 2027 год соединяет внутреннюю честность и собранность числа 11 с темами диалога, партнёрства и умения договариваться числа 2." },
  { q: "Можно ли поделиться результатом?", a: "Да. Дата и имя записываются в адрес страницы, поэтому ссылку можно отправить другу или сохранить, а расчёт откроется заново." },
];

export default async function NumerologyByDatePage({ searchParams }: PageProps<typeof PATH>) {
  const sp = await searchParams;
  const date = parseDate(sp.d);
  const name = cleanName(sp.n);
  const invalid = sp.d !== undefined && !date;
  const numbers = getNumerology();
  const info = (n: number) => numbers.find((x) => x.number === n);

  let result: React.ReactNode = null;
  if (date) {
    const destiny = destinyNumber(date.d, date.m, date.y);
    const bday = birthdayNumber(date.d);
    const bdayText = getBirthdayNumbers().find((b) => b.number === bday.number);
    const year = currentYearMsk();
    const py = personalYear(date.d, date.m, year);
    const pyText = getPersonalYears().find((y) => y.number === py.number);
    const lucky = luckyNumbers(date.d, date.m, date.y);
    const luckyText = getLuckyNumbers().find((l) => l.number === lucky.main);
    const nm = name ? nameNumbers(name) : null;
    const nameTexts = getNameNumbers();
    const dInfo = info(destiny.number);
    const query = `?d=${date.iso}${name ? `&n=${name}` : ""}`;
    result = (
      <section className="mt-8" id="rezultat">
        <div className="ornament mb-4">
          <h2 className="text-2xl">Ваш расчёт на {formatDate(date)}{nm ? `, ${nm.clean}` : ""}</h2>
          <span className="mono">{nm ? "дата и имя" : "по дате"}</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <p className="mono">Число судьбы</p>
            <p className="display text-5xl mt-1">{destiny.number} {dInfo && <span className="text-xl text-muted">· {dInfo.title}</span>}</p>
            <p className="text-xs text-muted mt-1">{destiny.steps.join(" → ")}</p>
            {dInfo && <p className="text-sm mt-3">{dInfo.description}</p>}
            {isMaster(destiny.number) && <p className="text-sm mt-2 text-accent">У вас мастер-число. <Link href="/numerologiya/master-chisla" className="underline">Что это значит</Link></p>}
            <p className="text-sm mt-3"><Link href={`/chislo-sudby/${destiny.number}?d=${date.iso}`} className="text-accent underline">Подробнее о числе {destiny.number}</Link></p>
          </div>
          <div className="card p-5">
            <p className="mono">Число дня рождения</p>
            <p className="display text-5xl mt-1">{bday.number} {bdayText && <span className="text-xl text-muted">· {bdayText.title}</span>}</p>
            <p className="text-xs text-muted mt-1">{bday.raw > 9 ? `${String(bday.raw).split("").join(" + ")} = ${bday.number}` : `день ${bday.raw}`}</p>
            {bdayText && <p className="text-sm mt-3">{bdayText.text}</p>}
          </div>
          {nm && (
            <>
              <div className="card p-5">
                <p className="mono">Число имени (выражения)</p>
                <p className="display text-5xl mt-1">{nm.expression.number} <span className="text-xl text-muted">· {nameTexts.find((t) => t.number === nm.expression.number)?.title}</span></p>
                <p className="text-xs text-muted mt-1 break-words">{nm.expression.steps.join(" → ")}</p>
                <p className="text-sm mt-3">{nameTexts.find((t) => t.number === nm.expression.number)?.text}</p>
                <p className="mt-3 flex flex-wrap gap-1">{nm.letters.map((l, i) => <span key={i} className={`chip ${l.vowel ? "text-accent" : ""}`}>{l.ch} {l.value}</span>)}</p>
              </div>
              <div className="grid gap-4">
                <div className="card p-5">
                  <p className="mono">Число души (гласные)</p>
                  <p className="display text-4xl mt-1">{nm.soul.number || "—"}</p>
                  <p className="text-sm mt-2">{nm.soul.number ? nameTexts.find((t) => t.number === nm.soul.number)?.soul : "В имени нет гласных букв."}</p>
                </div>
                <div className="card p-5">
                  <p className="mono">Число личности (согласные)</p>
                  <p className="display text-4xl mt-1">{nm.personality.number || "—"}</p>
                  <p className="text-sm mt-2">{nm.personality.number ? nameTexts.find((t) => t.number === nm.personality.number)?.personality : "В имени нет согласных букв."}</p>
                </div>
              </div>
            </>
          )}
          <div className="card p-5">
            <p className="mono">Личный год {year}</p>
            <p className="display text-5xl mt-1">{py.number} {pyText && <span className="text-xl text-muted">· {pyText.title}</span>}</p>
            <p className="text-xs text-muted mt-1">{py.steps.join(" → ")}</p>
            {pyText && <p className="text-sm mt-3">{pyText.theme}. {pyText.advice}</p>}
            <p className="text-sm mt-3"><Link href={`/numerologiya/lichnyy-god?d=${date.iso}`} className="text-accent underline">Подробный разбор года и месяцев</Link></p>
          </div>
          <div className="card p-5">
            <p className="mono">Счастливые числа</p>
            <p className="display text-5xl mt-1">{lucky.main} {luckyText && <span className="text-xl text-muted">· {luckyText.title}</span>}</p>
            <p className="mt-3 flex flex-wrap gap-1">{lucky.series.map((s) => <span key={s} className="chip">{s}</span>)}</p>
            <p className="text-sm mt-3">Удачные дни месяца: {lucky.days.join(", ")}. {luckyText?.hint}</p>
            <p className="text-sm mt-3"><Link href={`/numerologiya/schastlivoe-chislo?d=${date.iso}`} className="text-accent underline">Подробнее о счастливом числе</Link></p>
          </div>
        </div>
        <p className="mt-4 flex flex-wrap gap-2">
          <Link href={`/numerologiya/sovmestimost?a=${date.iso}`} className="btn btn-ghost">Проверить совместимость с партнёром</Link>
          <Link href={`/kvadrat-pifagora?d=${date.iso}`} className="btn btn-ghost">Квадрат Пифагора</Link>
          <Link href={`/matrica-sudby?d=${date.iso}`} className="btn btn-ghost">Матрица судьбы</Link>
        </p>
        <ShareLink path={`https://karta-dnya.ru${PATH}${query}`} />
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/numerologiya", label: "Нумерология" }, { href: PATH, label: "По дате рождения" }]} />
      <h1 className="text-3xl md:text-4xl">Нумерология по дате рождения и имени</h1>
      <p className="text-muted mt-3 max-w-2xl text-lg">Нумерология по дате рождения рассчитывает ключевые числа личности из суммы цифр дня, месяца и года: число судьбы (жизненного пути), число дня рождения, личный год и счастливые числа. Добавьте имя, чтобы получить числа выражения, души и личности с подробными трактовками онлайн.</p>

      <div className="card p-6 mt-6 max-w-3xl">
        <Form action={PATH} className="flex flex-wrap gap-3 items-end">
          <DateField name="d" label="Дата рождения" defaultValue={date?.iso ?? (typeof sp.d === "string" ? sp.d : "")} />
          <TextField name="n" label="Имя (необязательно)" defaultValue={name} placeholder="Например, Анна" />
          <button type="submit" className="btn">Рассчитать</button>
        </Form>
        <FormError text={invalid ? "Введите настоящую дату рождения в формате ГГГГ-ММ-ДД." : undefined} />
      </div>

      {result}

      <RazborCta from="po-date-rozhdeniya" date={date?.iso} name={name} tier="express" />

      <section className="prose mt-12">
        <h2>Что показывает нумерология по дате рождения</h2>
        <p>Дата рождения — единственное, что в нумерологии не меняется никогда. Из неё получают несколько чисел, и каждое описывает свой слой: общий вектор жизни, заметную черту характера, ритм текущего года. Имя добавляет ещё три числа, связанные с тем, как человек проявляется и каким его видят. Ниже коротко о каждом.</p>
        <h3>Число судьбы (жизненного пути)</h3>
        <p>Сумма всех цифр даты, свёрнутая до одной цифры. Если промежуточная сумма равна 11, 22 или 33, число называют мастер-числом и не сворачивают дальше. Это главное число портрета: оно описывает характер, подход к любви и работе. Как посчитать его вручную на бумаге, с примерами, — в статье <Link href="/numerologiya/chislo-sudby-po-date-rozhdeniya">как рассчитать число судьбы</Link>. Отдельная страница есть для каждого числа: <Link href="/chislo-sudby">калькулятор и значения</Link>.</p>
        <h3>Число дня рождения</h3>
        <p>День месяца, свёрнутый до одной цифры (11 и 22 сохраняются). Добавляет к портрету один яркий штрих: самостоятельность у рождённых 1, 10, 19 и 28 числа, чуткость у рождённых 2, 20 и 29 и так далее.</p>
        <h3>Числа имени, души и личности</h3>
        <p>Каждой букве соответствует цифра по таблице русского алфавита. Сумма всех букв даёт число имени (выражения), сумма гласных — число души, сумма согласных — число личности. Подробная таблица и значения на странице <Link href="/numerologiya/chislo-imeni">числа имени</Link>.</p>
        <h3>Личный год</h3>
        <p>День и месяц рождения складываются с текущим годом. Получается число от 1 до 9, которое описывает этап девятилетнего цикла: начало, рост, перемены, итоги. Подробнее в <Link href="/numerologiya/lichnyy-god">калькуляторе личного года</Link> и в <Link href="/numerologiya/2027">нумерологическом прогнозе на 2027 год</Link>.</p>
        <h3>Счастливые числа</h3>
        <p>Число судьбы, сведённое к 1–9, и ряд чисел, которые к нему сводятся (например, 3, 12, 21, 30). Это числа, которые по традиции считают удачными для важных дат и выборов. Подробнее на странице <Link href="/numerologiya/schastlivoe-chislo">счастливого числа</Link>.</p>
        <h2>Как считается нумерология по дате рождения</h2>
        <p>Все цифры даты рождения складываются подряд до одной цифры: например, 14.03.1987 даёт 1 + 4 + 0 + 3 + 1 + 9 + 8 + 7 = 33. Мастер-числа 11, 22 и 33 не сворачиваются дальше. Для расчёта по имени буквы переводятся в цифры по таблице русского алфавита и суммируются отдельно для всех букв, гласных и согласных.</p>
        <div className="overflow-x-auto not-prose my-6">
          <table className="w-full text-sm border-collapse card">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-3">Показатель</th>
                <th className="p-3">Формула расчёта</th>
                <th className="p-3">Что показывает</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border/60">
                <td className="p-3 font-medium">Число судьбы</td>
                <td className="p-3">Сумма всех цифр даты (11, 22, 33 сохраняются)</td>
                <td className="p-3">Главный вектор жизни, характер и таланты</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="p-3 font-medium">Число дня рождения</td>
                <td className="p-3">День месяца, свёрнутый до 1–9, 11 или 22</td>
                <td className="p-3">Заметная черта характера и стиль действий</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="p-3 font-medium">Числа имени, души, личности</td>
                <td className="p-3">Сумма всех букв, гласных и согласных имени</td>
                <td className="p-3">Проявление в социуме и внутренние мотивы</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="p-3 font-medium">Личный год</td>
                <td className="p-3">День + месяц рождения + текущий год</td>
                <td className="p-3">Тема и ритм текущего этапа (цикл 1–9)</td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Счастливые числа</td>
                <td className="p-3">Число судьбы (1–9) и кратные ему по сумме цифр</td>
                <td className="p-3">Числа, которые связывают с удачными датами</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Некоторые школы складывают день, месяц и год по отдельности, и результат может отличаться, поэтому на странице <Link href="/numerologiya/master-chisla">мастер-чисел</Link> мы показываем оба способа. Для имени используется таблица по порядку алфавита: А, И, С, Ъ = 1; Б, Й, Т, Ы = 2 и так далее. Латинские буквы считаются по пифагорейской таблице.</p>
        <h2>Таблица значений чисел судьбы (1–9 и 11, 22, 33)</h2>
        <p>Если вы считаете дату вручную, ниже собрана открытая справочная таблица всех чисел судьбы с переходом к подробным расшифровкам.</p>
        <div className="overflow-x-auto not-prose my-6">
          <table className="w-full text-sm border-collapse card">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-3">Число</th>
                <th className="p-3">Архетип</th>
                <th className="p-3">Ключевой вектор</th>
                <th className="p-3">Разбор</th>
              </tr>
            </thead>
            <tbody>
              {numbers.map((n) => (
                <tr key={n.number} className="border-b border-border/60 align-top">
                  <td className="p-3 font-semibold whitespace-nowrap">{n.number}</td>
                  <td className="p-3 font-medium">{n.title}</td>
                  <td className="p-3 text-muted">{n.keywords.join(", ")}</td>
                  <td className="p-3 whitespace-nowrap">
                    <Link href={`/chislo-sudby/${n.number}`} className="text-accent underline">Подробнее</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2>Частые сложные вопросы о расчёте</h2>
        <h3>Как считать личный год, если день рождения в конце декабря (после 21.12)</h3>
        <p>В классической нумерологии личный год меняется по календарю с 1 января: к дню и месяцу рождения прибавляют цифры наступающего года. Однако если вы родились после 21 декабря, переход в новую тему часто ощущается уже в предновогодней декаде, на стыке зимнего солнцестояния и завершения декабря — поэтому в этот период удобно сверить оба числа и посмотреть <Link href="/goroskop/mesyats">гороскоп на месяц</Link>.</p>
        <h3>Почему при расчёте личного года 2027 используется 2+0+2+7 = 11 → 2</h3>
        <p>Сумма цифр 2027 года даёт 11 — мастер-число внутренней честности и ясной опоры, которое в простом сложении сворачивается в 2 (партнёрство, диалог и умение распределять задачи). Подробные трактовки по месяцам смотрите в <Link href="/numerologiya/lichnyy-god">калькуляторе личного года</Link>, в <Link href="/numerologiya/2027">прогнозе на 2027 год</Link> или в готовом <Link href="/razbor?tier=express#express-oplata">экспресс-разборе по дате рождения</Link>.</p>
        <p>Нумерология — это способ поговорить с собой о характере и этапах жизни, а не прогноз и не диагноз. Результаты стоит читать как подсказку, а решения принимать самостоятельно. Для полноты портрета посмотрите также <Link href="/kvadrat-pifagora">квадрат Пифагора</Link>, <Link href="/matrica-sudby">матрицу судьбы</Link> с 22 арканами и <Link href="/numerologiya/sovmestimost">совместимость по дате рождения</Link>, а для родителей детей до 18 лет — <Link href="/razbor-rebenka">детский разбор по дате рождения</Link>.</p>
      </section>

      <ArticleLinks path={PATH} />
      <Faq items={FAQ} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: "Калькулятор нумерологии по дате рождения и имени", url: `${SITE.url}${PATH}`, dateModified: "2026-12-13", applicationCategory: "LifestyleApplication", operatingSystem: "Any", inLanguage: "ru", offers: { "@type": "Offer", price: "0", priceCurrency: "RUB" } }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Нумерология по дате рождения и имени: полный расчёт онлайн",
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
      <NumerologyNav current={PATH} />
    </div>
  );
}
