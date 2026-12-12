import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { isTmaMode } from "./TgWebAppBridge";

describe("isTmaMode", () => {
  const origWindow = globalThis.window;
  const origDocument = globalThis.document;
  const origSessionStorage = globalThis.sessionStorage;

  beforeEach(() => {
    const store = new Map<string, string>();
    (globalThis as unknown as { sessionStorage: Storage }).sessionStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    };
    (globalThis as unknown as { document: { documentElement: { dataset: Record<string, string> } } }).document = {
      documentElement: { dataset: {} },
    };
    (globalThis as unknown as { window: Record<string, unknown> }).window = {
      location: { search: "" },
    };
  });

  afterEach(() => {
    (globalThis as unknown as { window: unknown }).window = origWindow;
    (globalThis as unknown as { document: unknown }).document = origDocument;
    (globalThis as unknown as { sessionStorage: unknown }).sessionStorage = origSessionStorage;
  });

  it("returns false by default", () => {
    assert.equal(isTmaMode(), false);
  });

  it("returns true when ?tg_webapp=1 is in URL", () => {
    (globalThis.window as unknown as { location: { search: string } }).location.search = "?tg_webapp=1";
    assert.equal(isTmaMode(), true);
  });

  it("returns true when sessionStorage has tg_webapp=1", () => {
    globalThis.sessionStorage.setItem("tg_webapp", "1");
    assert.equal(isTmaMode(), true);
  });

  it("returns true when documentElement.dataset.tgWebapp=1", () => {
    globalThis.document.documentElement.dataset.tgWebapp = "1";
    assert.equal(isTmaMode(), true);
  });

  it("returns true when window.Telegram.WebApp.initData is present", () => {
    globalThis.window.Telegram = { WebApp: { initData: "query_id=123" } };
    assert.equal(isTmaMode(), true);
  });
});
