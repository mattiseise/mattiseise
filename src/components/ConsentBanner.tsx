"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "seise-consent";

type Choice = "granted" | "denied";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const strings = {
  fi: {
    label: "Evästesuostumus",
    text: "Käytän anonyymiä kävijäseurantaa (Google Analytics) sivuston kehittämiseen. Analytiikkaevästeet otetaan käyttöön vain suostumuksellasi.",
    deny: "Vain välttämättömät",
    accept: "Hyväksy",
  },
  en: {
    label: "Cookie consent",
    text: "I use anonymous visitor statistics (Google Analytics) to improve this site. Analytics cookies are set only with your consent.",
    deny: "Necessary only",
    accept: "Accept",
  },
} as const;

export default function ConsentBanner() {
  const pathname = usePathname();
  const locale = pathname === "/en" || pathname?.startsWith("/en/") ? "en" : "fi";
  const t = strings[locale];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Choice | null;
    if (stored === "granted") {
      window.gtag?.("consent", "update", { analytics_storage: "granted" });
    } else if (!stored) {
      setVisible(true);
    }
  }, []);

  function decide(choice: Choice) {
    window.localStorage.setItem(STORAGE_KEY, choice);
    if (choice === "granted") {
      window.gtag?.("consent", "update", { analytics_storage: "granted" });
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      lang={locale}
      aria-live="polite"
      aria-label={t.label}
      className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-2xl ruutu-sm bg-yo-800 p-3 md:bottom-5 md:p-5"
    >
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
        <p className="text-[13px] leading-normal text-teksti-100 md:text-sm md:leading-relaxed">
          {t.text}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => decide("denied")}
            className="rounded-md border border-teksti-50/25 px-4 py-2 text-sm text-teksti-100 transition hover:bg-teksti-50/10"
          >
            {t.deny}
          </button>
          <button
            type="button"
            onClick={() => decide("granted")}
            className="rounded-md bg-syaani-400 px-4 py-2 text-sm font-bold text-yo-900 transition hover:bg-syaani-300"
          >
            {t.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
