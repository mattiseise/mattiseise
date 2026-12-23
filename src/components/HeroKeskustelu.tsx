"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Repliikki = {
  kuka: "claus" | "matti";
  /** Kenelle puhutaan: "sinä" = sivun kävijä, "toinen" = toinen hahmo. */
  kenelle: "sinä" | "toinen";
  teksti: string;
  /** Alkuosa, joka vie yhteydenottoon. */
  linkki?: string;
};

/** Kohtaus: otsikon vaihtuva rivi ja repliikit, joissa puhutaan siitä. */
export type Kohtaus = { otsikko: string; repliikit: readonly Repliikki[] };

type Teksti = {
  next: string;
  teacherAlt: string;
  clausAlt: string;
  contact: string;
};

/** Kohtauksen vaihto: kupla häipyy, otsikko vaihtuu ja vasta sitten uusi kupla ilmestyy (ms vaihdon alusta). */
const KUPLA_POIS = 300;
const OTSIKKO_VAIHTUU = 700;
/** Aika, jonka kupla on esillä: vähintään 3,5 s ja pidempi pidemmälle tekstille. */
const lukuaika = (teksti: string) => Math.max(3500, 1700 + teksti.length * 70);
/** Ensimmäinen kupla tulee vasta sivun sisääntulon jälkeen (.hk-kupla-alku). */
const ALKUVIIVE = 1600;

const vahennettyLiike = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Rivi = Repliikki & { kohtaus: number };
type Tila = {
  kohtaukset: readonly Kohtaus[];
  rivit: readonly Rivi[];
  i: number;
  /** Otsikossa näkyvä kohtaus. Vaihtuu ennen uutta kuplaa. */
  kohtaus: number;
  kuplaAuki: boolean;
  klikattu: boolean;
  /** Onko sarjakuvaruutu näkyvissä. Keskustelu etenee vain silloin. */
  nakyvissa: boolean;
  setNakyvissa: (n: boolean) => void;
  seuraava: () => void;
};
const HeroTila = createContext<Tila | null>(null);
const useHeroTila = () => {
  const tila = useContext(HeroTila);
  if (!tila) throw new Error("HeroOtsikko ja HeroKeskustelu tarvitsevat HeroKohtaukset-kehyksen.");
  return tila;
};

/**
 * Heron yhteinen kello: otsikon rivi ja keskustelu kulkevat samasta tilasta. Kohtaukset menevät kerran läpi
 * ja jäävät viimeiseen repliikkiin. Vähennetty liike: vain klikkaamalla, ilman välivaiheita.
 */
export function HeroKohtaukset({ kohtaukset, children }: { kohtaukset: readonly Kohtaus[]; children: ReactNode }) {
  const rivit = useMemo(() => kohtaukset.flatMap((k, n) => k.repliikit.map((r) => ({ ...r, kohtaus: n }))), [kohtaukset]);
  const [{ i, kohtaus, kuplaAuki }, setTila] = useState({ i: 0, kohtaus: 0, kuplaAuki: true });
  const [klikattu, setKlikattu] = useState(false);
  const [nakyvissa, setNakyvissa] = useState(false);
  const ajastimet = useRef<ReturnType<typeof setTimeout>[]>([]);

  const siirry = useCallback(
    (n: number) => {
      const uusi = rivit[n].kohtaus;
      const valmis = () => setTila({ i: n, kohtaus: uusi, kuplaAuki: true });
      if (vahennettyLiike()) return valmis();
      setTila((t) => ({ ...t, kuplaAuki: false }));
      const vaihtuu = uusi !== rivit[i].kohtaus;
      ajastimet.current = [setTimeout(valmis, KUPLA_POIS + (vaihtuu ? OTSIKKO_VAIHTUU : 0))];
      if (vaihtuu) ajastimet.current.push(setTimeout(() => setTila((t) => ({ ...t, kohtaus: uusi })), KUPLA_POIS));
    },
    [i, rivit],
  );
  useEffect(() => () => ajastimet.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!nakyvissa || klikattu || !kuplaAuki || i >= rivit.length - 1 || vahennettyLiike()) return;
    const a = setTimeout(() => siirry(i + 1), (i === 0 ? ALKUVIIVE : 0) + lukuaika(rivit[i].teksti));
    return () => clearTimeout(a);
  }, [i, klikattu, kuplaAuki, nakyvissa, rivit, siirry]);

  const seuraava = () => {
    if (!kuplaAuki) return;
    setKlikattu(true);
    siirry((i + 1) % rivit.length);
  };
  return <HeroTila.Provider value={{ kohtaukset, rivit, i, kohtaus, kuplaAuki, klikattu, nakyvissa, setNakyvissa, seuraava }}>{children}</HeroTila.Provider>;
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

const H = "/hahmot/hero/";
/** Katseen suunta (-1…1), kun hahmo katsoo toista hahmoa. */
const MATTIIN = [-1, -0.35] as const;
const CLAUSIIN = [0.75, 0.45] as const;

const Kuva = ({ n, x, y, w, h }: { n: string; x: number; y: number; w: number; h: number }) => (
  <image href={`${H}${n}.webp`} x={x} y={y} width={w} height={h} preserveAspectRatio="none" />
);

/** Maalatun silmän päälle piirretty valkuainen ja pupilli, joka seuraa muuttujia --lx ja --ly. */
function Silma({ id, cx, cy, rx, ry, r, kx, ky, children }: {
  id: string; cx: number; cy: number; rx: number; ry: number; r: number; kx: number; ky: number; children?: React.ReactNode;
}) {
  return (
    <>
      <clipPath id={id}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <ellipse cx={cx} cy={cy} rx={rx + 1} ry={ry + 1} fill="#fbf0dc" />
        <ellipse cx={cx} cy={cy - ry} rx={rx * 1.05} ry={ry * 0.4} fill="#c9b8a6" fillOpacity=".5" />
        <g className="hk-katse" style={{ "--kx": `${kx}px`, "--ky": `${ky}px` } as CSSProperties}>
          <ellipse cx={cx} cy={cy} rx={r} ry={r * 1.18} fill="#1d1512" />
          <ellipse cx={cx + r * 0.15} cy={cy + r * 0.5} rx={r * 0.55} ry={r * 0.45} fill="#5a4a40" fillOpacity=".7" />
          <ellipse cx={cx - r * 0.38} cy={cy - r * 0.46} rx={r * 0.3} ry={r * 0.34} fill="#fff" />
        </g>
        {children}
      </g>
    </>
  );
}

function Claus({ alt, puhuu, tervehtii, lepo }: { alt: string; puhuu: boolean; tervehtii: boolean; lepo: boolean }) {
  return (
    <svg viewBox="0 0 507 392" role="img" aria-label={alt} className="block h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="hk-luomi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7340" />
          <stop offset=".6" stopColor="#fb5626" />
          <stop offset="1" stopColor="#d8431c" />
        </linearGradient>
      </defs>
      <g className={lepo ? "hk-keinuu" : undefined} style={{ transformOrigin: "245px 380px" }}>
      <g className="hk-hengitys" style={{ transformOrigin: "245px 392px" }}>
        <Kuva n="claus-vartalo" x={10} y={10} w={462} h={372} />
        {([[225.6, 43, 1], [303.4, 43.6, -1]] as const).map(([cx, cy, s]) => (
          <Silma key={cx} id={`hk-c${s}`} cx={cx} cy={cy} rx={23.6} ry={28.6} r={11.5} kx={9} ky={9}>
            {/* Luomi: ystävällinen asento kävijälle, viistompi Matille, kiinni räpäytyksessä. */}
            <g className="hk-luomi-asento" style={{ "--vino": `${s * 11}deg`, transformOrigin: `${cx}px ${cy - 20}px` } as CSSProperties}>
              <g className="hk-luomi">
                <rect x={cx - 34} y={cy - 74} width={68} height={60} fill="url(#hk-luomi)" />
                <path d={`M${cx - 34} ${cy - 16}Q${cx} ${cy - 22} ${cx + 34} ${cy - 16}V${cy - 4}Q${cx} ${cy - 20} ${cx - 34} ${cy - 4}z`} fill="#d8431c" />
                <path d={`M${cx - 34} ${cy - 4}Q${cx} ${cy - 20} ${cx + 34} ${cy - 4}`} fill="none" stroke="#260c08" strokeWidth="3.6" />
              </g>
            </g>
          </Silma>
        ))}
        <g className={puhuu ? "hk-suu hk-puhuu" : "hk-suu"} style={{ transformOrigin: "272px 197px" }}>
          <Kuva n="claus-suu" x={227} y={191} w={91} h={48} />
        </g>
        <g className={tervehtii ? "hk-vilkuttaa" : lepo ? "hk-heilauttaa" : undefined} style={{ transformOrigin: "398px 244px" }}>
          <Kuva n="claus-saksi" x={356} y={122} w={125} h={128} />
        </g>
      </g>
      </g>
    </svg>
  );
}

function Matti({ alt, puhuu, sivulle, vilkuttaa }: { alt: string; puhuu: boolean; sivulle: boolean; vilkuttaa: boolean }) {
  return (
    <svg viewBox="0 0 383 658" role="img" aria-label={alt} className="block h-full w-auto overflow-visible">
      <g className="hk-hengitys hk-hidas" style={{ transformOrigin: "185px 658px" }}>
        <Kuva n="matti-keho" x={13} y={144} w={277} h={501} />
        <g key={sivulle ? "sivu" : "etu"} className="hk-kaantyy" style={{ transformOrigin: "152px 184px" }}>
          {sivulle ? (
            /* Sivukasvot, suut ja luomet samoilla mitoilla kuin sarjakuvaesitysmoottorissa. */
            <g transform="translate(153 183) scale(0.415) translate(-248 -452)">
              <Kuva n="matti-sivu-hymy" x={70} y={22} w={376} h={466} />
              <g className={puhuu ? "hk-vakaa" : "hk-piilossa"}><Kuva n="matti-sivu-vakaa" x={70} y={22} w={376} h={466} /></g>
              <g className={puhuu ? "hk-oho" : "hk-piilossa"}><Kuva n="matti-sivu-oho" x={70} y={22} w={376} h={466} /></g>
              <Silma id="hk-sn" cx={270.5} cy={232.5} rx={30} ry={31.5} r={16.5} kx={14} ky={13} />
              <Silma id="hk-sf" cx={370} cy={233} rx={18.5} ry={28.5} r={13.5} kx={7} ky={13} />
              <g className="hk-rapaytys"><Kuva n="matti-sivu-luomet" x={220} y={182} w={190} h={96} /></g>
            </g>
          ) : (
            <>
              <Kuva n="matti-paa" x={75} y={13} w={155} h={170} />
              {[129, 178].map((cx) => (
                <Silma key={cx} id={`hk-m${cx}`} cx={cx} cy={95.4} rx={14.2} ry={14.2} r={7.4} kx={5} ky={4}>
                  <g className="hk-luomi hk-luomi-m">
                    <rect x={cx - 16} y={78} width={32} height={26} fill="#f3bf8e" />
                    <path d={`M${cx - 16} 99.4Q${cx} 108.4 ${cx + 16} 99.4V114H${cx - 16}z`} fill="#fbd3a6" />
                    <path d={`M${cx - 16} 98.4Q${cx} 107.4 ${cx + 16} 98.4`} fill="none" stroke="#1d0f0a" strokeWidth="2.4" />
                  </g>
                </Silma>
              ))}
              {puhuu && (
                <g className="hk-suu hk-puhuu" style={{ transformOrigin: "152px 138px" }}>
                  <path d="M131 138Q152 150 173 138Q168 160 152 160Q136 160 131 138z" fill="#3a120c" stroke="#1d0f0a" strokeWidth="2.6" strokeLinejoin="round" />
                  <path d="M135 141.5Q152 150 169 141.5L167 146Q152 153 137 146z" fill="#fff7ec" />
                </g>
              )}
            </>
          )}
        </g>
        <g className={vilkuttaa ? "hk-vilkuttaa" : undefined} style={{ transformOrigin: "262.5px 316px" }}>
          <Kuva n="matti-kasi" x={238} y={149} w={120} h={186} />
        </g>
      </g>
    </svg>
  );
}

/**
 * Etusivun keskustelu: Claus puhuttelee kävijää ja Matti vastaa. Kummallakin on oma kuplan paikkansa, ja näkyvissä
 * on yksi kupla kerrallaan. Vain puhuja liikkuu: suu käy, ja katse seuraa osoitinta, kun hahmo puhuu kävijälle.
 * Kun viimeinen repliikki on sanottu, Claus kääntyy kävijään ja liikahtelee välillä (lepo).
 * Kuplan klikkaus vie seuraavaan repliikkiin.
 */
export default function HeroKeskustelu({ t }: { t: Teksti }) {
  const { rivit, i, kuplaAuki, klikattu, nakyvissa, setNakyvissa, seuraava } = useHeroTila();
  const [puhuu, setPuhuu] = useState(false);
  const [lepo, setLepo] = useState(false);
  const lavaRef = useRef<HTMLDivElement>(null);
  const clausRef = useRef<HTMLDivElement>(null);
  const mattiRef = useRef<HTMLDivElement>(null);
  const r = rivit[i];
  const viimeinen = i === rivit.length - 1;
  const mattiSivulle = r.kuka === "matti" && r.kenelle === "toinen";
  // Matti vilkaisee Clausia, kun Claus puhuu Matista; muuten hän katsoo kävijää.
  const mattiVilkaisee = r.kuka === "claus" && i > 0 && r.teksti.includes("Matti");

  // Keskustelu alkaa, kun ruudusta näkyy puolet, ja on tauolla, kun ruutu on vieritetty pois.
  useEffect(() => {
    const el = lavaRef.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setNakyvissa(e.isIntersecting), { threshold: 0.5 });
    o.observe(el);
    return () => o.disconnect();
  }, [setNakyvissa]);

  // Suu liikkuu suunnilleen niin kauan kuin repliikin sanominen kestäisi.
  useEffect(() => {
    if (!kuplaAuki || !nakyvissa) return;
    const viive = i === 0 && !klikattu ? ALKUVIIVE : 250;
    const alku = setTimeout(() => setPuhuu(true), viive);
    const kesto = viive + 350 + r.teksti.length * 52;
    const loppu = setTimeout(() => setPuhuu(false), kesto);
    const lepoon = viimeinen ? setTimeout(() => setLepo(true), kesto + 900) : undefined;
    return () => {
      clearTimeout(alku);
      clearTimeout(loppu);
      clearTimeout(lepoon);
      setPuhuu(false);
      setLepo(false);
    };
    // klikattu ei saa aloittaa puhetta alusta, joten se luetaan vain repliikin vaihtuessa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, kuplaAuki, nakyvissa, r.teksti, viimeinen]);

  // Katse: toiseen hahmoon tai kävijään. Hiirellä katse seuraa osoitinta, kosketuslaitteella se on suoraan eteenpäin.
  useEffect(() => {
    const aseta = (el: HTMLElement | null, [x, y]: readonly [number, number]) => {
      el?.style.setProperty("--lx", x.toFixed(2));
      el?.style.setProperty("--ly", y.toFixed(2));
    };
    const clausMattiin = r.kuka === "matti" && !lepo;
    const mattiClausiin = mattiSivulle || mattiVilkaisee;
    aseta(clausRef.current, clausMattiin ? MATTIIN : [0, 0]);
    aseta(mattiRef.current, mattiClausiin ? CLAUSIIN : [0, 0]);
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let odottaa = 0;
    const liike = (e: PointerEvent) => {
      if (odottaa) return;
      odottaa = requestAnimationFrame(() => {
        odottaa = 0;
        const kohti = (el: HTMLElement | null) => {
          if (!el) return;
          const b = el.getBoundingClientRect();
          const dx = e.clientX - (b.left + b.width / 2);
          const dy = e.clientY - (b.top + b.height * 0.14);
          const d = Math.max(Math.hypot(dx, dy), 260);
          aseta(el, [(dx / d) * 0.85, (dy / d) * 0.85]);
        };
        if (!clausMattiin) kohti(clausRef.current);
        if (!mattiClausiin) kohti(mattiRef.current);
      });
    };
    window.addEventListener("pointermove", liike, { passive: true });
    return () => {
      window.removeEventListener("pointermove", liike);
      cancelAnimationFrame(odottaa);
    };
  }, [r.kuka, mattiSivulle, mattiVilkaisee, lepo]);

  const clausPuhuu = r.kuka === "claus";
  return (
    <div ref={lavaRef} className={`hk-lava absolute inset-0 ${nakyvissa ? "" : "hk-tauko"}`}>
      <div ref={mattiRef} className="hk-matti hahmo-sisaan viive-6 absolute bottom-[2%] left-[3%]">
        <Matti alt={t.teacherAlt} puhuu={puhuu && !clausPuhuu} sivulle={mattiSivulle} vilkuttaa={viimeinen} />
      </div>
      <div ref={clausRef} className={`hahmo-sisaan viive-8 absolute bottom-[4%] right-[1%] w-[50%] ${clausPuhuu || lepo ? "" : "hk-epailee"}`}>
        <Claus alt={t.clausAlt} puhuu={puhuu && clausPuhuu} tervehtii={i === 0} lepo={lepo} />
      </div>
      {/* Sama elementti vaihtaa paikkaa piilossa ollessaan, jotta näppäimistön kohdistus pysyy napissa.
          Ruudunlukijalle uusi repliikki kerrotaan vain, kun kävijä on itse pyytänyt sen. */}
      <div
        className={`kupla hk-kupla ${clausPuhuu ? "kupla-claus" : "kupla-matti"} ${kuplaAuki ? "" : "hk-kupla-pois"} ${i === 0 && !klikattu ? "hk-kupla-alku" : ""} !absolute text-left !px-3 text-[12.5px] min-[440px]:!px-4 min-[440px]:text-[14px] md:max-lg:!px-3 md:max-lg:text-[12.5px] lg:text-[15px]`}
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
    </div>
  );
}
