"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Repliikki = {
  kuka: "claus" | "matti";
  /** Kenelle puhutaan: "sinä" = sivun kävijä, "toinen" = toinen hahmo. */
  kenelle: "sinä" | "toinen";
  teksti: string;
  /** Alkuosa, joka vie yhteydenottoon. */
  linkki?: string;
};

type Teksti = {
  lines: readonly Repliikki[];
  next: string;
  teacherAlt: string;
  clausAlt: string;
  contact: string;
};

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

function Claus({ alt, puhuu, tervehtii, viuhtoo }: { alt: string; puhuu: boolean; tervehtii: boolean; viuhtoo: boolean }) {
  return (
    <svg viewBox="0 0 507 392" role="img" aria-label={alt} className="block h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="hk-luomi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7340" />
          <stop offset=".6" stopColor="#fb5626" />
          <stop offset="1" stopColor="#d8431c" />
        </linearGradient>
      </defs>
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
        <g className={tervehtii ? "hk-vilkuttaa" : viuhtoo ? "hk-viuhtoo" : undefined} style={{ transformOrigin: "398px 244px" }}>
          <Kuva n="claus-saksi" x={356} y={122} w={125} h={128} />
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
 * Etusivun keskustelu: Claus puhuttelee kävijää ja Matti vastaa. Puhuja liikuttaa suutaan, ja katse seuraa
 * osoitinta, kun hahmo puhuu kävijälle. Keskustelu menee kerran läpi ja jää viimeiseen repliikkiin.
 * Kuplan klikkaus vie seuraavaan. Vähennetty liike: vain klikkaamalla.
 */
export default function HeroKeskustelu({ t }: { t: Teksti }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [puhuu, setPuhuu] = useState(false);
  const clausRef = useRef<HTMLDivElement>(null);
  const mattiRef = useRef<HTMLDivElement>(null);
  const r = t.lines[i];
  const mattiSivulle = r.kuka === "matti" && r.kenelle === "toinen";
  // Matti vilkaisee Clausia, kun Claus puhuu Matista; muuten hän katsoo kävijää.
  const mattiVilkaisee = r.kuka === "claus" && i > 0 && r.teksti.includes("Matti");

  // Suu liikkuu suunnilleen niin kauan kuin repliikin sanominen kestäisi.
  useEffect(() => {
    const alku = setTimeout(() => setPuhuu(true), i === 0 ? 1100 : 200);
    const loppu = setTimeout(() => setPuhuu(false), (i === 0 ? 1100 : 200) + 350 + r.teksti.length * 52);
    return () => {
      clearTimeout(alku);
      clearTimeout(loppu);
      setPuhuu(false);
    };
  }, [i, r.teksti]);

  useEffect(() => {
    if (!auto || i >= t.lines.length - 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = setTimeout(() => setI(i + 1), (i === 0 ? 2400 : 1500) + r.teksti.length * 58);
    return () => clearTimeout(a);
  }, [i, auto, r.teksti, t.lines.length]);

  // Katse: toiseen hahmoon tai kävijään. Hiirellä katse seuraa osoitinta, kosketuslaitteella se on suoraan eteenpäin.
  useEffect(() => {
    const aseta = (el: HTMLElement | null, [x, y]: readonly [number, number]) => {
      el?.style.setProperty("--lx", x.toFixed(2));
      el?.style.setProperty("--ly", y.toFixed(2));
    };
    const clausMattiin = r.kuka === "matti";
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
  }, [r.kuka, mattiSivulle, mattiVilkaisee]);

  const viimeinen = i === t.lines.length - 1;
  return (
    <div>
      <div ref={mattiRef} className="hahmo-sisaan viive-6 absolute bottom-[3%] left-[4%] h-[68%] max-h-[520px]">
        <Matti alt={t.teacherAlt} puhuu={puhuu && r.kuka === "matti"} sivulle={mattiSivulle} vilkuttaa={i === 0 || (viimeinen && puhuu)} />
      </div>
      {/* Kupla ja Claus samassa sarakkeessa: kupla pysyy Clausin yläpuolella, ja sarake alkaa
          Matin vilkuttavan käden oikealta puolelta kaikilla leveyksillä. */}
      <div className="absolute bottom-[5%] right-[1%] flex w-[52%] max-w-[270px] flex-col items-end">
        <div
          className={`kupla ${r.kuka === "claus" ? "kupla-claus" : "kupla-matti"} kupla-pop viive-10 mb-4 grid text-left !px-3 text-[12.5px] min-[440px]:!px-4 min-[440px]:text-[14px] md:max-lg:!px-3 md:max-lg:text-[12.5px] lg:text-[15px]`}
        >
          {t.lines.map((l, n) => (
            <p
              key={l.teksti}
              aria-hidden={n !== i}
              className={`col-start-1 row-start-1 self-center transition-opacity duration-200 ${n === i ? "opacity-100 delay-100" : "invisible opacity-0"}`}
            >
              <span className="sr-only">{l.kuka === "claus" ? "Claus: " : "Matti: "}</span>
              {l.linkki ? (
                <>
                  <a href={t.contact} className="relative z-10 underline decoration-2 underline-offset-[3px] hover:text-[#0e7490]">
                    {l.linkki}
                  </a>
                  {l.teksti.slice(l.linkki.length)}
                </>
              ) : (
                l.teksti
              )}
            </p>
          ))}
          <button
            type="button"
            onClick={() => {
              setAuto(false);
              setI((n) => (n + 1) % t.lines.length);
            }}
            className="absolute inset-0 cursor-pointer rounded-[15px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[5px] focus-visible:outline-syaani-400"
          >
            <span className="sr-only">{t.next}</span>
          </button>
        </div>
        <div ref={clausRef} className={`hahmo-sisaan viive-8 w-full ${r.kuka === "matti" ? "hk-epailee" : ""}`}>
          <Claus alt={t.clausAlt} puhuu={puhuu && r.kuka === "claus"} tervehtii={i === 0} viuhtoo={puhuu && r.kuka === "claus" && i > 0} />
        </div>
      </div>
    </div>
  );
}
