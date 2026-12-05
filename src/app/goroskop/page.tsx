import type { Metadata } from "next";
import AuthorCard from "@/components/AuthorCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { horoscopeAuthor } from "@/lib/authors";
import PeriodNav from "@/components/PeriodNav";
import Link from "next/link";
import TelegramDaily from "@/components/TelegramDaily";
import Year2027Teaser from "@/components/Year2027";
import HoroscopeGrid from "@/components/HoroscopeGrid";
import DivinationDayBlock from "@/components/DivinationDayBlock";
import { allHoroscopes, formatDateRu, todayKey } from "@/lib/daily";
import { hubMeta } from "@/lib/horoscopeMeta";

export const revalidate = 1800;

export function generateMetadata(): Metadata {
  return { ...hubMeta("segodnya"), alternates: { canonical: "/goroskop" } };
}

export default function HoroscopePage() {
  const date = todayKey();
  const items = allHoroscopes("segodnya", date);
  const author = horoscopeAuthor();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/goroskop", label: "Гороскоп" }]} />
      <h1 className="text-3xl md:text-4xl font-semibold">Гороскоп на сегодня, {formatDateRu(date)}</h1>
      <p className="text-muted mt-2 max-w-2xl">Короткий прогноз для каждого знака: настроение дня, любовь, дела и один совет. Выберите знак, чтобы прочитать подробнее, или переключите период.</p>
      <div className="mt-4"><PeriodNav current="segodnya" /></div>
      <HoroscopeGrid items={items} period="segodnya" />
      <DivinationDayBlock date={date} className="mt-8" />
      <Year2027Teaser className="mt-8" />
      <p className="text-muted mt-6">Знак по году рождения — в <Link href="/kitayskiy-goroskop" className="underline">китайском гороскопе</Link>: двенадцать животных, пять стихий и символ 2027 года.</p>
      <TelegramDaily campaign="goroskop" text="Настроение знаков, карта дня и Луна — в 8:00 по Москве. Коротко и без рекламы." />
      {author && items.some((h) => h.source === "astro") && <AuthorCard author={author} note="гороскопы ведёт" className="mt-10" />}
    </div>
  );
}
