"use client";

import { useEffect, type RefObject } from "react";

/** Vain yksi kuva liikkuu kerrallaan: uusi pysäyttää edellisen. Alatunnisteen rivi (rinnalla) ei pysäytä muita eikä pysähdy niiden takia. */
let pysaytaEdellinen: (() => void) | null = null;

export type Kaynnistys =
  /** Kerran, kun kuva tulee näkyviin. */
  | "nakyvissa"
  /** Kun osoitin tai kohdistus on kortissa. Kosketusnäytöllä, kun kortti on ruudun keskellä. */
  | "kortti"
  /** Ympärillä oleva komponentti päättää, milloin kuva liikkuu. */
  | "ohjattu";

/**
 * Käynnistää ja pysäyttää kuvan liikkeen. Kortti on lähin linkki kuvan ympärillä.
 * Jos kävijä on vähentänyt liikettä, mikään ei käynnisty.
 */
export function useElava(ref: RefObject<HTMLElement | null>, kaynnistys: Kaynnistys, aloita: () => void, lopeta: () => void, rinnalla = false) {
  useEffect(() => {
    const el = ref.current;
    if (kaynnistys === "ohjattu" || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let kay = false;
    const seis = () => {
      if (!kay) return;
      kay = false;
      if (pysaytaEdellinen === seis) pysaytaEdellinen = null;
      lopeta();
    };
    const liiku = () => {
      if (kay) return;
      if (!rinnalla) {
        pysaytaEdellinen?.();
        pysaytaEdellinen = seis;
      }
      kay = true;
      aloita();
    };
    if (kaynnistys === "kortti" && window.matchMedia("(hover: hover)").matches) {
      const kortti = el.closest("a") ?? el;
      kortti.addEventListener("pointerenter", liiku);
      kortti.addEventListener("pointerleave", seis);
      kortti.addEventListener("focus", liiku);
      kortti.addEventListener("blur", seis);
      return () => {
        seis();
        kortti.removeEventListener("pointerenter", liiku);
        kortti.removeEventListener("pointerleave", seis);
        kortti.removeEventListener("focus", liiku);
        kortti.removeEventListener("blur", seis);
      };
    }
    const keskella = kaynnistys === "kortti";
    const o = new IntersectionObserver(([e]) => (e.isIntersecting ? liiku() : seis()), keskella ? { rootMargin: "-35% 0px -35% 0px", threshold: 0.5 } : { threshold: 0.6 });
    o.observe(el);
    return () => {
      o.disconnect();
      seis();
    };
  }, [ref, kaynnistys, aloita, lopeta, rinnalla]);
}
