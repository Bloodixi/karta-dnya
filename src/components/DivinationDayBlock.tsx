import Link from "next/link";
import { todayKey } from "@/lib/daily";
import { getDivinationDaySummary } from "@/lib/divinationDay";

type Props = {
  date?: string;
  className?: string;
};

export default function DivinationDayBlock({ date = todayKey(), className = "" }: Props) {
  const summary = getDivinationDaySummary(date);

  const retroText =
    summary.retroPlanets.length > 0
      ? summary.retroPlanets
          .map((p) => (p.until ? `${p.name} (до ${p.until})` : p.name))
          .join(", ")
      : "нет (Меркурий, Венера, Марс директны)";

  return (
    <section
      aria-label="Какой сегодня день для гадания и дел"
      className={`card p-5 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold">Какой сегодня день для гадания и дел</h2>
        <Link
          href="/taro/kogda-mozhno-gadat-po-lunnomu-kalendaryu"
          className="text-sm underline text-accent-text hover:opacity-80"
        >
          Когда лучше гадать по лунному календарю →
        </Link>
      </div>

      <dl className="mt-3 grid gap-3 sm:grid-cols-3 text-sm">
        <div>
          <dt className="mono text-xs text-muted">Лунный день и фаза</dt>
          <dd className="mt-1 font-medium">
            {summary.phaseEmoji} {summary.lunarDay}-й лунный день ({summary.lunarSymbol}) · {summary.phaseName}
          </dd>
        </div>
        <div>
          <dt className="mono text-xs text-muted">Знак Луны</dt>
          <dd className="mt-1 font-medium">{summary.moonSignTitle}</dd>
        </div>
        <div>
          <dt className="mono text-xs text-muted">Ретро-планеты</dt>
          <dd className="mt-1 font-medium">{retroText}</dd>
        </div>
      </dl>

      {(summary.lunarGood || summary.moonSignTip) && (
        <p className="mt-3 text-sm text-muted">
          {summary.lunarGood ? `Для дел и раскладов: ${summary.lunarGood}. ` : ""}
          {summary.moonSignTip}
        </p>
      )}
    </section>
  );
}
