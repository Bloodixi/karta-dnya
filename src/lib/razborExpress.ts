/**
 * Платный трипвайер «Экспресс-фокус 2027 по дате рождения» (Action Playbook):
 * главная энергия периода, ключевая дата и окна, главный риск и 3 практических шага.
 * Детерминированно: одна и та же дата и месяц расчёта дают один и тот же текст.
 */
import { readJsonData } from "./content";
import { birthdayNumber, destinyNumber, personalMonth, personalYear, reduceSimple, toCore } from "./numerology";
import { pythagoras } from "./pythagoras";
import { ageAt, envPrice, pinnacles, type RazborDoc, type RazborInput, type Section } from "./razbor";

export const EXPRESS = {
  title: "Экспресс-фокус 2027 по дате рождения",
  short: "Экспресс-фокус 2027",
  price: envPrice(process.env.EXPRESS_PRICE, 149),
};

export const EXPRESS_VERSION = 1;

export const EXPRESS_TOC: { id: string; title: string }[] = [
  { id: "chisla", title: "Твой код на 2027 год" },
  { id: "energiya", title: "Главная энергия периода" },
  { id: "data", title: "Ключевая дата и сильные окна" },
  { id: "risk", title: "Главный риск и ловушка" },
  { id: "shagi", title: "3 практических шага" },
  { id: "cheklist", title: "Короткий чек-лист" },
];

type Destiny = { title: string; essence: string; strengths: string; shadows: string; calling: string };
type DestinyLife = { love: string; work: string; advice: string[]; pairNote: string };
type PyCell = { title: string };
type Year = { title: string; theme: string; advice: string };
type Advice = { cell: Record<string, string[]>; year: Record<string, string[]>; period: Record<string, string[]> };
type Focus2027 = { number: number; title: string; text: string };
type MonthCat = "start" | "plan" | "bonds" | "show" | "work" | "change" | "rest";

const MONTHS_NOM = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (i: RazborInput) => `${pad(i.d)}.${pad(i.m)}.${i.y}`;
const firstPara = (text: string | undefined) =>
  (text ?? "")
    .split(/\n{2,}/)
    .map((t) => t.trim())
    .find(Boolean) ?? "";

const firstSentences = (text: string, n: number) =>
  (text.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+(?:\s|$)/g) ?? [text.trim()]).slice(0, n).join(" ").trim();

function bank() {
  return {
    focus2027: readJsonData<Focus2027[]>("numerology-2027.json", []),
    destiny: readJsonData<Record<string, Destiny>>("razbor/destiny.json", {}),
    life: readJsonData<Record<string, DestinyLife>>("razbor/destiny-life.json", {}),
    py: readJsonData<Record<string, PyCell>>("razbor/pythagoras.json", {}),
    year: readJsonData<Record<string, Year>>("razbor/year.json", {}),
    yearLate: readJsonData<Record<string, { rest: string; bridge: string }>>("razbor/year-late.json", {}),
    svodYear: readJsonData<Record<string, string>>("razbor/svod-year.json", {}),
    pair: readJsonData<Record<string, string>>("razbor/pair.json", {}),
    monthYear: readJsonData<Record<string, string>>("razbor/month-year.json", {}),
    monthCat: readJsonData<Record<string, MonthCat>>("razbor/month-cat.json", {}),
    advice: readJsonData<Advice | null>("razbor/advice.json", null),
  };
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function findPersonalDay(py: number, month: number, year: number, target: number, minDay = 5): number {
  const max = daysInMonth(year, month);
  for (let d = minDay; d <= max; d++) {
    const val = reduceSimple(reduceSimple(py) + reduceSimple(month) + reduceSimple(d));
    if (val === target) return d;
  }
  return Math.min(max, minDay);
}

function squareFocus(counts: Record<number, number>) {
  const max = Math.max(...DIGITS.map((d) => counts[d]));
  return {
    strong: DIGITS.find((d) => counts[d] === max)!,
    weak: DIGITS.filter((d) => !counts[d])[0] ?? null,
  };
}

function monthCatFallback(pm: number): MonthCat {
  if (pm === 1) return "start";
  if (pm === 2 || pm === 6) return "bonds";
  if (pm === 3) return "show";
  if (pm === 4 || pm === 8) return "work";
  if (pm === 5) return "change";
  return "rest";
}

function upcomingWindows(i: RazborInput, pyCur: number, pyNext: number, monthCat: Record<string, MonthCat>) {
  const items: { label: string; pm: number; py: number; cat: MonthCat }[] = [];
  for (let k = 0; k < 12; k++) {
    const mIdx = (i.mo - 1 + k) % 12;
    const year = i.yr + Math.floor((i.mo - 1 + k) / 12);
    const py = year === i.yr ? pyCur : pyNext;
    const pm = personalMonth(py, mIdx + 1);
    const cat = monthCat[`${py}.${pm}`] ?? monthCatFallback(pm);
    items.push({ label: `${MONTHS_NOM[mIdx]} ${year}`, pm, py, cat });
  }
  const startWin = items.find((x) => x.cat === "start" || x.cat === "show") ?? items[0];
  const workWin = items.find((x) => x !== startWin && (x.cat === "work" || x.cat === "bonds")) ?? items[1];
  const restWin = items.find((x) => x !== startWin && x !== workWin && (x.cat === "rest" || x.cat === "plan")) ?? items[2];
  return { startWin, workWin, restWin };
}

/** Короткий фрагмент для мини-разворота до оплаты на /razbor. */
export function expressPreviewSnippet(i: RazborInput): {
  yearNumber: number;
  yearTitle: string;
  keyDate: string;
  energy: string;
  risk: string;
  step1: string;
} {
  const targetYear = i.yr < 2027 ? 2027 : i.yr;
  const b = bank();
  const destiny = destinyNumber(i.d, i.m, i.y);
  const pyCur = personalYear(i.d, i.m, i.yr);
  const pyTarget = personalYear(i.d, i.m, targetYear);
  const f2027 = b.focus2027.find((x) => x.number === pyTarget.number);
  const yrTarget = b.year[String(pyTarget.number)];
  const dz = b.destiny[String(destiny.number)];
  const life = b.life[String(destiny.number)];
  const anchorDay = findPersonalDay(pyCur.number, i.mo, i.yr, 1, 5);
  const keyDate = `${anchorDay} ${MONTHS_GEN[i.mo - 1]} ${i.yr}`;
  const energyText = targetYear === 2027 && f2027 ? f2027.text : firstPara(yrTarget?.theme);
  const shadow = firstPara(dz?.shadows);
  const step1 = life?.advice?.[0] ?? b.advice?.year[String(pyTarget.number)]?.[0] ?? "";
  return {
    yearNumber: pyTarget.number,
    yearTitle: (targetYear === 2027 && f2027?.title) || yrTarget?.title || `Личный год ${pyTarget.number}`,
    keyDate,
    energy: firstSentences(energyText, 2),
    risk: firstSentences(shadow, 2),
    step1: firstSentences(step1, 2),
  };
}

export function buildExpress(i: RazborInput): RazborDoc {
  const b = bank();
  const targetYear = i.yr < 2027 ? 2027 : i.yr;
  const destiny = destinyNumber(i.d, i.m, i.y);
  const birthday = birthdayNumber(i.d);
  const pyCur = personalYear(i.d, i.m, i.yr);
  const pyTarget = personalYear(i.d, i.m, targetYear);
  const sq = pythagoras(i.d, i.m, i.y);
  const { strong, weak } = squareFocus(sq.counts);
  const key = String(destiny.number);
  const dz = b.destiny[key];
  const life = b.life[key];
  const yrCur = b.year[String(pyCur.number)];
  const yrTarget = b.year[String(pyTarget.number)];
  const f2027 = b.focus2027.find((x) => x.number === pyTarget.number);
  const late = i.yr < targetYear && i.mo >= 7 ? b.yearLate[String(pyCur.number)] : undefined;
  const svodTarget = b.svodYear[`${key}.${pyTarget.number}`];

  // Ключевые даты: день чистого старта (личный день = 1) в текущем месяце и день резонанса с числом судьбы в январе targetYear
  const coreDestiny = reduceSimple(toCore(destiny.number));
  const coreBirthday = reduceSimple(toCore(birthday.number));
  const anchorDay = findPersonalDay(pyCur.number, i.mo, i.yr, 1, 5);
  const anchorDate = `${anchorDay} ${MONTHS_GEN[i.mo - 1]} ${i.yr}`;
  const resMonth = i.yr < targetYear ? 1 : i.mo === 12 ? 1 : i.mo + 1;
  const resYear = i.yr < targetYear ? targetYear : i.mo === 12 ? i.yr + 1 : i.yr;
  const resPy = resYear === i.yr ? pyCur.number : pyTarget.number;
  const resDay = findPersonalDay(resPy, resMonth, resYear, coreDestiny, 3);
  const resDate = `${resDay} ${MONTHS_GEN[resMonth - 1]} ${resYear}`;

  const { startWin, workWin, restWin } = upcomingWindows(i, pyCur.number, pyTarget.number, b.monthCat);

  const [pa, pc] = [coreDestiny, coreBirthday].sort((x, y) => x - y);
  const innerTension = b.pair[`${pa}.${pc}`];
  const age = ageAt(i);
  const pins = pinnacles(i.d, i.m, i.y, destiny.number);
  const curPin = pins.list.find((p) => p.to === null || age < p.to);

  // 3 конкретных практических шага: под 2027 год, под сильную ячейку квадрата, под число судьбы / период
  const rawSteps = [
    b.advice?.year[String(pyTarget.number)]?.[0],
    b.advice?.cell[String(strong)]?.[0],
    life?.advice?.[0],
    age >= 0 && curPin ? b.advice?.period[String(curPin.number)]?.[0] : undefined,
    life?.advice?.[1],
  ];
  const steps: string[] = [];
  for (const s of rawSteps) {
    if (s && !steps.includes(s) && steps.length < 3) steps.push(s);
  }

  const strongTitle = b.py[String(strong)]?.title ?? `Ячейка ${strong}`;
  const weakTitle = weak ? b.py[String(weak)]?.title : null;
  const energyHeading = targetYear === 2027 && f2027 ? `${pyTarget.number} — ${f2027.title}` : `${pyTarget.number} — ${yrTarget?.title ?? ""}`;

  const sections: Section[] = [
    {
      id: "chisla",
      title: "Твой код на 2027 год",
      blocks: [
        {
          kind: "facts",
          items: [
            { label: "Число судьбы", value: String(destiny.number), hint: dz?.title },
            { label: `Личный год ${targetYear}`, value: String(pyTarget.number), hint: f2027?.title ?? yrTarget?.title },
            ...(i.yr < targetYear
              ? [{ label: `Переход (${MONTHS_NOM[i.mo - 1]} ${i.yr})`, value: String(pyCur.number), hint: yrCur?.title }]
              : [{ label: "День рождения", value: String(birthday.number), hint: `${i.d}-е число` }]),
            { label: "Главная опора", value: String(strong), hint: strongTitle },
          ],
        },
        {
          kind: "p",
          text: `${i.name ? `**${i.name}, ${fmt(i)}.** ` : `**${fmt(i)}.** `}Этот экспресс-план собирает ключевые ориентиры перехода к ${targetYear} году: главную энергию, опорную дату, основной риск и три практических шага без перегруза деталями.`,
        },
      ],
    },
    {
      id: "energiya",
      title: `Главная энергия: ${energyHeading}`,
      blocks: [
        ...(targetYear === 2027 && f2027 ? [{ kind: "p" as const, text: f2027.text }] : []),
        ...(yrTarget?.theme ? [{ kind: "p" as const, text: firstPara(yrTarget.theme) }] : []),
        ...(svodTarget ? [{ kind: "p" as const, text: `**Как это ложится на твоё число судьбы (${destiny.number}).** ${svodTarget}` }] : []),
        ...(late ? [{ kind: "p" as const, text: `**Как закрыть ${i.yr} год без хвостов.** ${late.bridge}` }] : []),
      ],
    },
    {
      id: "data",
      title: "Ключевая дата и 3 сильных окна",
      blocks: [
        {
          kind: "p",
          text: `**Главная дата запуска — ${anchorDate}.** В этот день сумма твоего личного года (${pyCur.number}), месяца (${i.mo}) и числа дня даёт единицу — лучший момент, чтобы зафиксировать одно главное решение или сделать первый шаг без откладывания.`,
        },
        {
          kind: "p",
          text: `**Дата личного резонанса — ${resDate}.** Здесь личный день совпадает с твоим базовым числом судьбы (${coreDestiny}): проще договариваться, опираться на интуицию и принимать решения, которые держатся долго.`,
        },
        {
          kind: "list",
          items: [
            `**Окно старта и заметности — ${startWin.label} (личный месяц ${startWin.pm}):** ${firstSentences(b.monthYear[`${startWin.py}.${startWin.pm}`] ?? "", 2)}`,
            `**Окно дела и денег — ${workWin.label} (личный месяц ${workWin.pm}):** ${firstSentences(b.monthYear[`${workWin.py}.${workWin.pm}`] ?? "", 2)}`,
            `**Окно паузы и проверки — ${restWin.label} (личный месяц ${restWin.pm}):** ${firstSentences(b.monthYear[`${restWin.py}.${restWin.pm}`] ?? "", 2)}`,
          ],
        },
      ],
    },
    {
      id: "risk",
      title: "Главный риск и ловушка",
      blocks: [
        ...(dz?.shadows ? [{ kind: "p" as const, text: `**Где теряется энергия числа ${destiny.number}.** ${firstPara(dz.shadows)}` }] : []),
        ...(innerTension ? [{ kind: "p" as const, text: `**Внутренний спор чисел.** ${innerTension}` }] : []),
        ...(yrTarget?.advice ? [{ kind: "p" as const, text: `**Предупреждение ${targetYear} года.** ${yrTarget.advice}` }] : []),
        ...(weakTitle ? [{ kind: "p" as const, text: `**Зона внимания по квадрату Пифагора:** в дате не заполнена ячейка «${weakTitle.toLowerCase()}» — здесь не стоит действовать на автомате, лучше опираться на проверенные договорённости и режим.` }] : []),
      ],
    },
    {
      id: "shagi",
      title: "3 практических шага",
      blocks: [
        { kind: "list", items: steps },
        ...(life?.pairNote ? [{ kind: "p" as const, text: `**В опоре с людьми.** ${life.pairNote}` }] : []),
      ],
    },
    {
      id: "cheklist",
      title: "Короткий чек-лист на период",
      blocks: [
        {
          kind: "list",
          items: [
            `**Главная точка входа:** ${anchorDate} (запустить один приоритет) и ${resDate} (принять или закрепить важное решение).`,
            `**Сильная опора:** ${strongTitle.toLowerCase()} — именно на это качество опирайся в переговорах и планировании.`,
            `**Что притормозить:** в ${restWin.label} не форсируй крупные обязательства — используй это время для проверки деталей.`,
            `**Ориентир года ${targetYear}:** личный год ${pyTarget.number} («${f2027?.title ?? yrTarget?.title ?? ""}»).`,
          ],
        },
      ],
    },
  ];

  return { title: EXPRESS.title, who: i.name ? i.name : "", date: fmt(i), sections };
}
