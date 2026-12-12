"use client";

import { useState } from "react";

export default function CopyLink({ url, label = "نسخ الرابط" }: { url: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
      className="rounded-lg border border-line px-2.5 py-1 text-[11px] font-bold text-slate-300 transition hover:border-mint/50 hover:text-mint"
    >
      {copied ? "تم النسخ ✓" : label}
    </button>
  );
}
