import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getSvyatkiDates2027,
  SVYATKI_FAQ_2027,
  SVYATKI_KEY_DAYS_2027,
} from "./svyatki2027";

describe("svyatki2027", () => {
  it("returns 14 dates from 2027-01-06 to 2027-01-19", () => {
    const dates = getSvyatkiDates2027();
    assert.equal(dates.length, 14);
    assert.equal(dates[0].date, "2027-01-06");
    assert.equal(dates[dates.length - 1].date, "2027-01-19");
  });

  it("populates valid lunar data and descriptions for every day", () => {
    const dates = getSvyatkiDates2027();
    for (const entry of dates) {
      assert.ok(entry.lunarDay >= 1 && entry.lunarDay <= 30, `Invalid lunarDay: ${entry.lunarDay}`);
      assert.ok(entry.phaseName.trim().length > 0);
      assert.ok(entry.signName.trim().length > 0);
      assert.ok(entry.focus.trim().length > 0);
      assert.ok(entry.practice.trim().length > 0);
    }
  });

  it("marks key Svyatki dates with highlights", () => {
    const byDate = new Map(getSvyatkiDates2027().map((d) => [d.date, d]));
    for (const key of ["2027-01-06", "2027-01-07", "2027-01-14", "2027-01-19"]) {
      assert.ok(byDate.get(key)?.highlight, `Missing highlight for ${key}`);
    }
  });

  it("exports 4 key days and 3 FAQ entries", () => {
    assert.equal(SVYATKI_KEY_DAYS_2027.length, 4);
    assert.equal(SVYATKI_FAQ_2027.length, 3);
    for (const item of SVYATKI_FAQ_2027) {
      assert.ok(item.q.trim().length > 0);
      assert.ok(item.a.trim().length > 0);
    }
  });
});
