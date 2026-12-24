"use client";

import { useState } from "react";

/** Tekoälylle liitettävä pyyntö ja kopiointinappi. Teksti on valittavissa myös ilman JavaScriptiä. */
export default function KopioitavaPyynto({ teksti }: { teksti: string }) {
  const [tila, setTila] = useState<"" | "ok" | "virhe">("");
  const kopioi = async () => {
    try {
      await navigator.clipboard.writeText(teksti);
      setTila("ok");
    } catch {
      setTila("virhe");
    }
  };
  return (
    <div className="mt-3">
      <pre className="whitespace-pre-wrap rounded-[6px] border-2 border-teksti-50/15 bg-yo-900 p-4 font-mono text-[14px] leading-[1.6] text-teksti-100 [overflow-wrap:anywhere]">
        {teksti}
      </pre>
      <button type="button" onClick={kopioi} className="btn-outline-sm mt-3">
        Kopioi pyyntö
      </button>
      <span role="status" className="ml-3 text-[15px] text-teksti-200">
        {tila === "ok" && "Kopioitu"}
        {tila === "virhe" && "Kopiointi ei onnistunut. Valitse teksti ja kopioi se itse."}
      </span>
    </div>
  );
}
