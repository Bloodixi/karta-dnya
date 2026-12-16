import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import { DateField, FormError, TextField } from "@/components/NumerologyFields";
import RazborLocked, { PayError } from "@/components/RazborLocked";
import GiftModeFields from "@/components/GiftModeFields";
import { GIFT_FORM_ERRORS } from "@/lib/giftErrors";
import { GIFT_DAYS_MAX, todayMsk } from "@/lib/razborGift";
import RazborPreview from "@/components/RazborPreview";
import RazborView from "@/components/RazborView";
import RazborWhoWrote, { RazborPriceAside } from "@/components/RazborWhoWrote";
import ScrollToResult from "@/components/ScrollToResult";
import { PayButtons, PayTrustList, RazborCheckoutForm, RazborGoal, RazborStickyCta } from "@/components/RazborClient";
import { cleanName, parseDate } from "@/lib/numerology";
import { ageAt, nowMsk } from "@/lib/razbor";
import { buildChildTeaser, CHILD, CHILD_MAX_AGE, CHILD_TOC, childReady } from "@/lib/razborChild";
import { CHILD_COMPARE_ROWS, RAZBOR_TRUST_ITEMS } from "@/lib/razborSecondary";
import { PRODUCTS } from "@/lib/razborProducts";
import { plural } from "@/lib/ruCount";
import { authorJsonLd, horoscopeAuthor } from "@/lib/authors";
import { orgJsonLd, pageTitle, SELLER, SITE } from "@/lib/site";

const PATH = "/razbor-rebenka";
const PRIMER = `${PATH}/primer`;
const DESCRIPTION = `Детский нумерологический разбор по дате рождения для родителя: характер ребёнка, сильные стороны, как поддержать и на что не давить. Полный текст — ${CHILD.price} ₽.`;

export const metadata: Metadata = {
  title: pageTitle("Детский разбор по дате рождения для родителя"),
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: CHILD.title, description: DESCRIPTION, url: PATH },
};

const FAQ = [
  { q: "Что входит в детский разбор?", a: `${CHILD_TOC.length} разделов: числа ребёнка с расчётом, характер, сильные стороны, как поддержать, на что не давить, к чему присмотреться в занятиях, как число проявляется в нынешнем возрасте, квадрат Пифагора с детскими трактовками и пять советов родителю.` },
  { q: "Для какого возраста?", a: `Для детей от рождения до ${CHILD_MAX_AGE} лет включительно. Раздел о возрасте подбирается по группе: до 3 лет, 4–6, 7–11 и 12–17 лет. Для взрослых есть обычный разбор по дате рождения.` },
  { q: "Кто читает разбор?", a: "Родитель или другой близкий взрослый. Текст обращается к тебе, а о ребёнке говорит по имени: что ему даётся легко, как его поддержать и где проявить бережность." },
  { q: "Это диагностика или рекомендации специалиста?", a: "Нет. Разбор носит развлекательный и ознакомительный характер и не заменяет консультацию психолога, педагога или врача. Лучше всего своего ребёнка знаешь ты." },
  { q: "Как я получу разбор?", a: "Сразу после оплаты откроется страница с разбором, ссылка и чек придут на e-mail. Страницу можно сохранить в PDF кнопкой на странице." },
  { q: "Можно ли вернуть деньги?", a: "Если из-за технической ошибки разбор не открылся, мы вернём оплату полностью. Подробности на странице «Возврат»." },
  { q: "Можно ли подарить детский разбор?", a: "Да, например родителям малыша. Введи дату рождения ребёнка, а в форме оплаты выбери «В подарок»: подпись, пожелание и e-mail родителя — письмо уйдёт сразу или в выбранный день. Ссылка и чек придут тебе." },
  { q: "Нужно ли знать точное время рождения ребёнка?", a: "Нет. Детский нумерологический разбор строится только по дню, месяцу и году рождения — время и место рождения не требуются." },
  { q: "Чем детский разбор отличается от взрослого разбора по дате?", a: "В детском разборе нет разделов про романтические отношения и карьеру. Вместо них — возрастные подсказки (0–3, 4–6, 7–11, 12–17 лет), к каким кружкам присмотреться, детские трактовки квадрата Пифагора и пять советов родителю." },
  { q: "Как читать квадрат Пифагора для ребёнка?", a: "В детском разборе квадрат Пифагора показывает природный баланс энергии, интереса, усидчивости и самостоятельности без оценок «хорошо» или «плохо». Это подсказка для выбора темпа занятий и мягкой поддержки." },
];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const ERRORS: Record<string, string> = {
  ...GIFT_FORM_ERRORS,
  email: "Укажи e-mail — на него придут ссылка на разбор и чек об оплате.",
  age: `Детский разбор — для детей до ${CHILD_MAX_AGE + 1} лет. Для взрослого подойдёт обычный разбор по дате рождения.`,
  soon: "Детский разбор скоро появится в продаже. Бесплатная часть уже работает.",
};

export default async function ChildRazborPage({ searchParams }: PageProps<"/razbor-rebenka">) {
  const sp = await searchParams;
  const date = parseDate(sp.d);
  const name = cleanName(sp.n);
  const err = one(sp.err);
  const invalid = (sp.d !== undefined && !date) || err === "date";
  const counter = process.env.METRIKA_ID;
  const now = nowMsk();
  const age = date ? ageAt({ d: date.d, m: date.m, y: date.y, ...now }) : null;
  const tooOld = age !== null && age > CHILD_MAX_AGE;
  const future = age !== null && age < 0;
  const teaser = date && !tooOld && !future ? buildChildTeaser({ d: date.d, m: date.m, y: date.y, name: name || undefined, ...now }) : null;
  const ready = childReady();
  const price = PRODUCTS.child.price;
  const contactEmail = SELLER.email.includes("@") ? SELLER.email : null;
  const author = horoscopeAuthor();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/numerologiya", label: "Нумерология" }, { href: PATH, label: "Детский разбор" }]} />
      <h1 className="text-3xl md:text-4xl max-w-3xl">Детский разбор по дате рождения — для родителя</h1>
      <p className="text-muted mt-3 max-w-2xl text-lg">
        Спокойный текст о твоём ребёнке по его дате рождения: характер, сильные стороны, как поддержать, на что не давить и к каким занятиям присмотреться.
      </p>
      <p className="chip mt-4">
        Бесплатно — первые разделы · полный детский разбор {price} ₽ · {CHILD_TOC.length} {plural(CHILD_TOC.length, ["раздел", "раздела", "разделов"])}
      </p>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 lg:items-start">
        <div className="min-w-0">
          <section className="card p-5 mt-6 max-w-3xl border-gold/40" aria-label="Коротко о детском разборе">
            <p className="mono">Коротко</p>
            <p className="mt-1.5 text-sm md:text-base leading-relaxed">
              <strong>Детский нумерологический разбор</strong> по дате рождения показывает число судьбы и дня рождения ребёнка,
              его сильные стороны по квадрату Пифагора, особенности возраста от 0 до 17 лет, подходящие кружки и пять спокойных советов родителю.
              Время рождения не нужно — первые разделы открываются бесплатно, а{" "}
              <Link href={PRIMER} className="text-accent-text underline">пример готового разбора</Link> можно прочитать заранее.
            </p>
          </section>

          <div id="forma" className="card p-6 mt-5 max-w-3xl scroll-mt-24">
            <Form action={PATH} className="grid gap-3 sm:flex sm:flex-wrap sm:items-end">
              <DateField name="d" label="Дата рождения ребёнка" defaultValue={date?.iso ?? (typeof sp.d === "string" ? sp.d : "")} />
              <TextField name="n" label="Имя ребёнка (необязательно)" defaultValue={name} placeholder="Например, Маша" />
              <button type="submit" className="btn justify-center">Посмотреть бесплатно</button>
            </Form>
            <FormError text={invalid || future ? "Проверь дату: нужна настоящая дата рождения, например 17.05.2019." : undefined} />
            {tooOld ? (
              <p className="text-sm mt-3">
                Детский разбор — для детей до {CHILD_MAX_AGE + 1} лет. Для взрослого подойдёт{" "}
                <Link href={`/razbor?d=${date!.iso}${name ? `&n=${encodeURIComponent(name)}` : ""}#razbor-teaser`} className="text-accent-text underline">разбор по дате рождения</Link>.
              </p>
            ) : null}
            <p className="text-xs text-muted mt-3">Бесплатная часть откроется сразу, без регистрации.</p>
          </div>

          {teaser && (
            <section id="teaser" className="mt-10 scroll-mt-24">
              <ScrollToResult key={`${date!.iso}|${name}`} id="teaser" when={!err} />
              <RazborGoal counter={counter} goal="child_teaser" />
              <div className="ornament mb-2">
                <h2 className="text-2xl">
                  Бесплатная часть{teaser.who ? ` · ${teaser.who}` : ""} · {teaser.date}
                </h2>
              </div>
              <p className="max-w-3xl text-sm text-muted mb-4">
                Ниже — бесплатная часть. Полный детский разбор из {CHILD_TOC.length} разделов стоит {price} ₽:{" "}
                <a href="#oplata" className="text-accent-text underline">перейти к оплате</a>
              </p>
              <RazborView sections={teaser.sections} toc={false} />
              <RazborLocked
                items={teaser.locked}
                label={`Ещё ${teaser.locked.length} разделов в полном разборе`}
                cta={ready ? { href: "#oplata", label: `Открыть полный разбор — ${price} ₽` } : undefined}
              />
              {ready ? <RazborStickyCta price={price} from="teaser" label="Открыть детский разбор" counter={counter} /> : null}
            </section>
          )}

          <section className="mt-8 max-w-3xl">
            <h2 className="h2">Что откроется бесплатно, а что — в полном детском разборе</h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-sunk">
                    <th className="px-4 py-3 font-medium">Раздел</th>
                    <th className="px-4 py-3 font-medium">Бесплатная часть</th>
                    <th className="px-4 py-3 font-medium">Полный разбор ({price} ₽)</th>
                  </tr>
                </thead>
                <tbody>
                  {CHILD_COMPARE_ROWS.map((row) => (
                    <tr key={row.aspect} className="border-b border-border last:border-b-0">
                      <td className="px-4 py-3 font-medium">{row.aspect}</td>
                      <td className="px-4 py-3 text-muted">{row.free}</td>
                      <td className="px-4 py-3">{row.full}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="oplata" className="mt-6 max-w-3xl scroll-mt-24">
            <div className="card p-6 frame-gold">
              {teaser && date ? (
                <p className="mb-4 rounded-lg border border-accent/40 bg-sunk px-4 py-2.5 text-sm">
                  Документ для {teaser.date}{teaser.who ? ` · ${teaser.who}` : ""} готов к открытию сразу после оплаты.
                </p>
              ) : null}
              <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,1fr)_17rem] md:items-start">
                <div className="min-w-0">
                  <p className="mono">Полный детский разбор</p>
                  <p className="display text-4xl mt-2">{price} ₽</p>
                  <p className="text-sm text-muted mt-2">Страница с разбором по ссылке сразу после оплаты, копия ссылки и чек — на e-mail. Разбор можно сохранить в PDF.</p>
                  <ul className="mt-4 grid gap-1.5 text-sm">
                    <li>{CHILD_TOC.length} разделов · характер, поддержка, занятия, возраст и пять советов родителю</li>
                    <li>
                      Не открылся разбор — вернём деньги. <Link href="/vozvrat" className="text-accent-text underline">Условия возврата</Link>
                    </li>
                    <li>
                      <Link href={PRIMER} className="text-accent-text underline">Посмотреть пример детского разбора</Link>
                    </li>
                  </ul>
                  <ul className="mt-4 grid gap-1 rounded-lg border border-border bg-sunk px-4 py-3 text-xs text-muted">
                    {RAZBOR_TRUST_ITEMS.map((item) => (
                      <li key={item.text}>
                        ✓ {item.text}
                        {item.href && item.linkLabel ? (
                          <>
                            {" · "}
                            <Link href={item.href} className="text-accent-text underline">
                              {item.linkLabel}
                            </Link>
                          </>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
                <RazborPreview kind="child" href={PRIMER} className="max-md:order-first" />
              </div>

              <PayError text={err ? ERRORS[err] : undefined} />
              {err === "pay" && (
                <PayError text={`Оплата временно недоступна. Попробуй чуть позже${contactEmail ? ` или напиши нам: ${contactEmail}` : " или напиши нам — мы поможем"}.`} />
              )}

              {!ready ? (
                <p className="mt-4 text-sm">Оплата детского разбора скоро откроется — тексты дописываются. Бесплатная часть уже работает.</p>
              ) : teaser && date ? (
                <RazborCheckoutForm counter={counter} goal="child_checkout_click" draft={{ key: "child", scope: date.iso, err }}>
                  <input type="hidden" name="product" value="child" />
                  <input type="hidden" name="date" value={date.iso} />
                  <label className="grid gap-1 text-sm mt-5 max-w-sm">
                    Имя ребёнка — будет в тексте разбора
                    <input type="text" name="name" maxLength={60} defaultValue={name} placeholder="Например, Маша" className="border border-line rounded-lg px-3 py-2 bg-surface min-w-0" />
                  </label>
                  <GiftModeFields counter={counter} product="child" today={todayMsk()} maxDate={todayMsk(GIFT_DAYS_MAX)} gift={one(sp.g) === "1"} err={err} />
                  <label className="grid gap-1 text-sm mt-4 max-w-sm">
                    Твой e-mail — пришлём сюда ссылку на разбор и чек
                    <input type="email" name="email" required autoComplete="email" maxLength={200} placeholder="you@example.ru" aria-invalid={err === "email" || undefined} className="border border-line rounded-lg px-3 py-2 bg-surface min-w-0" />
                  </label>
                  <PayTrustList />
                  <PayButtons price={price} />
                  <p className="text-xs text-muted mt-3 max-w-md">
                    Нажимая кнопку, ты принимаешь условия <Link href="/oferta" className="underline">оферты</Link>. Оплата через ЮKassa. Разбор носит развлекательный и ознакомительный характер.
                  </p>
                </RazborCheckoutForm>
              ) : (
                <p className="mt-4">
                  <a href="#forma" className="btn">Ввести дату рождения ребёнка</a>
                </p>
              )}
              <RazborWhoWrote className="lg:hidden" />
            </div>
          </section>

          <section className="mt-12 grid gap-8 lg:grid-cols-2 max-w-5xl">
            <div>
              <h2 className="text-2xl mb-3">Что внутри</h2>
              <ol className="grid gap-1.5 list-decimal pl-7 marker:text-muted">
                {CHILD_TOC.map((t) => (
                  <li key={t.id}>{t.title}</li>
                ))}
              </ol>
              <p className="mt-4">
                <Link href={PRIMER} className="text-accent-text underline">Посмотреть пример детского разбора</Link>
              </p>
            </div>
            <div>
              <h2 className="text-2xl mb-3">Как написан</h2>
              <p className="text-muted">
                Бережно и без ярлыков: без диагнозов, без «ребёнок обязан» и без сравнения с другими детьми. Числа подсказывают, на что обратить внимание, а решения всегда остаются за тобой.
              </p>
            </div>
          </section>

          <section className="prose mt-10">
            <h2>Бесплатные расчёты</h2>
            <p>
              Отдельные числа можно посчитать бесплатно: <Link href="/chislo-sudby">число судьбы</Link> и <Link href="/kvadrat-pifagora">квадрат Пифагора</Link>. Для взрослых есть <Link href="/razbor">разбор по дате рождения</Link>, для двоих — <Link href="/sovmestimost-razbor">совместимость пары</Link>.
            </p>
          </section>

          <p className="text-xs text-muted mt-8 max-w-2xl">
            Разбор носит развлекательный и ознакомительный характер и не является консультацией психолога, педагога или врача. Решения остаются за тобой.
          </p>

          <Faq items={FAQ} />
        </div>

        <RazborPriceAside
          title="Полный детский разбор"
          price={price}
          points={[
            `${CHILD_TOC.length} ${plural(CHILD_TOC.length, ["раздел", "раздела", "разделов"])} · характер, поддержка, занятия, возраст и пять советов родителю`,
            "Бесплатная часть откроется сразу, без регистрации.",
            <Link key="primer" href={PRIMER} className="text-accent-text underline">Посмотреть пример детского разбора</Link>,
          ]}
          href={ready && teaser ? "#oplata" : "#forma"}
          cta={ready && teaser ? "Открыть детский разбор" : "Ввести дату рождения ребёнка"}
        />
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: CHILD.title,
          description: DESCRIPTION,
          image: SITE.url + "/logo-512.png",
          url: SITE.url + PATH,
          brand: { "@type": "Brand", name: SITE.name },
          offers: { "@type": "Offer", price: String(price), priceCurrency: "RUB", availability: ready ? "https://schema.org/InStock" : "https://schema.org/PreOrder", url: SITE.url + PATH },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Детский разбор по дате рождения — для родителя",
          description: DESCRIPTION,
          inLanguage: "ru",
          mainEntityOfPage: SITE.url + PATH,
          author: author ? authorJsonLd(author) : orgJsonLd(),
          publisher: orgJsonLd(),
        }}
      />
    </div>
  );
}
