"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

export type Repliikki = {
  kuka: "claus" | "matti";
  teksti: string;
  /** Alkuosa, joka vie yhteydenottoon. */
  linkki?: string;
};

/** Kohtaus: otsikon vaihtuva rivi ja repliikit, joissa puhutaan siitä. */
export type Kohtaus = { otsikko: string; repliikit: readonly Repliikki[] };

type Teksti = {
  next: string;
  kuvaus: string;
  contact: string;
  tauko: string;
  jatka: string;
  uudelleen: string;
};

const VIDEO = "/hahmot/hero/kohtaus.mp4";
const JULISTE = "/hahmot/hero/kohtaus.webp";
/**
 * Repliikkien alut videolla (s). Suut ja eleet on kuvattu näihin hetkiin, joten repliikkejä on aina yhtä monta
 * kuin alkuja. Jos kohtaus kuvataan uudelleen, päivitä luvut samalla.
 */
const ALUT = [0.85, 5.24, 10.37, 13.78, 19.02, 24.15, 29.76, 34.15];
/** Kupla sulkeutuu ja otsikko vaihtuu hieman ennen seuraavaa repliikkiä (s). */
const KUPLA_POIS = 0.45;
const OTSIKKO_VAIHTUU = 0.6;
/** Pysäytetyssä kuvassa näytetään hetki, jolloin ele on jo käynnissä (s repliikin alusta). */
const ELE = 1.1;

const vahennettyLiike = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Toisto = "odottaa" | "käy" | "tauko" | "loppu";
type Tila = {
  kohtaukset: readonly Kohtaus[];
  rivit: readonly Repliikki[];
  i: number;
  /** Otsikossa näkyvä kohtaus. Vaihtuu ennen uutta kuplaa. */
  kohtaus: number;
  kuplaAuki: boolean;
  klikattu: boolean;
  toisto: Toisto;
  video: RefObject<HTMLVideoElement | null>;
  seuraava: () => void;
  vaihdaToisto: () => void;
};
const HeroTila = createContext<Tila | null>(null);
const useHeroTila = () => {
  const tila = useContext(HeroTila);
  if (!tila) throw new Error("HeroOtsikko ja HeroKeskustelu tarvitsevat HeroKohtaukset-kehyksen.");
  return tila;
};

/**
 * Heron yhteinen kello on video: otsikon rivi ja puhekupla luetaan sen ajasta. Kohtaus menee kerran läpi ja jää
 * viimeiseen repliikkiin. Se käy vain, kun ruutu on näkyvissä. Jos kävijä on vähentänyt liikettä tai selain estää
 * toiston, kuva pysyy paikallaan ja kuplan klikkaus vie seuraavaan repliikkiin.
 */
export function HeroKohtaukset({ kohtaukset, children }: { kohtaukset: readonly Kohtaus[]; children: ReactNode }) {
  const rivit = useMemo(() => kohtaukset.flatMap((k) => k.repliikit), [kohtaukset]);
  const kohtausNro = useMemo(() => kohtaukset.flatMap((k, n) => k.repliikit.map(() => n)), [kohtaukset]);
  const [{ i, kohtaus, kuplaAuki }, setHetki] = useState({ i: 0, kohtaus: 0, kuplaAuki: true });
  const [klikattu, setKlikattu] = useState(false);
  const [toisto, setToisto] = useState<Toisto>("odottaa");
  const video = useRef<HTMLVideoElement>(null);
  const nakyvissa = useRef(false);
  /** Kävijän oma tauko pitää kohtauksen pysähdyksissä, vaikka ruutu vieritetään takaisin näkyviin. */
  const omaTauko = useRef(false);

  const lueHetki = useCallback(
    (s: number) => {
      const n = Math.max(0, ALUT.findLastIndex((a) => s >= a - 0.1));
      const seuraavaan = n + 1 < ALUT.length ? ALUT[n + 1] - s : Infinity;
      const uusi = { i: n, kohtaus: kohtausNro[seuraavaan < OTSIKKO_VAIHTUU ? n + 1 : n], kuplaAuki: seuraavaan > KUPLA_POIS };
      setHetki((v) => (v.i === uusi.i && v.kohtaus === uusi.kohtaus && v.kuplaAuki === uusi.kuplaAuki ? v : uusi));
    },
    [kohtausNro],
  );

  const toista = useCallback(() => {
    const v = video.current;
    if (!v || !nakyvissa.current || omaTauko.current) return;
    v.play().catch((e: DOMException) => {
      if (e.name !== "NotAllowedError") return; // keskeytys tulee, kun ruutu vieritetään pois kesken latauksen
      omaTauko.current = true;
      setToisto("tauko");
    });
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let ruutu = 0;
    const kello = () => {
      lueHetki(v.currentTime);
      ruutu = requestAnimationFrame(kello);
    };
    const kay = () => {
      cancelAnimationFrame(ruutu);
      kello();
      setToisto("käy");
    };
    const seis = () => {
      cancelAnimationFrame(ruutu);
      setToisto(v.ended ? "loppu" : omaTauko.current ? "tauko" : "odottaa");
    };
    v.addEventListener("play", kay);
    v.addEventListener("pause", seis);
    v.addEventListener("ended", seis);
    if (vahennettyLiike()) {
      omaTauko.current = true;
      setToisto("tauko");
    }
    // Kohtaus alkaa, kun ruudusta näkyy puolet, ja on tauolla, kun ruutu on vieritetty pois.
    const o = new IntersectionObserver(
      ([e]) => {
        nakyvissa.current = e.isIntersecting;
        if (!e.isIntersecting) v.pause();
        else if (!v.ended) toista();
      },
      { threshold: 0.5 },
    );
    o.observe(v);
    return () => {
      o.disconnect();
      cancelAnimationFrame(ruutu);
      v.removeEventListener("play", kay);
      v.removeEventListener("pause", seis);
      v.removeEventListener("ended", seis);
    };
  }, [lueHetki, toista]);

  const siirry = (n: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = ALUT[n] + (omaTauko.current ? ELE : 0);
    lueHetki(v.currentTime);
    toista();
  };
  const seuraava = () => {
    setKlikattu(true);
    siirry((i + 1) % ALUT.length);
  };
  const vaihdaToisto = () => {
    const v = video.current;
    if (!v) return;
    omaTauko.current = toisto === "käy";
    if (omaTauko.current) return v.pause();
    if (v.ended) v.currentTime = 0;
    toista();
  };
  return (
    <HeroTila.Provider value={{ kohtaukset, rivit, i, kohtaus, kuplaAuki, klikattu, toisto, video, seuraava, vaihdaToisto }}>
      {children}
    </HeroTila.Provider>
  );
}

/** Otsikon vaihtuva rivi. Kaikki rivit ovat päällekkäin samassa ruudussa, joten vaihto ei liikuta asettelua. */
export function HeroOtsikko() {
  const { kohtaukset, kohtaus } = useHeroTila();
  return (
    <span className="grid text-syaani-400">
      {kohtaukset.map((k, n) => (
        <span key={k.otsikko} className={`hero-sana col-start-1 row-start-1 whitespace-nowrap ${n === kohtaus ? "hero-sana-esilla" : ""}`}>
          {k.otsikko}
        </span>
      ))}
    </span>
  );
}

const KUVAKKEET = {
  tauko: <path d="M5 3h4v14H5zM11 3h4v14h-4z" />,
  jatka: <path d="M5 2.5v15L17 10z" />,
  uudelleen: <path d="M10 3a7 7 0 1 1-6.6 4.6l2.3.8A4.6 4.6 0 1 0 10 5.4V8L4.8 4.2 10 .5z" />,
};

/**
 * Etusivun kohtaus: Matti ja Claus pöydän ääressä, kuvattu samalla moottorilla kuin sivuston videot. Puhekuplat ovat
 * tekstiä videon päällä, joten sama video käy kumpaankin kieleen. Kuplan klikkaus vie seuraavaan repliikkiin.
 */
export default function HeroKeskustelu({ t }: { t: Teksti }) {
  const { rivit, i, kuplaAuki, klikattu, toisto, video, seuraava, vaihdaToisto } = useHeroTila();
  const r = rivit[i];
  const clausPuhuu = r.kuka === "claus";
  const nappi = toisto === "käy" ? "tauko" : toisto === "loppu" ? "uudelleen" : "jatka";
  return (
    <div className="absolute inset-0">
      <p className="sr-only">{t.kuvaus}</p>
      <video ref={video} aria-hidden tabIndex={-1} muted playsInline preload="auto" poster={JULISTE} src={VIDEO} className="absolute inset-0 h-full w-full object-cover" />
      {/* Sama elementti vaihtaa paikkaa piilossa ollessaan, jotta näppäimistön kohdistus pysyy napissa.
          Ruudunlukijalle uusi repliikki kerrotaan vain, kun kävijä on itse pyytänyt sen. */}
      <div
        className={`kupla hk-kupla ${clausPuhuu ? "kupla-claus" : "kupla-matti"} ${kuplaAuki ? "" : "hk-kupla-pois"} !absolute text-left !px-3 text-[12.5px] min-[440px]:!px-4 min-[440px]:text-[14px] md:max-lg:!px-3 md:max-lg:text-[12.5px] lg:text-[15px]`}
      >
        <p className="text-balance" aria-live={klikattu ? "polite" : "off"}>
          <span className="sr-only">{clausPuhuu ? "Claus: " : "Matti: "}</span>
          {r.linkki ? (
            <>
              <a href={t.contact} className="relative z-10 underline decoration-2 underline-offset-[3px] hover:text-[#0e7490]">
                {r.linkki}
              </a>
              {r.teksti.slice(r.linkki.length)}
            </>
          ) : (
            r.teksti
          )}
        </p>
        <button
          type="button"
          onClick={seuraava}
          className="absolute inset-0 cursor-pointer rounded-[15px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[5px] focus-visible:outline-syaani-400"
        >
          <span className="sr-only">{t.next}</span>
        </button>
      </div>
      <button
        type="button"
        onClick={vaihdaToisto}
        aria-label={t[nappi]}
        title={t[nappi]}
        className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full border-[2.5px] border-muste bg-ruutu text-muste transition-colors hover:bg-syaani-400 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-syaani-400"
      >
        <svg aria-hidden viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-current">{KUVAKKEET[nappi]}</svg>
      </button>
    </div>
  );
}
