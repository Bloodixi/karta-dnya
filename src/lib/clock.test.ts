import assert from "node:assert/strict";
import test from "node:test";
import { INDEXED_CLOCK_SLUGS, clockDescription, clockTitle, getClockNumbers, isClockIndexed } from "./clock";

test("clockTitle includes c.title.toLowerCase() and stays <= 60 chars", () => {
  const clocks = getClockNumbers();
  assert.ok(clocks.length > 0);
  for (const c of clocks) {
    const res = clockTitle(c);
    const title = typeof res === "string" ? res : res.absolute;
    assert.ok(title.length <= 60, `title too long (${title.length}) for ${c.time}: ${title}`);
    assert.ok(title.startsWith(`${c.time} на часах`), `missing time prefix for ${c.time}`);
    if (`${c.time} на часах: ${c.title.trim().toLowerCase()}`.length <= 60) {
      assert.ok(title.includes(c.title.trim().toLowerCase()), `missing meaning in title for ${c.time}: ${title}`);
    }
  }
});

test("clockDescription starts with c.short and stays <= 155 chars", () => {
  const clocks = getClockNumbers();
  for (const c of clocks) {
    const desc = clockDescription(c);
    const short = c.short.trim();
    assert.ok(desc.length <= 155, `desc too long (${desc.length}) for ${c.time}: ${desc}`);
    if (short.length <= 155) {
      assert.ok(desc.startsWith(short), `desc does not start with c.short for ${c.time}: ${desc}`);
    } else {
      assert.ok(short.startsWith(desc), `long c.short was not cleanly truncated for ${c.time}: ${desc}`);
    }
  }
});

test("isClockIndexed allows only 16 high-frequency clock slugs", () => {
  for (const slug of ["11-11", "23-45", "12-21"]) {
    assert.equal(isClockIndexed(slug), true, `expected ${slug} to be indexed`);
  }
  for (const slug of ["00-05", "06-06", "14-44"]) {
    assert.equal(isClockIndexed(slug), false, `expected ${slug} not to be indexed`);
  }
  assert.equal(INDEXED_CLOCK_SLUGS.size, 16);
  const allSlugs = new Set(getClockNumbers().map((c) => c.slug));
  for (const slug of INDEXED_CLOCK_SLUGS) {
    assert.ok(allSlugs.has(slug), `indexed slug ${slug} missing from getClockNumbers()`);
  }
});
