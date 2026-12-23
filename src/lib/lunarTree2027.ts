import { dayInfo, PHASES, type PhaseKey } from "./moon";

export type TreeVerdict = "best" | "good" | "avoid";

export interface TreeDateEntry {
  date: string;
  label: string;
  lunarDay: number;
  phaseName: string;
  signName: string;
  verdict: TreeVerdict;
  reason: string;
}

const TENSE_LUNAR_DAYS = new Set([9, 15, 19, 23, 29]);
const WAXING_PHASES = new Set<PhaseKey>(["waxing-crescent", "first-quarter", "waxing-gibbous"]);

const RU_MONTHS_GEN = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

function formatShortRu(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${RU_MONTHS_GEN[m - 1]}`;
}

function classifyDay(date: string, lunarDay: number, phase: PhaseKey): { verdict: TreeVerdict; reason: string } {
  if (lunarDay === 29 || phase === "new") {
    return {
      verdict: "avoid",
      reason: "Новолуние и 29-й лунный день лучше посвятить тихой подготовке дома, а не установке ёлки.",
    };
  }
  if (TENSE_LUNAR_DAYS.has(lunarDay)) {
    return {
      verdict: "avoid",
      reason: `${lunarDay}-й лунный день традиционно считается напряжённым — украшение ёлки лучше перенести.`,
    };
  }
  if (WAXING_PHASES.has(phase)) {
    return {
      verdict: "best",
      reason: date >= "2026-12-21"
        ? "Растущая Луна после зимнего солнцестояния — удачное время для обновления и праздничного настроя."
        : "Растущая Луна поддерживает спокойную подготовку к празднику и украшение дома.",
    };
  }
  return {
    verdict: "good",
    reason: "Подходит для разбора игрушек, наведения уюта и неспешной установки ёлки.",
  };
}

/** Возвращает 15 дат с 2026-12-16 по 2026-12-30 с реальными лунными данными. */
export function getTreeDatesDec2026(): TreeDateEntry[] {
  const entries: TreeDateEntry[] = [];
  for (let day = 16; day <= 30; day++) {
    const date = `2026-12-${String(day).padStart(2, "0")}`;
    const info = dayInfo(date);
    const { verdict, reason } = classifyDay(date, info.lunarDay, info.phase);
    entries.push({
      date,
      label: formatShortRu(date),
      lunarDay: info.lunarDay,
      phaseName: PHASES[info.phase].name,
      signName: info.sign.name,
      verdict,
      reason,
    });
  }
  return entries;
}

export const TREE_FAQ_2026: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: "Когда лучше ставить ёлку в декабре 2026 года по лунному календарю?",
    a: "Наиболее удачными считаются дни растущей Луны после зимнего солнцестояния (с 21 по 30 декабря), за исключением напряжённых лунных дней (9, 15, 19, 23 и 29-го).",
  },
  {
    q: "Можно ли наряжать ёлку на убывающей Луне или в новолуние?",
    a: "На убывающей Луне удобно разбирать украшения и готовить место, а в день новолуния и 29-й лунный день установку ёлки обычно откладывают на пару дней вперёд.",
  },
  {
    q: "Что делать, если удобный день для ёлки выпадает на неблагоприятную дату?",
    a: "Лунный календарь — это ориентир для настроения и ритма, а не строгое правило: если время есть только в конкретный выходной, ставьте ёлку спокойно, без суеты.",
  },
];
