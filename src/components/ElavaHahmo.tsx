"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useElava, type Kaynnistys } from "@/components/elava";
import { lapinakyvaPiirto } from "@/components/lapinakyvaVideo";

/** Hahmokuvat (public/hahmot/elavat) on kuvattu samalla moottorilla kuin videot. Mitat ovat kuvatiedostojen mitat. */
const KUVAT = {
  esittely: [440, 346],
  etsii: [440, 360],
  hermes: [440, 326],
  linnea: [440, 422],
  viggo: [432, 316],
  korostin: [440, 304],
  yhteys: [440, 262],
  kirje: [440, 262],
  rapurivi: [840, 190],
  suunnittelu: [468, 296],
  kirjoitus: [466, 296],
  tarkastus: [1072, 320],
  viimeistely: [764, 296],
  paatos: [590, 378],
} as const;
export type ElavaKuva = keyof typeof KUVAT;

/**
 * Piirretty hahmo, joka on paikallaan ja liikkuu hetken. Liike on video (30 kuvaa sekunnissa), joka ladataan vasta,
 * kun sitä tarvitaan. Alku ja loppu ovat sama kuva, joten liike pysähtyy ilman hyppyä.
 */
export default function ElavaHahmo({
  kuva,
  kaynnistys = "nakyvissa",
  toistuu = false,
  alt = "",
  className = "",
  kay,
  onLoppu,
}: {
  kuva: ElavaKuva;
  kaynnistys?: Kaynnistys;
  /** Liikkuu uudelleen aina, kun hahmo tulee takaisin näkyviin. Muuten vain ensimmäisellä kerralla. Ei pysäytä muita hahmoja. */
  toistuu?: boolean;
  alt?: string;
  className?: string;
  /** Vain kaynnistys="ohjattu": liike alkaa, kun kay on tosi, ja loppuu, kun se on epätosi. */
  kay?: boolean;
  /** Vain kaynnistys="ohjattu": kutsutaan, kun liike on mennyt loppuun tai sitä ei voi toistaa. */
  onLoppu?: () => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const kangas = useRef<HTMLCanvasElement>(null);
  const [liikkuu, setLiikkuu] = useState(false);
  const [piirretty, setPiirretty] = useState(false);
  /**
   * Kangas peittää paikallaan olevan kuvan vasta, kun videon ensimmäinen ruutu on piirretty. Kuva tulee takaisin heti,
   * kun liike loppuu: viimeinen piirto voi osua vielä pysäytyksen jälkeen, joten pelkkä piirretty-tieto ei riitä.
   */
  const kangasNakyy = liikkuu && piirretty;
  const kerran = useRef(false);
  const aloita = useCallback(() => {
    if (kaynnistys === "nakyvissa" && kerran.current && !toistuu) return;
    kerran.current = true;
    setLiikkuu(true);
  }, [kaynnistys, toistuu]);
  const lopeta = useCallback(() => {
    if (kuva === "kirje") return; // Kirje nousee kerran ja jää näkyviin.
    setLiikkuu(false);
    onLoppu?.();
  }, [kuva, onLoppu]);
  useElava(ref, kaynnistys, aloita, lopeta, toistuu);
  useEffect(() => {
    if (kaynnistys === "ohjattu") setLiikkuu(!!kay);
  }, [kaynnistys, kay]);

  const [w, h] = KUVAT[kuva];
  useEffect(() => {
    const k = kangas.current;
    if (!liikkuu || !k) return;
    const piirto = lapinakyvaPiirto(k, h);
    if (!piirto) return;
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.loop = kaynnistys === "kortti";
    video.src = `/hahmot/elavat/${kuva}.mp4`;
    let ruutu = 0;
    let aika = -1;
    const piirra = () => {
      if (video.readyState >= 2 && video.currentTime !== aika) {
        aika = video.currentTime;
        piirto.piirra(video);
        setPiirretty(true);
      }
      ruutu = requestAnimationFrame(piirra);
    };
    ruutu = requestAnimationFrame(piirra);
    video.addEventListener("ended", lopeta);
    if (kaynnistys === "ohjattu") video.addEventListener("error", lopeta); // Seuraava saa vuoron, vaikka tiedosto ei latautuisi.
    // Jos näytönohjain katkeaa kesken liikkeen, kangas tyhjenee. Silloin näytetään taas paikallaan oleva kuva.
    const katkesi = () => {
      cancelAnimationFrame(ruutu);
      setPiirretty(false);
    };
    k.addEventListener("webglcontextlost", katkesi);
    let purettu = false;
    video.play().catch(() => {
      if (!purettu && kaynnistys === "ohjattu") lopeta();
    }); // Jos selain estää toiston, hahmo pysyy paikallaan.
    return () => {
      purettu = true;
      cancelAnimationFrame(ruutu);
      setPiirretty(false);
      k.removeEventListener("webglcontextlost", katkesi);
      video.removeEventListener("ended", lopeta);
      video.removeEventListener("error", lopeta);
      video.pause();
      video.removeAttribute("src");
      video.load();
      piirto.vapauta();
    };
  }, [liikkuu, kuva, kaynnistys, h, lopeta]);

  return (
    <span ref={ref} className={`relative block ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pieni valmiiksi pakattu kuva */}
      <img
        src={`/hahmot/elavat/${kuva}-still.webp`}
        alt={alt}
        width={w}
        height={h}
        loading="lazy"
        className={`h-full w-full ${kangasNakyy ? "opacity-0" : ""}`}
      />
      {liikkuu && <canvas ref={kangas} aria-hidden width={w} height={h} className={`absolute inset-0 h-full w-full ${kangasNakyy ? "" : "opacity-0"}`} />}
    </span>
  );
}
