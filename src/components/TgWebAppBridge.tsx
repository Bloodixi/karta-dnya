"use client";

import { useEffect } from "react";

const TMA_STORAGE_KEY = "tg_webapp";
const TMA_SCRIPT_SRC = "https://telegram.org/js/telegram-web-app.js";

export interface TgWebApp {
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
  };
  ready?: () => void;
  expand?: () => void;
  openLink?: (url: string) => void;
  HapticFeedback?: {
    impactOccurred?: (style: "light" | "medium" | "heavy" | "rigid" | "soft") => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TgWebApp;
    };
  }
}

export function isTmaMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (document.documentElement.dataset.tgWebapp === "1") return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("tg_webapp") === "1") return true;
    if (sessionStorage.getItem(TMA_STORAGE_KEY) === "1") return true;
    if (window.Telegram?.WebApp?.initData) return true;
  } catch {
    // ignore storage/URL errors
  }
  return false;
}

export default function TgWebAppBridge() {
  useEffect(() => {
    if (!isTmaMode()) return;

    try {
      sessionStorage.setItem(TMA_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
    document.documentElement.dataset.tgWebapp = "1";

    const initWebApp = () => {
      const wa = window.Telegram?.WebApp;
      wa?.ready?.();
      wa?.expand?.();
    };

    if (window.Telegram?.WebApp) {
      initWebApp();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TMA_SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener("load", initWebApp, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = TMA_SCRIPT_SRC;
    script.async = true;
    script.addEventListener("load", initWebApp, { once: true });
    document.head.appendChild(script);
  }, []);

  return null;
}
