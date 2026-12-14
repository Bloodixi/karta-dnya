"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

export default function AffirmationActions({ phrase, path = "/praktiki/affirmacii/dnya" }: { phrase: string; path?: string }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${SITE.url}${path}`;
  const tgHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`«${phrase}» — аффирмация дня`)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(phrase);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
      <button type="button" onClick={handleCopy} className="btn-ghost text-sm">
        {copied ? "Скопировано!" : "Скопировать фразу"}
      </button>
      <a href={tgHref} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
        Поделиться в Telegram
      </a>
    </div>
  );
}
