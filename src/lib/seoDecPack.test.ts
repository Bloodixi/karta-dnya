import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { articlesFor } from "./article-links";
import { clockDescription, clockTitle, findClock } from "./clock";
import { getArticle } from "./content";
import type { SectionKey } from "./site";

const EXPANDED_ARTICLES: Array<{ section: SectionKey; slug: string; mustLink: string }> = [
  { section: "praktiki", slug: "praktika-blagodarnosti-dnevnik", mustLink: "/razbor?tier=express" },
  { section: "taro", slug: "arkan-vlyublennye-v-raskladah", mustLink: "/sovmestimost-razbor" },
  { section: "praktiki", slug: "novogodnie-i-svyatochnye-gadaniya", mustLink: "/razbor?tier=express" },
  { section: "praktiki", slug: "runy-v-lyubvi-i-otnosheniyah", mustLink: "/sovmestimost-razbor" },
  { section: "sonnik", slug: "k-chemu-snitsya-novaya-kvartira", mustLink: "/razbor?tier=express" },
  { section: "sonnik", slug: "k-chemu-snyatsya-bumazhnye-dengi", mustLink: "/razbor?tier=express" },
  { section: "numerologiya", slug: "lichnyy-god-2027-po-date-rozhdeniya", mustLink: "/razbor?tier=express" },
  { section: "praktiki", slug: "chakry-znachenie", mustLink: "/razbor?tier=express" },
  { section: "praktiki", slug: "hiromantiya-dlya-nachinayushchih", mustLink: "/razbor?tier=express" },
  { section: "astrologiya", slug: "planety-v-astrologii", mustLink: "/razbor?tier=express" },
];

test("expanded SEO articles meet length, title, FAQ and CTA link targets", async () => {
  for (const item of EXPANDED_ARTICLES) {
    const a = await getArticle(item.section, item.slug);
    assert.ok(a, `missing article ${item.section}/${item.slug}`);
    assert.ok(a.title.length <= 65, `title > 65 for ${item.slug}: ${a.title.length}`);
    assert.ok(a.faq.length >= 5, `faq < 5 for ${item.slug}: ${a.faq.length}`);
    const raw = fs.readFileSync(path.join(process.cwd(), "content/articles", item.section, `${item.slug}.md`), "utf8");
    const body = raw.split("---").slice(2).join("---");
    const words = body.match(/[А-Яа-яЁёA-Za-z0-9-]+/g) ?? [];
    assert.ok(words.length >= 1100, `words < 1100 for ${item.slug}: ${words.length}`);
    assert.ok(a.html.includes(item.mustLink), `missing ${item.mustLink} in ${item.slug}`);
  }
});

test("detskiy-goroskop links to /razbor-rebenka without adult /razbor?tier=express", async () => {
  const a = await getArticle("astrologiya", "detskiy-goroskop-po-date-rozhdeniya");
  assert.ok(a, "missing detskiy-goroskop-po-date-rozhdeniya");
  assert.ok(a.html.includes('href="/razbor-rebenka"'), "missing /razbor-rebenka link");
  assert.ok(a.html.includes('href="/razbor-rebenka/primer"'), "missing /razbor-rebenka/primer link");
  assert.ok(!a.html.includes("/razbor?tier=express"), "adult express link leaked into child article");
});

test("shungit and yantar have incoming article links and ArticleLinks entries", async () => {
  const money = await getArticle("kamni", "kamni-dlya-deneg");
  const ground = await getArticle("praktiki", "zazemlenie");
  const energy = await getArticle("praktiki", "energetika-cheloveka");
  assert.ok(money?.html.includes("/kamni/yantar") && money?.html.includes("/kamni/shungit"));
  assert.ok(ground?.html.includes("/kamni/shungit"));
  assert.ok(energy?.html.includes("/kamni/shungit") && energy?.html.includes("/kamni/yantar"));
  assert.ok(articlesFor("/kamni/shungit").length >= 2);
  assert.ok(articlesFor("/kamni/yantar").length >= 2);
});

test("23-45 clock entry passes title and description metadata limits", () => {
  const c = findClock("23-45");
  assert.ok(c, "missing 23-45 clock");
  const t = clockTitle(c);
  const titleStr = typeof t === "string" ? t : t.absolute;
  const desc = clockDescription(c);
  assert.ok(titleStr.length <= 60, `23-45 title too long: ${titleStr.length}`);
  assert.ok(desc.length >= 120 && desc.length <= 155, `23-45 desc out of range: ${desc.length}`);
});
