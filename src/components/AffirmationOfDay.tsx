import Link from "next/link";
import AffirmationActions from "@/components/AffirmationActions";
import { AFFIRM_PATH, affirmationOfDay } from "@/lib/affirmations";
import { formatDateRu, todayKey } from "@/lib/daily";

/** Крупная цитата «аффирмация дня»; серверный компонент с клиентскими кнопками. */
export default function AffirmationOfDay({ link = true }: { link?: boolean }) {
  const date = todayKey();
  const phrase = affirmationOfDay(date);
  return (
    <figure className="card p-6 md:p-10 text-center">
      <p className="chip">Аффирмация дня · {formatDateRu(date, { day: "numeric", month: "long" })}</p>
      <blockquote className="font-display text-2xl md:text-4xl leading-snug mt-5 max-w-3xl mx-auto">«{phrase}»</blockquote>
      <AffirmationActions phrase={phrase} />
      {link && (
        <figcaption className="mt-5 text-sm">
          <Link href={`${AFFIRM_PATH}/dnya`} className="text-accent underline">Подробнее об аффирмации дня →</Link>
        </figcaption>
      )}
    </figure>
  );
}
