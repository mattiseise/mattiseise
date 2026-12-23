"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useElava, type Kaynnistys } from "@/components/elava";

/** Hahmokuvat (public/hahmot/elavat) on kuvattu samalla moottorilla kuin videot. Mitat ovat kuvatiedostojen mitat. */
const KUVAT = {
  esittely: [440, 346],
  etsii: [440, 361],
  hermes: [440, 325],
  linnea: [440, 422],
  viggo: [433, 317],
  korostin: [440, 306],
  yhteys: [440, 261],
  kirje: [440, 261],
  rapurivi: [840, 191],
} as const;
export type ElavaKuva = keyof typeof KUVAT;
/** Silmukan pituus (ms). Alku ja loppu ovat sama kuva, joten liike pysähtyy ilman hyppyä. */
const kierros = (kuva: ElavaKuva) => (kuva === "rapurivi" ? 14400 : 4878);

/** Piirretty hahmo, joka on paikallaan ja liikkuu hetken. Liikkuva kuva ladataan vasta, kun sitä tarvitaan. */
export default function ElavaHahmo({
  kuva,
  kaynnistys = "nakyvissa",
  toistuu = false,
  alt = "",
  className = "",
}: {
  kuva: ElavaKuva;
  kaynnistys?: Kaynnistys;
  /** Liikkuu uudelleen aina, kun hahmo tulee takaisin näkyviin. Muuten vain ensimmäisellä kerralla. */
  toistuu?: boolean;
  alt?: string;
  className?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [liikkuu, setLiikkuu] = useState(false);
  const [ladattu, setLadattu] = useState(false);
  const kerran = useRef(false);
  const aloita = useCallback(() => {
    if (kaynnistys === "nakyvissa" && kerran.current && !toistuu) return;
    kerran.current = true;
    setLiikkuu(true);
  }, [kaynnistys, toistuu]);
  const lopeta = useCallback(() => {
    if (kuva === "kirje") return; // Kirje nousee kerran ja jää näkyviin.
    setLiikkuu(false);
    setLadattu(false);
  }, [kuva]);
  useElava(ref, kaynnistys, aloita, lopeta);
  // Näkyviin tullut hahmo liikkuu yhden kierroksen ja jää sitten paikalleen.
  useEffect(() => {
    if (!liikkuu || !ladattu || kaynnistys !== "nakyvissa") return;
    const a = setTimeout(lopeta, kierros(kuva));
    return () => clearTimeout(a);
  }, [liikkuu, ladattu, kaynnistys, kuva, lopeta]);

  const [w, h] = KUVAT[kuva];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- liikkuva webp, jota Next ei pakkaa
    <img
      ref={ref}
      src={`/hahmot/elavat/${kuva}${liikkuu ? "" : "-still"}.webp`}
      onLoad={() => setLadattu(liikkuu)}
      alt={alt}
      width={w}
      height={h}
      loading="lazy"
      className={className}
    />
  );
}
