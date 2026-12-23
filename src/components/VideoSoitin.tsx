"use client";

import { useRef, useState } from "react";

export type VideoLuku = { id: string; nimi: string; alku: number };

const aika = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Video ja sen luvut. Luvun painike siirtää videon luvun alkuun ja käynnistää sen. */
export default function VideoSoitin({
  src,
  poster,
  title,
  luvut,
}: {
  src: string;
  poster: string;
  title: string;
  luvut: readonly VideoLuku[];
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [aloitettu, setAloitettu] = useState(false);
  const [nyt, setNyt] = useState(0);
  // Soiva luku on viimeinen, jonka alku on ohitettu
  const soiva = aloitettu ? luvut.reduce((a, l, i) => (l.alku <= nyt + 0.05 ? i : a), 0) : -1;

  const toista = (alku?: number) => {
    const v = video.current;
    if (!v) return;
    if (alku !== undefined) {
      v.currentTime = alku;
      setNyt(alku);
    }
    setAloitettu(true);
    void v.play().catch(() => {}); // selain voi estää toiston; silloin videon omat ohjaimet jäävät käyttöön
  };

  return (
    <>
      <div className="ruutu relative overflow-hidden bg-muste" style={{ ["--c" as string]: "#60a5fa" }}>
        <video
          ref={video}
          className="block aspect-video h-auto w-full"
          controls={aloitettu}
          playsInline
          preload="metadata"
          poster={poster}
          aria-label={`Video: ${title}`}
          onPlay={() => setAloitettu(true)}
          onTimeUpdate={(e) => setNyt(e.currentTarget.currentTime)}
        >
          <source src={src} type="video/mp4" />
          Selaimesi ei näytä videota. <a href={src}>Lataa video tiedostona</a>.
        </video>
        {!aloitettu && (
          <button
            type="button"
            onClick={() => toista()}
            aria-label={`Katso video: ${title}`}
            className="group absolute inset-0 grid h-full w-full items-start justify-items-end p-3 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-syaani-400 md:p-8"
          >
            <span
              aria-hidden
              className="grid h-14 w-14 place-items-center rounded-full border-[3px] border-muste bg-syaani-400 pl-1 text-[24px] text-muste shadow-[5px_5px_0_0_#f0459b] transition-transform duration-200 group-hover:scale-110 md:h-24 md:w-24 md:text-[40px]"
            >
              ▶
            </span>
          </button>
        )}
      </div>

      <h2 id="luvut" className="mt-12 scroll-mt-24 font-display text-[30px] text-teksti-50" style={{ lineHeight: "var(--display-lh)" }}>
        Luvut
      </h2>
      <ol className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {luvut.map((l, i) => (
          <li key={l.id}>
            <button
              type="button"
              onClick={() => {
                toista(l.alku);
                video.current?.scrollIntoView({ block: "center", behavior: "smooth" });
              }}
              aria-current={i === soiva ? "true" : undefined}
              className={`flex w-full items-baseline gap-3 border-[2.5px] px-4 py-2.5 text-left text-[15.5px] font-bold leading-[1.4] transition-colors ${
                i === soiva
                  ? "border-syaani-400 bg-yo-700 text-syaani-300"
                  : "border-teksti-50/20 bg-yo-800 text-teksti-100 hover:border-ruutu hover:text-teksti-50"
              }`}
            >
              <span className="min-w-[3.1em] font-normal tabular-nums text-teksti-300">{aika(l.alku)}</span>
              <span>{l.nimi}</span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
