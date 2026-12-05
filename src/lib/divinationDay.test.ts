import { test } from "node:test";
import assert from "node:assert/strict";
import { getDivinationDaySummary } from "./divinationDay";

test("getDivinationDaySummary returns lunar day, phase, moon sign and retro planets", () => {
  const summary = getDivinationDaySummary("2026-11-26", new Date("2026-11-26T09:00:00Z"));
  assert.equal(summary.dateKey, "2026-11-26");
  assert.ok(summary.lunarDay >= 1 && summary.lunarDay <= 30);
  assert.ok(summary.phaseName.length > 0);
  assert.ok(summary.phaseEmoji.length > 0);
  assert.ok(summary.moonSignName.length > 0);
  assert.ok(summary.moonSignTitle.length > 0);
  assert.ok(Array.isArray(summary.retroPlanets));
});
