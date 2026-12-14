import assert from "node:assert/strict";
import test from "node:test";
import { EXPRESS } from "./razborExpress";
import { buildRazborAggregateOffer, buildRazborOfferRows } from "./razborOffer";
import { PRODUCTS } from "./razborProducts";

test("buildRazborOfferRows возвращает 6 форматов с актуальными ценами из PRODUCTS", () => {
  const rows = buildRazborOfferRows();
  assert.equal(rows.length, 6);

  const byProduct = new Map(rows.map((r) => [r.product, r]));
  assert.equal(byProduct.get("express")?.price, PRODUCTS.express.price);
  assert.equal(byProduct.get("razbor")?.price, PRODUCTS.razbor.price);
  assert.equal(byProduct.get("compat")?.price, PRODUCTS.compat.price);
  assert.equal(byProduct.get("pack")?.price, PRODUCTS.pack.price);
  assert.equal(byProduct.get("child")?.price, PRODUCTS.child.price);
  assert.equal(byProduct.get("cert")?.price, PRODUCTS.cert.price);

  assert.equal(byProduct.get("express")?.href, "#express-oplata");
  assert.equal(byProduct.get("compat")?.href, PRODUCTS.compat.path);
  assert.equal(byProduct.get("child")?.href, PRODUCTS.child.path);
});

test("buildRazborAggregateOffer формирует корректный AggregateOffer с lowPrice, highPrice и 3 offers", () => {
  const agg = buildRazborAggregateOffer("https://karta-dnya.ru");
  assert.equal(agg["@type"], "AggregateOffer");
  assert.equal(agg.lowPrice, String(EXPRESS.price));
  assert.equal(agg.highPrice, String(PRODUCTS.pack.price));
  assert.equal(agg.priceCurrency, "RUB");
  assert.equal(agg.offerCount, 3);
  assert.equal(agg.offers.length, 3);
  assert.deepEqual(
    agg.offers.map((o) => o.price),
    [String(EXPRESS.price), String(PRODUCTS.razbor.price), String(PRODUCTS.pack.price)],
  );
  assert.equal(agg.offers[0].url, "https://karta-dnya.ru/razbor#express-oplata");
});
