import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getTreeDatesDec2026, TREE_FAQ_2026 } from "./lunarTree2027";

describe("lunarTree2027", () => {
  it("returns exactly 15 dates from 2026-12-16 to 2026-12-30", () => {
    const dates = getTreeDatesDec2026();
    assert.equal(dates.length, 15);
    assert.equal(dates[0].date, "2026-12-16");
    assert.equal(dates[dates.length - 1].date, "2026-12-30");
  });

  it("has valid lunarDay in range 1..30 for every entry", () => {
    const dates = getTreeDatesDec2026();
    for (const entry of dates) {
      assert.ok(entry.lunarDay >= 1 && entry.lunarDay <= 30, `Invalid lunarDay: ${entry.lunarDay}`);
      assert.ok(entry.label.length > 0);
      assert.ok(entry.phaseName.length > 0);
      assert.ok(entry.signName.length > 0);
      assert.ok(entry.reason.length > 0);
    }
  });

  it("includes at least 5 best dates", () => {
    const dates = getTreeDatesDec2026();
    const bestCount = dates.filter((d) => d.verdict === "best").length;
    assert.ok(bestCount >= 5, `Expected >= 5 best dates, got ${bestCount}`);
  });

  it("exports non-empty TREE_FAQ_2026", () => {
    assert.equal(TREE_FAQ_2026.length, 3);
    for (const item of TREE_FAQ_2026) {
      assert.ok(item.q.trim().length > 0);
      assert.ok(item.a.trim().length > 0);
    }
  });
});
