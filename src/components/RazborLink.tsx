"use client";

import Link from "next/link";
import { reachGoal } from "@/components/MetrikaCounter";
import { cleanName, parseDate } from "@/lib/numerology";

/** Адрес лендинга разбора; /razbor принимает дату как ?d=ГГГГ-ММ-ДД и имя как &n=… и сразу показывает бесплатную часть (или #express-oplata для tier="express"). */
export function razborHref(date?: string, name?: string, from?: string, tier?: "express"): string {
  const d = parseDate(date);
  const clean = cleanName(name);
  if (tier === "express") {
    const params = new URLSearchParams();
    if (d) params.set("d", d.iso);
    if (clean) params.set("n", clean);
    params.set("tier", "express");
    if (from) params.set("from", from);
    return `/razbor?${params.toString()}#express-oplata`;
  }
  if (!d) return from ? `/razbor?from=${encodeURIComponent(from)}` : "/razbor";
  return `/razbor?d=${d.iso}${clean ? `&n=${encodeURIComponent(clean)}` : ""}${from ? `&from=${encodeURIComponent(from)}` : ""}#razbor-teaser`;
}

/** Вход в разбор: ссылка с целью «razbor_cta_click» и параметром from (откуда пришли). */
export default function RazborLink({
  from,
  date,
  name,
  keepFrom,
  tier,
  className,
  children,
}: {
  from: string;
  date?: string;
  name?: string;
  keepFrom?: boolean;
  tier?: "express";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={razborHref(date, name, keepFrom ? from : undefined, tier)} className={className} onClick={() => reachGoal("razbor_cta_click", { from })}>
      {children}
    </Link>
  );
}
