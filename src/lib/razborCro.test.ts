import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { razborHref } from "../components/RazborLink";
import { buildRazbor, buildTeaser } from "./razbor";
import { buildExpress, EXPRESS, expressPreviewSnippet } from "./razborExpress";
import { razborUpsellPath } from "./razborProducts";
import { resumePath } from "./razborResume";

test("resumePath: без from поведение прежнее, с from добавляет параметр", () => {
  const base = { product: undefined, date: "1990-05-17", name: "Анна", date2: undefined, name2: undefined, gift: undefined };
  assert.equal(resumePath(base), "/razbor?d=1990-05-17&n=%D0%90%D0%BD%D0%BD%D0%B0#oplata");
  assert.equal(resumePath(base, "resume"), "/razbor?d=1990-05-17&n=%D0%90%D0%BD%D0%BD%D0%B0&from=resume#oplata");

  const compat = { product: "compat" as const, date: "1990-05-17", name: "Анна", date2: "1988-02-03", name2: "Сергей", gift: undefined };
  assert.equal(
    resumePath(compat, "abandon"),
    "/sovmestimost-razbor?a=1990-05-17&b=1988-02-03&na=%D0%90%D0%BD%D0%BD%D0%B0&nb=%D0%A1%D0%B5%D1%80%D0%B3%D0%B5%D0%B9&from=abandon#oplata",
  );

  const cert = { product: "cert" as const, date: "", name: "", date2: undefined, name2: undefined, gift: { from: "Оля" } };
  assert.equal(resumePath(cert), "/razbor#oplata");
  assert.equal(resumePath(cert, "resume"), "/razbor?from=resume#oplata");

  const express = { product: "express" as const, date: "1990-05-17", name: "Анна", date2: undefined, name2: undefined, gift: undefined };
  assert.equal(resumePath(express, "abandon"), "/razbor?d=1990-05-17&n=%D0%90%D0%BD%D0%BD%D0%B0&tier=express&from=abandon#express-oplata");
  assert.equal(razborUpsellPath("1990-05-17", "Анна"), "/razbor?d=1990-05-17&n=%D0%90%D0%BD%D0%BD%D0%B0&from=oto_express#oplata");
});

test("razborHref: подставляет ?d=, &n= и #razbor-teaser при валидной дате", () => {
  assert.equal(razborHref(), "/razbor");
  assert.equal(razborHref("1800-01-01"), "/razbor");
  assert.equal(razborHref("1990-03-14"), "/razbor?d=1990-03-14#razbor-teaser");
  assert.equal(razborHref("1990-03-14", "  "), "/razbor?d=1990-03-14#razbor-teaser");
  assert.equal(razborHref("1990-03-14", "Анна 123!"), "/razbor?d=1990-03-14&n=%D0%90%D0%BD%D0%BD%D0%B0#razbor-teaser");
  assert.equal(razborHref(undefined, undefined, "itogi2026"), "/razbor?from=itogi2026");
  assert.equal(razborHref("1990-03-14", "Анна", "itogi2026"), "/razbor?d=1990-03-14&n=%D0%90%D0%BD%D0%BD%D0%B0&from=itogi2026#razbor-teaser");
  assert.equal(razborHref("1992-08-14", undefined, "finansovyy-kod", "express"), "/razbor?d=1992-08-14&tier=express&from=finansovyy-kod#express-oplata");
  assert.equal(razborHref(undefined, undefined, "finansovyy-kod", "express"), "/razbor?tier=express&from=finansovyy-kod#express-oplata");
  assert.equal(razborHref("1992-08-14", "Анна", undefined, "express"), "/razbor?d=1992-08-14&n=%D0%90%D0%BD%D0%BD%D0%B0&tier=express#express-oplata");
  assert.equal(razborHref(undefined, undefined, undefined, "express"), "/razbor?tier=express#express-oplata");
});

test("buildTeaser: раздел «Личный год» показывает весь первый абзац без обрезки", () => {
  const input = { d: 14, m: 3, y: 1990, yr: 2026, mo: 11 };
  const fullGod = buildRazbor(input).sections.find((s) => s.id === "god")!;
  const fullFirst = fullGod.blocks.find((b) => b.kind === "p");
  const teaserGod = buildTeaser(input).sections.find((s) => s.id === "god")!;
  assert.ok(fullFirst && fullFirst.kind === "p");
  assert.deepEqual(teaserGod.blocks, [fullFirst]);
});

test("buildExpress и expressPreviewSnippet: трипвайер 149 ₽ содержит код, энергию, дату, риск и 3 шага", () => {
  assert.equal(EXPRESS.price, 149);
  const input = { d: 14, m: 3, y: 1992, name: "Мария", yr: 2026, mo: 12, v: 1 };
  const doc = buildExpress(input);
  assert.equal(doc.who, "Мария");
  assert.equal(doc.date, "14.03.1992");
  assert.deepEqual(
    doc.sections.map((s) => s.id),
    ["chisla", "energiya", "data", "risk", "shagi", "cheklist"],
  );
  const shagi = doc.sections.find((s) => s.id === "shagi")!;
  const listBlock = shagi.blocks.find((b) => b.kind === "list");
  assert.ok(listBlock && listBlock.kind === "list" && listBlock.items.length === 3);

  const snip = expressPreviewSnippet(input);
  assert.equal(snip.yearNumber, 1);
  assert.ok(snip.keyDate.includes("декабря 2026"));
  assert.ok(snip.energy.length > 20);
  assert.ok(snip.risk.length > 20);
  assert.ok(snip.step1.length > 20);
});

test("CRO #baeb772c: сохранение tier=express, мобильный ATF /razbor и мосты на 5 калькуляторах", () => {
  const root = process.cwd();
  const razborPage = readFileSync(resolve(root, "src/app/razbor/page.tsx"), "utf8");
  assert.match(razborPage, /<input type="hidden" name="tier" value="express" \/>/);
  assert.match(razborPage, /id=\{expressErr \? "express-oplata" : "razbor-teaser"\}/);
  assert.match(razborPage, /to=\{expressErr \? "express-oplata" : "oplata"\}/);
  assert.doesNotMatch(razborPage, /<RazborPreview[^>]*kind="express"[^>]*max-md:order-first/);
  assert.match(razborPage, /<PayButtons price=\{PRODUCTS\.express\.price\} counter=\{counter\} \/>/);
  assert.match(razborPage, /Оплата через ЮKassa \(СБП или карта\)\. Разовый платёж без подписок\./);

  const razborClient = readFileSync(resolve(root, "src/components/RazborClient.tsx"), "utf8");
  assert.match(razborClient, /checkout_method_click/);
  assert.match(razborClient, /method:\s*"sbp"/);
  assert.match(razborClient, /method:\s*"card"/);

  for (const rel of [
    "src/app/numerologiya/lichnyy-god/page.tsx",
    "src/app/numerologiya/po-date-rozhdeniya/page.tsx",
    "src/app/matrica-sudby/page.tsx",
    "src/app/karta-dnya/page.tsx",
    "src/app/taro/da-net/page.tsx",
  ]) {
    const src = readFileSync(resolve(root, rel), "utf8");
    assert.match(src, /<RazborCta[^>]*tier="express"/, `Ожидался tier="express" в ${rel}`);
  }
});
