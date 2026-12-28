import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import { DateField, FormError, TextField } from "@/components/NumerologyFields";
import RazborPreview from "@/components/RazborPreview";
import RazborView from "@/components/RazborView";
import RazborWhoWrote, { RazborPriceAside } from "@/components/RazborWhoWrote";
import ScrollToResult from "@/components/ScrollToResult";
import { RazborCheckoutForm, RazborGiftFields, RazborGoal, RazborStickyCta, PayButtons, PayTrustList } from "@/components/RazborClient";
import { cleanName, parseDate, personalMonth, personalYear } from "@/lib/numerology";
import { ageAt, buildTeaser, nowMsk, RAZBOR, RAZBOR_TOC } from "@/lib/razbor";
import { compatReady } from "@/lib/razborCompat";
import { EXPRESS, expressPreviewSnippet } from "@/lib/razborExpress";
import { buildRazborAggregateOffer, buildRazborOfferRows } from "@/lib/razborOffer";
import { SAMPLE_RAZBOR } from "@/lib/razborSamples";
import { packAddon, PRODUCTS } from "@/lib/razborProducts";
import { GIFT_DAYS_MAX, todayMsk } from "@/lib/razborGift";
import { GIFT_FORM_ERRORS } from "@/lib/giftErrors";
import { nyDates, nySeason, nyYear } from "@/lib/giftSeason";
import { CertBlock, NyGiftBlock } from "@/components/RazborGiftBlocks";
import { countWords, plural } from "@/lib/ruCount";
import { pageTitle, SELLER, SITE, VK_CHAT_URL } from "@/lib/site";
import { paidCount, publicReviews } from "@/lib/razborReview";

const PATH = "/razbor";
const DESCRIPTION =
  "Нумерологический разбор по дате рождения: число судьбы, квадрат Пифагора, личный год и прогноз на 12 месяцев. Бесплатная часть сразу, полный текст — по ссылке.";

export const metadata: Metadata = {
  title: pageTitle(RAZBOR.title),
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: RAZBOR.title, description: DESCRIPTION, url: PATH },
};

const SECTIONS = countWords(RAZBOR_TOC.length, ["раздел", "раздела", "разделов"]);

const FAQ = [
  { q: "Что входит в полный разбор?", a: `${SECTIONS[0].toUpperCase()}${SECTIONS.slice(1)}: твои числа с расчётом, сведение — как числа работают вместе, твой период жизни по возрасту, суть числа судьбы, сильные стороны и ловушки, призвание, талант дня рождения, квадрат Пифагора с расшифровкой девяти ячеек, любовь, работа, личный год, прогноз на двенадцать месяцев, следующий год, пять советов и памятка на год.` },
  { q: "Можно ли добавить совместимость с близким?", a: `Да. В форме оплаты отметь «+ совместимость с близким» и укажи дату рождения и имя второго человека. Пакет «разбор + совместимость» стоит ${PRODUCTS.pack.price} ₽ вместо ${PRODUCTS.razbor.price + PRODUCTS.compat.price} ₽ по отдельности; после оплаты придут две ссылки.` },
  { q: "Есть ли разбор для ребёнка?", a: "Да, для детей до 18 лет есть отдельный детский разбор: его читает родитель — о характере ребёнка, сильных сторонах, о том, как поддержать и на что не давить." },
  { q: "Можно ли подарить разбор?", a: "Да. В форме оплаты выбери «В подарок» и укажи дату рождения и имя получателя, подпись и, если хочешь, пожелание. Ссылка на разбор и чек придут тебе, а по желанию мы отправим получателю письмо с подарком — сразу после оплаты или в выбранный день в пределах года. Если письмо отложено, прогноз по месяцам начнётся с месяца отправки. Не знаешь дату рождения — подари сертификат: получатель введёт её сам." },
  { q: "Как я получу разбор?", a: "Сразу после оплаты откроется страница с разбором. Ссылка на неё твоя: её можно сохранить в закладки, открыть с телефона или сохранить разбор в PDF кнопкой на странице." },
  { q: "Можно ли вернуть деньги?", a: "Если из-за технической ошибки разбор не открылся, мы вернём оплату полностью. Напиши нам, приложив номер заказа, — ответим в течение трёх рабочих дней. Подробности на странице «Возврат»." },
  { q: "Нужно ли знать точное время рождения?", a: "Нет. Нумерологический разбор строится только по дате рождения: дню, месяцу и году. Время и место рождения не нужны." },
  { q: "Чем разбор отличается от бесплатного калькулятора?", a: "Калькулятор показывает отдельные числа и короткие трактовки. В разборе числа сведены в один связный текст: как они сочетаются, что с ними делать в любви и работе и какой тон у каждого из ближайших двенадцати месяцев." },
];

const FOR_WHOM = [
  "Хочешь увидеть свои числа не по отдельности, а одной картиной.",
  "Стоишь перед выбором и ищешь спокойный повод взглянуть на себя со стороны.",
  "Любишь планировать и хочешь знать тон ближайших месяцев.",
  "Ищешь подарок близкому человеку, который увлекается нумерологией.",
];

function LockIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted">
      <rect x="5" y="11" width="14" height="10" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/** «1 месяц», «3 месяца», «9 месяцев». */
const months = (n: number) => `${n} ${plural(n, ["месяц", "месяца", "месяцев"])}`;

const MONTH_NAMES = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];

/** «январь 2027» для месяца `mo` (1–12) года `yr` со сдвигом на `add` месяцев. */
function monthLabel(yr: number, mo: number, add: number): string {
  const k = mo - 1 + add;
  return `${MONTH_NAMES[k % 12]} ${yr + Math.floor(k / 12)}`;
}

/** Сколько месяцев прогноза закрыто: новое поле тизера `months_hidden`; пока его нет — 9 (бесплатно видно 3 из 12). */
function hiddenMonths(teaser: object): number {
  const v = "months_hidden" in teaser ? teaser.months_hidden : undefined;
  return typeof v === "number" && v >= 0 ? v : 9;
}

/** Размытые строки прогноза вместо закрытых месяцев: видно, что текст есть, но прочитать нельзя. */
const BLUR_ROWS = [
  { n: 4, t: "Месяц для порядка и долгих дел: проще закончить начатое, чем браться за новое, и это хорошее время для планов." },
  { n: 7, t: "Тише и глубже обычного: больше пользы от чтения, отдыха и разговоров с собой, чем от громких решений." },
  { n: 2, t: "Тон договорённостей и мягких шагов: помогают терпение, внимание к близким и готовность подождать ответа." },
];

/** Личное число месяца `add` месяцев спустя — чтобы под размытием стояли настоящие числа, а не пример. */
function monthNumber(d: number, m: number, yr: number, mo: number, add: number): number {
  const k = mo - 1 + add;
  return personalMonth(personalYear(d, m, yr + Math.floor(k / 12)).number, (k % 12) + 1);
}

/** `labels` и `numbers` — подписи и личные числа закрытых месяцев по порядку (первые три после открытых). */
function HiddenMonths({ count, labels, numbers }: { count: number; labels: string[]; numbers: number[] }) {
  return (
    <div className="relative mt-2 max-w-3xl overflow-hidden">
      <ol aria-hidden="true" className="select-none pointer-events-none blur-[5px] border-t border-line">
        {BLUR_ROWS.map((r, i) => (
          <li key={i} className="grid grid-cols-[3rem_1fr] gap-x-4 py-4 border-b border-line">
            <span className="display text-3xl text-accent leading-none pt-1">{numbers[i] ?? r.n}</span>
            <div>
              <p className="mono">{labels[i] ?? "Следующий месяц"}</p>
              <p className="mt-1">{r.t}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="absolute inset-0 grid place-items-center p-4">
        <p className="card px-5 py-3 text-center">
          <span className="display text-xl">Ещё {months(count)} прогноза</span>
          <span className="block text-sm text-muted mt-1">открываются в полном разборе</span>
          <a href="#express-oplata" className="mt-2 inline-block text-sm text-accent-text underline">
            Быстрый старт за {EXPRESS.price} ₽
          </a>
        </p>
      </div>
    </div>
  );
}

/** Счётчик покупок показываем, когда разборов стало заметно много. */
const COUNTER_MIN = 30;

/** Объём, гарантия и пример — сразу под ценой; число составленных разборов — когда их не меньше COUNTER_MIN. */
function TrustList({ count }: { count: number }) {
  return (
    <ul className="mt-4 grid gap-1.5 text-sm">
      {count >= COUNTER_MIN ? <li>Уже {plural(count, ["составлен", "составлено", "составлено"])} {countWords(count, ["разбор", "разбора", "разборов"])}</li> : null}
      <li>{RAZBOR_TOC.length} разделов · около 30 тысяч знаков · прогноз на 12 месяцев</li>
      <li>
        Не открылся разбор — вернём деньги.{" "}
        <Link href="/vozvrat" className="text-accent-text underline">Условия возврата</Link>
      </li>
      <li>
        <Link href={`${PATH}/primer`} className="text-accent-text underline">Посмотреть пример полного разбора</Link>
      </li>
    </ul>
  );
}

/** Отзывы покупателей — только отобранные вручную, с согласия автора (content/data/razbor/reviews.json). Пока пусто — блока нет. */
function Reviews() {
  const list = publicReviews().slice(0, 6);
  if (!list.length) return null;
  return (
    <section className="mt-12 max-w-5xl">
      <h2 className="text-2xl mb-4">Отзывы</h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((r, i) => (
          <li key={i} className="card p-5">
            <p className="text-accent" aria-label={`Оценка ${r.stars} из 5`}>{"★".repeat(r.stars)}</p>
            <p className="mt-2 whitespace-pre-line">{r.text}</p>
            <p className="text-sm text-muted mt-3">{r.name}{r.product ? ` · ${r.product}` : ""}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Ошибки полей подарка (коды из razborGift.parseGift). */
const GIFT_ERRORS: Record<string, string> = {
  ...GIFT_FORM_ERRORS,
  gift_name: "Укажи имя получателя — оно будет в разборе и в письме.",
  gift_from: "Подпиши подарок: от кого он, до 40 знаков и без ссылок.",
  gift_wish: "Пожелание — до 300 знаков и без ссылок.",
  gift_email: "Проверь e-mail получателя или оставь поле пустым — тогда ссылку передашь сам(а).",
  gift_consent: "Подтверди, что получатель не будет против письма, — или оставь e-mail получателя пустым и передай ссылку сам(а).",
  gift_date: "Выбери день отправки не раньше сегодняшнего и не позже чем через год.",
  date2: "Проверь дату рождения близкого для совместимости: нужна настоящая дата, например 03.02.1988.",
  name2: "Укажи имя близкого — оно будет в тексте совместимости.",
  soon: "Совместимость пары скоро появится в продаже — пока можно оформить разбор без неё.",
};

export default async function RazborPage({ searchParams }: PageProps<"/razbor">) {
  const sp = await searchParams;
  const date = parseDate(sp.d);
  const name = cleanName(sp.n);
  // ошибки формы сертификата (?c=1) показывает его блок, а не форма оплаты разбора
  const cert = one(sp.c) === "1";
  const expressErr = one(sp.tier) === "express";
  const rawErr = one(sp.err);
  const err = cert || expressErr ? undefined : rawErr;
  const invalid = (sp.d !== undefined && !date) || err === "date";
  const counter = process.env.METRIKA_ID;
  const isGift = one(sp.g) === "1";
  const now = nowMsk();
  const teaser = date ? buildTeaser({ d: date.d, m: date.m, y: date.y, name: name || undefined, ...now }) : null;
  const expressSnippet = expressPreviewSnippet({
    d: date?.d ?? SAMPLE_RAZBOR.d,
    m: date?.m ?? SAMPLE_RAZBOR.m,
    y: date?.y ?? SAMPLE_RAZBOR.y,
    name: name || (date ? undefined : SAMPLE_RAZBOR.name),
    ...now,
  });
  const contactEmail = SELLER.email.includes("@") ? SELLER.email : null;
  // младше 14 лет — подсказка о детском разборе для родителя
  const age = date ? ageAt({ d: date.d, m: date.m, y: date.y, ...now }) : null;
  const childHref = date ? `${PRODUCTS.child.path}?d=${date.iso}${name ? `&n=${encodeURIComponent(name)}` : ""}#teaser` : "";
  const offerPack = compatReady();
  const d2 = parseDate(sp.d2);
  // подарок к Новому году: блок с 1 ноября по 7 января (по Москве), для проверки — ?ny=1
  const today = todayMsk();
  const nyOn = one(sp.ny) === "1";
  const ny = nySeason(today) || nyOn ? { year: nyYear(today), dates: nyDates(today), on: nyOn && isGift } : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/numerologiya", label: "Нумерология" }, { href: PATH, label: "Разбор по дате рождения" }]} />
      <h1 className="text-3xl md:text-4xl max-w-3xl">{RAZBOR.title}</h1>
      <p className="text-muted mt-3 max-w-2xl text-lg">
        Твои числа одним связным текстом: характер, сильные стороны, призвание, квадрат Пифагора, любовь и работа, личный год и прогноз на двенадцать месяцев вперёд.
      </p>
      <p className="chip mt-4">
        Бесплатно — первые разделы · экспресс-план 2027 — {EXPRESS.price} ₽ · полный разбор — {RAZBOR.price} ₽ ({RAZBOR_TOC.length} {plural(RAZBOR_TOC.length, ["раздел", "раздела", "разделов"])})
      </p>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 lg:items-start">
        <div className="min-w-0">
          <div id="forma" className="card p-6 mt-6 max-w-3xl scroll-mt-24">
            <Form action={PATH} className="grid gap-3 sm:flex sm:flex-wrap sm:items-end">
              {isGift ? <input type="hidden" name="g" value="1" /> : null}
              {expressErr ? <input type="hidden" name="tier" value="express" /> : null}
              <DateField name="d" label={isGift ? "Дата рождения получателя" : "Дата рождения"} defaultValue={date?.iso ?? (typeof sp.d === "string" ? sp.d : "")} />
              <TextField name="n" label={isGift ? "Имя получателя (необязательно)" : "Имя (необязательно)"} defaultValue={name} placeholder="Например, Анна" />
              <div className="flex flex-wrap gap-2.5">
                <button type="submit" className="btn justify-center">Посмотреть бесплатно</button>
                {!teaser ? (
                  <Link href={`${PATH}/primer`} className="btn btn-ghost justify-center">
                    Посмотреть пример готового разбора
                  </Link>
                ) : null}
              </div>
            </Form>
            <FormError text={invalid ? "Проверь дату: нужна настоящая дата рождения, например 17.05.1990." : undefined} />
            <p className="text-xs text-muted mt-3">Бесплатная часть откроется сразу, без регистрации.</p>
            {!teaser ? (
              <div className="mt-4 pt-3 border-t border-line text-sm">
                <p className="font-medium">Что откроется бесплатно прямо сейчас:</p>
                <ul className="mt-1.5 grid gap-1 text-muted">
                  <li>✓ Твои числа и их сведение</li>
                  <li>✓ Тема личного года</li>
                  <li>✓ Прогноз на 3 ближайших месяца</li>
                </ul>
              </div>
            ) : null}
          </div>

          {teaser && date && (
            <section id="razbor-teaser" className="mt-10 scroll-mt-24">
              <ScrollToResult key={`${date.iso}|${name}`} id={expressErr ? "express-oplata" : "razbor-teaser"} when={!rawErr} />
              <RazborGoal counter={counter} goal="razbor_teaser" />
              <div className="ornament mb-2">
                <h2 className="text-2xl">
                  Бесплатная часть{teaser.who ? ` · ${teaser.who}` : ""} · {teaser.date}
                </h2>
              </div>
              <p className="max-w-3xl text-sm text-muted mb-4">
                Ниже — бесплатная часть. Полный разбор из {RAZBOR_TOC.length} разделов стоит {RAZBOR.price} ₽:{" "}
                <a href="#oplata" className="text-accent-text underline">перейти к оплате</a>
              </p>
              {age !== null && age >= 0 && age < 14 ? (
                <p className="max-w-3xl card p-4 mb-4 text-sm">
                  Это дата рождения ребёнка? Для ребёнка есть{" "}
                  <Link href={childHref} className="text-accent-text underline">детский разбор для родителя</Link>{" "}
                  — о характере, сильных сторонах и о том, как поддержать.
                </p>
              ) : null}
              <RazborView sections={teaser.sections} toc={false} />
              {hiddenMonths(teaser) > 0 && (
                <HiddenMonths
                  count={hiddenMonths(teaser)}
                  labels={BLUR_ROWS.map((_, i) => monthLabel(now.yr, now.mo, 12 - hiddenMonths(teaser) + i))}
                  numbers={date ? BLUR_ROWS.map((_, i) => monthNumber(date.d, date.m, now.yr, now.mo, 12 - hiddenMonths(teaser) + i)) : []}
                />
              )}
              <p className="mt-4 max-w-3xl">
                <a href="#oplata" className="btn justify-center">Открыть полный разбор — {RAZBOR.price} ₽</a>
              </p>

              <div className="card p-5 mt-8 max-w-3xl razbor-locked">
                <p className="mono mb-3">Ещё {teaser.locked.length} разделов в полном разборе</p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {teaser.locked.map((t) => (
                    <li key={t.id} className="flex items-center gap-2 text-sm">
                      <LockIcon /> {t.title}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href="#express-oplata" className="btn">
                    Открыть Экспресс-фокус 2027 — {EXPRESS.price} ₽
                  </a>
                  <a href="#oplata" className="btn btn-ghost">
                    Все {RAZBOR_TOC.length} разделов — {RAZBOR.price} ₽
                  </a>
                </div>
              </div>
              <RazborStickyCta
                price={expressErr ? EXPRESS.price : RAZBOR.price}
                to={expressErr ? "express-oplata" : "oplata"}
                label={expressErr ? "Экспресс-фокус 2027" : "Открыть полный разбор"}
                counter={counter}
              />
            </section>
          )}

          <section id="express-oplata" className="mt-8 max-w-3xl scroll-mt-24">
            <div className="card p-6 border-accent/40">
              {date && teaser ? (
                <p className="mb-4 rounded-lg border border-accent/40 bg-sunk px-4 py-2.5 text-sm">
                  Экспресс-план для {teaser.date}{teaser.who ? ` · ${teaser.who}` : ""} рассчитан и откроется сразу после оплаты.
                </p>
              ) : null}
              <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,1fr)_17rem] md:items-start">
                <div className="min-w-0">
                  <p className="mono text-accent-text">Быстрый старт · Action Playbook</p>
                  <h2 className="display text-2xl mt-1">{EXPRESS.short}</h2>
                  <p className="display text-4xl mt-2">{EXPRESS.price} ₽</p>
                  <p className="text-sm text-muted mt-2">
                    Законченный план действий на ключевой переход в 2027 год: без перегруза, читается за 5 минут и остаётся по личной ссылке.
                  </p>
                  <ul className="mt-3 grid gap-1.5 text-sm">
                    <li>✓ Главная энергия 2027 года под твоё число судьбы</li>
                    <li>✓ Ключевая дата запуска и 3 сильных окна года</li>
                    <li>✓ Главный риск периода и где нельзя спешить</li>
                    <li>✓ 3 практических шага и короткий чек-лист</li>
                  </ul>
                </div>
                <RazborPreview kind="express" href="#express-fragment" caption="Мини-разворот экспресс-плана ↓" />
              </div>

              <div id="express-fragment" className="mt-5 rounded-lg border border-line bg-surface p-4 text-sm scroll-mt-24">
                <p className="mono text-xs text-muted">
                  Мини-разворот готового ответа ({date && teaser ? teaser.date : `пример · ${SAMPLE_RAZBOR.name}`})
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  <div className="rounded border border-line/70 bg-bg/60 p-2.5">
                    <p className="font-medium text-xs text-accent-text">1. Энергия 2027 · год {expressSnippet.yearNumber}</p>
                    <p className="mt-1 text-xs text-muted line-clamp-4">{expressSnippet.yearTitle}. {expressSnippet.energy}</p>
                  </div>
                  <div className="rounded border border-line/70 bg-bg/60 p-2.5">
                    <p className="font-medium text-xs text-accent-text">2. Ключевая дата и риск</p>
                    <p className="mt-1 text-xs text-muted line-clamp-4">Опорная дата: {expressSnippet.keyDate}. Риск: {expressSnippet.risk}</p>
                  </div>
                  <div className="rounded border border-line/70 bg-bg/60 p-2.5">
                    <p className="font-medium text-xs text-accent-text">3. Шаг 1 из плана</p>
                    <p className="mt-1 text-xs text-muted line-clamp-4">{expressSnippet.step1}</p>
                  </div>
                </div>
              </div>

              {expressErr && rawErr === "email" && (
                <p role="alert" className="text-sm mt-4 border-l-2 border-accent pl-3">Укажи e-mail — на него придут ссылка на «Экспресс-фокус 2027» и чек об оплате.</p>
              )}

              {expressErr && rawErr === "date" && (
                <p role="alert" className="text-sm mt-4 border-l-2 border-accent pl-3">Сначала введи дату рождения в форме выше.</p>
              )}

              {expressErr && rawErr === "pay" && (
                <p role="alert" className="text-sm mt-4 border-l-2 border-accent pl-3">
                  Оплата временно недоступна. Попробуй чуть позже
                  {contactEmail ? (
                    <>
                      {" "}или напиши нам: <a className="text-accent-text underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                    </>
                  ) : (
                    " или напиши нам — мы поможем."
                  )}
                </p>
              )}

              {date ? (
                <RazborCheckoutForm counter={counter} goal="express_checkout_click" draft={{ key: "express", scope: date.iso, err: expressErr ? rawErr : undefined }}>
                  <input type="hidden" name="product" value="express" />
                  <input type="hidden" name="date" value={date.iso} />
                  <input type="hidden" name="name" value={name} />
                  <label className="grid gap-1 text-sm mt-5 max-w-sm">
                    E-mail — пришлём сюда ссылку на экспресс-план и чек
                    <input type="email" name="email" required autoComplete="email" maxLength={200} placeholder="you@example.ru" aria-invalid={(expressErr && rawErr === "email") || undefined} className="border border-line rounded-lg px-3 py-2 bg-surface min-w-0" />
                  </label>
                  <PayTrustList />
                  <PayButtons price={PRODUCTS.express.price} counter={counter} />
                  <p className="text-xs text-muted mt-3 max-w-md">
                    Нажимая кнопку, ты принимаешь условия <Link href="/oferta" className="underline">оферты</Link>. Оплата через ЮKassa. Разовый платёж без подписок.
                  </p>
                </RazborCheckoutForm>
              ) : (
                <>
                  <p className="mt-4">
                    <a href="#forma" className="btn">Ввести дату для Экспресс-фокуса — {EXPRESS.price} ₽</a>
                  </p>
                  <p className="text-xs text-muted mt-3 max-w-md">
                    Оплата через ЮKassa (СБП или карта). Разовый платёж без подписок. Чек и ссылка придут на e-mail сразу после оплаты.
                  </p>
                </>
              )}
            </div>
          </section>

          <section id="oplata" className="mt-6 max-w-3xl scroll-mt-24">
            <div className="card p-6 frame-gold">
              {date && teaser ? (
                <p className="mb-4 rounded-lg border border-accent/40 bg-sunk px-4 py-2.5 text-sm">
                  Разбор для {teaser.date}{teaser.who ? ` · ${teaser.who}` : ""} рассчитан и готов к открытию сразу после оплаты.
                </p>
              ) : null}
              <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,1fr)_17rem] md:items-start">
                <div className="min-w-0">
                  <p className="mono">Полный разбор</p>
                  <p className="display text-4xl mt-2">{RAZBOR.price} ₽</p>
                  <p className="text-sm text-muted mt-2">Страница с разбором по ссылке сразу после оплаты, копия ссылки и чек — на e-mail. Разбор можно сохранить в PDF. Можно оформить в подарок: с подписью, пожеланием и письмом получателю в выбранный день.</p>
                  <TrustList count={await paidCount().catch(() => 0)} />
                </div>
                <RazborPreview kind="razbor" href={`${PATH}/primer`} className="max-md:order-first" />
              </div>

              {err === "email" && (
                <p role="alert" className="text-sm mt-4 border-l-2 border-accent pl-3">Укажи e-mail — на него придут ссылка на разбор и чек об оплате.</p>
              )}

              {err && GIFT_ERRORS[err] && (
                <p role="alert" className="text-sm mt-4 border-l-2 border-accent pl-3">{GIFT_ERRORS[err]}</p>
              )}

              {err === "pay" && (
                <p role="alert" className="text-sm mt-4 border-l-2 border-accent pl-3">
                  Оплата временно недоступна. Попробуй чуть позже
                  {contactEmail ? (
                    <>
                      {" "}или напиши нам: <a className="text-accent-text underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                    </>
                  ) : (
                    " или напиши нам — мы поможем."
                  )}
                </p>
              )}

              {date || isGift ? (
                <RazborCheckoutForm counter={counter}>
                  {date ? <input type="hidden" name="date" value={date.iso} /> : null}
                  <RazborGiftFields
                    counter={counter}
                    date={date?.iso ?? ""}
                    name={name}
                    today={todayMsk()}
                    maxDate={todayMsk(GIFT_DAYS_MAX)}
                    gift={isGift}
                    err={err}
                    price={RAZBOR.price}
                    ny={ny ?? undefined}
                    pack={offerPack ? { addon: packAddon(), total: PRODUCTS.pack.price, full: PRODUCTS.compat.price, on: one(sp.p) === "1", date2: d2?.iso, name2: cleanName(sp.n2), today: todayMsk() } : undefined}
                  />
                  <p className="text-xs text-muted mt-3 max-w-md">
                    Нажимая кнопку, ты принимаешь условия <Link href="/oferta" className="underline">оферты</Link>. Оплата через ЮKassa. Разбор носит развлекательный и ознакомительный характер.
                  </p>
                </RazborCheckoutForm>
              ) : (
                <p className="mt-4">
                  <a href="#forma" className="btn">Ввести дату рождения</a>
                </p>
              )}
              <RazborWhoWrote className="lg:hidden" />
            </div>
          </section>

          {ny ? <NyGiftBlock year={ny.year} dates={ny.dates} price={RAZBOR.price} /> : null}
          <CertBlock counter={counter} price={PRODUCTS.cert.price} today={today} maxDate={todayMsk(GIFT_DAYS_MAX)} err={cert ? rawErr : undefined} errors={GIFT_ERRORS} />

          <Reviews />

          <section className="mt-12 grid gap-8 lg:grid-cols-2 max-w-5xl">
            <div>
              <h2 className="text-2xl mb-3">Что внутри</h2>
              <ol className="grid gap-1.5 list-decimal pl-7 marker:text-muted">
                {RAZBOR_TOC.map((t) => (
                  <li key={t.id}>{t.title}</li>
                ))}
              </ol>
              <p className="mt-4">
                <Link href={`${PATH}/primer`} className="text-accent-text underline">Посмотреть пример полного разбора</Link>
              </p>
            </div>
            <div className="grid gap-8 content-start">
              <div>
                <h2 className="text-2xl mb-3">Для кого</h2>
                <ul className="grid gap-1.5 text-muted">
                  {FOR_WHOM.map((t) => (
                    <li key={t}>— {t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-2xl mb-3">Формат</h2>
                <p className="text-muted">
                  Отдельная страница по личной ссылке: открывается на телефоне и компьютере, а кнопкой «Сохранить в PDF» её можно сохранить файлом или распечатать. Прогноз по месяцам начинается с месяца покупки, а в подарке с отложенным письмом — с месяца, когда разбор откроют.
                </p>
              </div>
            </div>
          </section>

          <p className="text-xs text-muted mt-8 max-w-2xl">
            Разбор носит развлекательный и ознакомительный характер и не является консультацией специалиста. Решения остаются за тобой.
          </p>

          <section className="prose mt-10">
            <h2>Бесплатные расчёты и другие разборы</h2>
            <p>
              Отдельные числа можно посчитать бесплатно: <Link href="/chislo-sudby">число судьбы</Link>, <Link href="/kvadrat-pifagora">квадрат Пифагора</Link> и <Link href="/numerologiya/lichnyy-god">личный год</Link>. Разбор собирает их вместе и добавляет то, чего нет в калькуляторах: как числа сочетаются между собой и что из этого следует на ближайший год.
            </p>
            <p>
              Если нужен разбор для двоих — посмотрите <Link href="/sovmestimost-razbor">полную совместимость по датам рождения</Link>. Для родителей детей и подростков до 18 лет есть отдельный <Link href="/razbor-rebenka">детский разбор по дате рождения</Link>.
            </p>
          </section>

          <section id="dostup" className="mt-10 max-w-3xl scroll-mt-24">
            <div className="card p-6">
              <h2 className="text-xl">Потеряли ссылку на разбор?</h2>
              {one(sp.dostup) ? (
                <p role="status" className="mt-3">Если на этот адрес были оплаченные разборы, мы отправили ссылки на них. Проверь почту, в том числе папку «Спам».</p>
              ) : (
                <form method="post" action="/api/razbor/dostup" className="mt-3 flex flex-wrap items-end gap-2">
                  <label className="grid gap-1 text-sm min-w-0 flex-1 max-w-sm">
                    E-mail, указанный при оплате
                    <input type="email" name="email" required autoComplete="email" maxLength={200} placeholder="you@example.ru" className="border border-line rounded-lg px-3 py-2 bg-surface min-w-0" />
                  </label>
                  <button type="submit" className="btn btn-ghost">Прислать ссылки</button>
                </form>
              )}
            </div>
          </section>

          <Faq items={FAQ} />

          <section className="mt-10 max-w-3xl">
            <div className="card p-6 flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <h2 className="text-xl">Остались вопросы?</h2>
                <p className="mt-2 text-muted">Напиши нам во ВКонтакте — ответим сразу, подскажем по разбору и оплате.</p>
              </div>
              <a href={VK_CHAT_URL} target="_blank" rel="noopener" className="btn btn-ghost">Написать во ВКонтакте</a>
            </div>
          </section>
        </div>

        <RazborPriceAside
          title="Полный разбор"
          price={RAZBOR.price}
          points={[
            `${RAZBOR_TOC.length} ${plural(RAZBOR_TOC.length, ["раздел", "раздела", "разделов"])} · около 30 тысяч знаков · прогноз на 12 месяцев`,
            "Бесплатная часть откроется сразу, без регистрации.",
            <Link key="express" href="#express-oplata" className="text-accent-text underline">Или начать с «Экспресс-фокуса 2027» за {EXPRESS.price} ₽</Link>,
            <Link key="primer" href={`${PATH}/primer`} className="text-accent-text underline">Посмотреть пример полного разбора</Link>,
          ]}
          href={date ? "#oplata" : "#forma"}
          cta={date ? "Открыть полный разбор" : "Ввести дату рождения"}
        />
      </div>

      <section id="tarify" className="mt-12 max-w-3xl scroll-mt-24">
        <h2 className="display text-2xl mb-4">Сравнение форматов разбора</h2>
        <div className="overflow-x-auto card p-4">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2 pr-4 font-medium">Формат</th>
                <th className="py-2 pr-4 font-medium">Что внутри</th>
                <th className="py-2 pr-4 font-medium">Выдача</th>
                <th className="py-2 pr-4 font-medium whitespace-nowrap">Цена</th>
                <th className="py-2 font-medium">Перейти</th>
              </tr>
            </thead>
            <tbody>
              {buildRazborOfferRows().map((row) => (
                <tr key={row.product} className="border-b border-line/60 last:border-b-0">
                  <td className="py-3 pr-4 font-medium">{row.format}</td>
                  <td className="py-3 pr-4 text-muted">{row.inside}</td>
                  <td className="py-3 pr-4 text-muted">{row.delivery}</td>
                  <td className="py-3 pr-4 whitespace-nowrap font-medium">{row.price} ₽</td>
                  <td className="py-3 whitespace-nowrap">
                    {row.href.startsWith("#") ? (
                      <a href={row.href} className="text-accent-text underline">
                        {row.linkLabel}
                      </a>
                    ) : (
                      <Link href={row.href} className="text-accent-text underline">
                        {row.linkLabel}
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: RAZBOR.title,
          description: DESCRIPTION,
          image: SITE.url + "/logo-512.png",
          url: SITE.url + PATH,
          brand: { "@type": "Brand", name: SITE.name },
          offers: buildRazborAggregateOffer(SITE.url),
        }}
      />
    </div>
  );
}
