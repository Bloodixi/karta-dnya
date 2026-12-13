import RazborLink from "@/components/RazborLink";
import { formatDate, parseDate } from "@/lib/numerology";

/**
 * Спокойное приглашение к полному разбору (или экспресс-фокусу 2027 при tier="express").
 * from — метка страницы для цели «razbor_cta_click».
 * Если страница знает дату (ГГГГ-ММ-ДД) — подставляем её в ссылку и текст.
 * Компонент используется и внутри client-обёрток (Pythagoras, RazborDateScope), поэтому не импортирует серверные модули.
 */
export default function RazborCta({
  from,
  date,
  name,
  tier,
  keepFrom,
  price = 149,
  className = "mt-10",
}: {
  from: string;
  date?: string;
  name?: string;
  tier?: "express";
  keepFrom?: boolean;
  price?: number;
  className?: string;
}) {
  const parsed = parseDate(date);
  const dmy = parsed ? formatDate(parsed) : null;

  if (tier === "express") {
    return (
      <aside className={`card p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 border-accent/40 ${className}`}>
        <div className="flex-1">
          <p className="display text-xl">
            {dmy ? `Экспресс-фокус 2027 для ${dmy} — ${price} ₽` : `Экспресс-фокус 2027 по дате рождения — ${price} ₽`}
          </p>
          <p className="text-sm text-muted mt-1">
            {dmy
              ? `Дата ${dmy} уже подставлена, мини-разворот откроется сразу: главная энергия 2027 года, ключевая дата запуска, окно дела и денег, главный риск и 3 практических шага.`
              : "Связывает ваши числа с 2027 годом: главная энергия периода, ключевая дата запуска, окно дела и денег, главный риск и 3 практических шага без перегруза."}
          </p>
        </div>
        <RazborLink from={from} date={date} name={name} tier="express" keepFrom={keepFrom ?? true} className="btn self-start md:self-center whitespace-nowrap">
          {dmy ? `Открыть экспресс-план для ${dmy}` : `Экспресс-план 2027 — ${price} ₽`}
        </RazborLink>
      </aside>
    );
  }

  return (
    <aside className={`card p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 ${className}`}>
      <div className="flex-1">
        <p className="display text-xl">{dmy ? `Полный разбор по дате ${dmy}` : "Полный разбор по дате рождения"}</p>
        <p className="text-sm text-muted mt-1">
          {dmy
            ? `Бесплатная часть для ${dmy} откроется сразу, без повторного ввода даты — внутри число судьбы, квадрат Пифагора, личный год и 12 месяцев вперёд.`
            : "Число судьбы, квадрат Пифагора, личный год и двенадцать месяцев вперёд — одним связным текстом, который можно сохранить."}
        </p>
      </div>
      <RazborLink from={from} date={date} name={name} keepFrom={keepFrom} className="btn self-start md:self-center whitespace-nowrap">
        {dmy ? `Открыть разбор для ${dmy}` : "Бесплатная часть по твоей дате"}
      </RazborLink>
    </aside>
  );
}
