import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { getFinCodeDigits } from "./content";
import { financialCode } from "./numerology";
import { NUMEROLOGY_TOOLS } from "./site";
import { sitemapSection } from "./sitemap";

test("financialCode: вычисляет 4-значный код по дате рождения (включая сведение 11 и 22)", () => {
  const r1 = financialCode(14, 8, 1992);
  assert.equal(r1.code, "5837");
  assert.deepEqual(r1.digits, [5, 8, 3, 7]);
  assert.deepEqual(r1.repeated, []);
  assert.equal(r1.steps.length, 4);

  const r2 = financialCode(29, 11, 1984);
  assert.equal(r2.code, "2248");
  assert.deepEqual(r2.digits, [2, 2, 4, 8]);
  assert.deepEqual(r2.repeated, [2]);

  const r3 = financialCode(9, 9, 1999);
  assert.equal(r3.code, "9911");
  assert.deepEqual(r3.digits, [9, 9, 1, 1]);
  assert.deepEqual(r3.repeated, [9, 1]);
});

test("getFinCodeDigits: содержит 9 заполненных записей 1–9", () => {
  const list = getFinCodeDigits();
  assert.deepEqual(
    list.map((d) => d.number),
    [1, 2, 3, 4, 5, 6, 7, 8, 9],
  );
  for (const item of list) {
    assert.ok(item.archetype.length > 3);
    assert.ok(item.income.length > 10);
    assert.ok(item.strength.length > 10);
    assert.ok(item.watch.length > 10);
    assert.ok(item.resultRole.length > 10);
    assert.ok(item.advice.length > 10);
  }
});

test("/numerologiya/finansovyy-kod включён в навигацию, sitemap и содержит нужные маркеры", () => {
  assert.ok(NUMEROLOGY_TOOLS.some((t) => t.href === "/numerologiya/finansovyy-kod"));
  assert.ok(sitemapSection("numerologiya").some((e) => e.url.endsWith("/numerologiya/finansovyy-kod")));

  const pageSrc = fs.readFileSync(path.join(process.cwd(), "src/app/numerologiya/finansovyy-kod/page.tsx"), "utf8");
  assert.ok(pageSrc.includes('"@type": "WebApplication"'));
  assert.ok(pageSrc.includes('"@type": "Article"'));
  assert.ok(pageSrc.includes("<Faq"));
  assert.ok(pageSrc.includes("<RazborCta"));
  assert.ok(pageSrc.includes('tier="express"'));
  assert.ok(pageSrc.includes("<ScrollToResult"));
});
