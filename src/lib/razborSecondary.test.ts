import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CHILD_COMPARE_ROWS,
  COMPAT_COMPARE_ROWS,
  RAZBOR_TRUST_ITEMS,
} from "./razborSecondary";

describe("razborSecondary", () => {
  it("COMPAT_COMPARE_ROWS has at least 5 complete rows", () => {
    assert.ok(COMPAT_COMPARE_ROWS.length >= 5);
    for (const row of COMPAT_COMPARE_ROWS) {
      assert.ok(row.aspect.trim().length > 0);
      assert.ok(row.free.trim().length > 0);
      assert.ok(row.full.trim().length > 0);
    }
  });

  it("CHILD_COMPARE_ROWS has at least 5 complete rows and respects child-guard", () => {
    assert.ok(CHILD_COMPARE_ROWS.length >= 5);
    for (const row of CHILD_COMPARE_ROWS) {
      assert.ok(row.aspect.trim().length > 0);
      assert.ok(row.free.trim().length > 0);
      assert.ok(row.full.trim().length > 0);
      const combined = `${row.aspect} ${row.free} ${row.full}`.toLowerCase();
      assert.ok(!combined.includes("149"), "child-guard: must not mention 149");
      assert.ok(!combined.includes("экспресс"), "child-guard: must not mention экспресс");
    }
  });

  it("RAZBOR_TRUST_ITEMS is non-empty", () => {
    assert.ok(RAZBOR_TRUST_ITEMS.length > 0);
    for (const item of RAZBOR_TRUST_ITEMS) {
      assert.ok(item.text.trim().length > 0);
    }
  });
});
