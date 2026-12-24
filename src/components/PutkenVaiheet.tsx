"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ElavaHahmo, { type ElavaKuva } from "@/components/ElavaHahmo";

export type Vaihe = { kuva: ElavaKuva; nimi: string; kuka: string; teksti: string };

/** Kuvan leveys työpöydällä ja vaiheen paikka 12 sarakkeen ruudukossa. Kuvien mittakaava on sama, joten hahmot ovat yhtä suuria. */
const ASETTELU: Partial<Record<ElavaKuva, { leveys: string; paikka: string }>> = {
  suunnittelu: { leveys: "w-[227px]", paikka: "lg:col-span-3" },
  kirjoitus: { leveys: "w-[227px]", paikka: "lg:col-span-3" },
  tarkastus: { leveys: "w-[520px]", paikka: "sm:col-span-2 lg:col-span-6" },
  viimeistely: { leveys: "w-[371px]", paikka: "lg:col-span-6" },
  paatos: { leveys: "w-[240px]", paikka: "lg:col-span-6" },
};

/**
 * Putken vaiheet, joilla jokaisella on oma liikkuva kuva. Kuvat liikkuvat vuorotellen samassa järjestyksessä kuin työ etenee:
 * seuraava alkaa, kun edellinen on valmis. Kukin liikkuu itsestään kerran, ja hiirellä sen saa liikkumaan uudelleen.
 */
export default function PutkenVaiheet({ vaiheet }: { vaiheet: Vaihe[] }) {
  const lista = useRef<HTMLOListElement>(null);
  const [nakyvat, setNakyvat] = useState<number[]>([]);
  const [katsotut, setKatsotut] = useState<number[]>([]);
  const [vuoro, setVuoro] = useState<number | null>(null);
  const [liike, setLiike] = useState(false);

  useEffect(() => {
    if (!lista.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLiike(true);
    const kuvat = Array.from(lista.current.querySelectorAll<HTMLElement>("[data-vaihe]"));
    const o = new IntersectionObserver(
      (muutokset) =>
        setNakyvat((ennen) => {
          const n = new Set(ennen);
          for (const m of muutokset) {
            const i = Number((m.target as HTMLElement).dataset.vaihe);
            if (m.isIntersecting) n.add(i);
            else n.delete(i);
          }
          return [...n].sort((a, b) => a - b);
        }),
      { threshold: 0.6 },
    );
    kuvat.forEach((k) => o.observe(k));
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (vuoro !== null && !nakyvat.includes(vuoro)) setVuoro(null); // Vieritettiin ohi kesken liikkeen: kuva saa vuoron myöhemmin uudelleen.
    else if (vuoro === null) {
      const seuraava = nakyvat.find((i) => !katsotut.includes(i));
      if (seuraava !== undefined) setVuoro(seuraava);
    }
  }, [nakyvat, katsotut, vuoro]);

  const valmis = useCallback(() => {
    if (vuoro === null) return;
    setKatsotut((k) => (k.includes(vuoro) ? k : [...k, vuoro]));
    setVuoro(null);
  }, [vuoro]);

  return (
    <ol ref={lista} className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
      {vaiheet.map((v, i) => (
        <li
          key={v.nimi}
          className={`flex min-w-0 flex-col ${ASETTELU[v.kuva]?.paikka ?? ""}`}
          onPointerEnter={(e) => {
            if (liike && e.pointerType === "mouse" && vuoro === null) setVuoro(i);
          }}
        >
          {/* Hahmot seisovat vaiheen yläviivalla. */}
          <div data-vaihe={i} className="mt-auto">
            <ElavaHahmo kuva={v.kuva} kaynnistys="ohjattu" kay={vuoro === i} onLoppu={vuoro === i ? valmis : undefined} className={`h-auto max-w-full ${ASETTELU[v.kuva]?.leveys ?? ""}`} />
          </div>
          <div className="border-t-[3px] border-ruutu pt-4 lg:min-h-[176px]">
            <h3 className="h3 text-teksti-50">{v.nimi}</h3>
            <p className="mt-1 text-[15px] font-bold text-syaani-400">{v.kuka}</p>
            <p className="mt-2 max-w-[34em] text-[16px] leading-[1.6] text-teksti-200">{v.teksti}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
