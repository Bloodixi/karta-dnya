import { retroStatus, mskDate } from "@/lib/astro/calendar";
import { dayInfo, LUNAR_DAYS, PHASES } from "@/lib/moon";
import { findMoonSign } from "@/lib/moonSigns";

const RETRO_BODIES = [
  { body: "mercury" as const, name: "Меркурий" },
  { body: "venus" as const, name: "Венера" },
  { body: "mars" as const, name: "Марс" },
];

export type RetroPlanetInfo = {
  body: "mercury" | "venus" | "mars";
  name: string;
  until: string | null;
};

export type DivinationDaySummary = {
  dateKey: string;
  lunarDay: number;
  lunarSymbol: string;
  lunarGood: string;
  lunarAvoid: string;
  phaseName: string;
  phaseEmoji: string;
  moonSignName: string;
  moonSignTitle: string;
  moonSignTip: string;
  retroPlanets: RetroPlanetInfo[];
};

export function getDivinationDaySummary(dateKey: string, now = new Date()): DivinationDaySummary {
  const info = dayInfo(dateKey);
  const phase = PHASES[info.phase];
  const lunar = LUNAR_DAYS[info.lunarDay];
  const moonSign = findMoonSign(info.sign.slug);

  const retroPlanets: RetroPlanetInfo[] = [];
  for (const item of RETRO_BODIES) {
    const status = retroStatus(item.body, now);
    if (status.retrograde) {
      retroPlanets.push({
        body: item.body,
        name: item.name,
        until: status.until ? mskDate(status.until) : null,
      });
    }
  }

  return {
    dateKey,
    lunarDay: info.lunarDay,
    lunarSymbol: lunar?.symbol ?? "",
    lunarGood: lunar?.good ?? "",
    lunarAvoid: lunar?.avoid ?? "",
    phaseName: phase.name,
    phaseEmoji: phase.emoji,
    moonSignName: info.sign.name,
    moonSignTitle: moonSign?.title ?? `Луна в знаке ${info.sign.name}`,
    moonSignTip: moonSign?.tip ?? "",
    retroPlanets,
  };
}
