"use client";

import { useCallback, useRef, useState } from "react";
import { useElava } from "@/components/elava";

/** Videokortin kansi, joka herää muutamaksi sekunniksi eloon ilman ääntä. Näyte: public/esitykset/<slug>/nayte.mp4. */
export default function VideoNayte({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [kay, setKay] = useState(false);
  const aloita = useCallback(() => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {}); // selain voi estää toiston; silloin kansikuva jää näkyviin
  }, []);
  const lopeta = useCallback(() => {
    video.current?.pause();
    setKay(false);
  }, []);
  useElava(ref, "kortti", aloita, lopeta);
  return (
    <div ref={ref} className="relative aspect-video overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- staattinen jakokuva public-kansiosta */}
      <img src={`/esitykset/${slug}/kansi.jpg`} width={960} height={540} alt="" loading="lazy" className="block h-full w-full object-cover" />
      <video
        ref={video}
        aria-hidden
        tabIndex={-1}
        muted
        loop
        playsInline
        preload="none"
        src={`/esitykset/${slug}/nayte.mp4`}
        onPlaying={() => setKay(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${kay ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
