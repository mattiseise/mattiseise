import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import VideoSoitin from "@/components/VideoSoitin";
import { VIDEOS } from "@/lib/esitykset";
import { BASE, PERSON, breadcrumbLd } from "@/lib/schema";

/** src/content/videot/<slug>.json, jonka tekee scripts/julkaise-video.py. */
export type VideoSisalto = {
  kesto: number;
  luvut: { id: string; nimi: string; alku: number; puhe: { puhuja: string; teksti: string }[] }[];
};

const tiedot = (slug: string) => {
  const v = VIDEOS.find((x) => x.slug === slug)!;
  return { v, title: v.fi.title, url: `${BASE}${v.href}`, kansio: `/esitykset/${slug}` };
};

export function videoMetadata(slug: string, description: string): Metadata {
  const { title, url, kansio } = tiedot(slug);
  return {
    title: `${title} · Matti Seise`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "video.other",
      siteName: "Matti Seise",
      locale: "fi_FI",
      images: [{ url: `${BASE}${kansio}/og.jpg`, width: 1200, height: 630, type: "image/jpeg", alt: `Videon kansi: ${title}` }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Animaatiovideon oma sivu: video, luvut ja käsikirjoitus tekstinä. */
export default function VideoSivu({
  slug,
  video,
  description,
  uploadDate,
}: {
  slug: string;
  video: VideoSisalto;
  description: string;
  uploadDate: string;
}) {
  const { v, title, url, kansio } = tiedot(slug);
  const { kesto, luvut } = video;
  const seuraava = VIDEOS[(VIDEOS.indexOf(v) + 1) % VIDEOS.length];
  const videoLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: title,
    description,
    thumbnailUrl: [`${BASE}${kansio}/juliste.jpg`],
    uploadDate,
    duration: `PT${Math.floor(kesto / 60)}M${kesto % 60}S`,
    contentUrl: `${BASE}${kansio}/${slug}.mp4`,
    url,
    inLanguage: "fi",
    author: PERSON,
    transcript: luvut.flatMap((l) => l.puhe.map((p) => p.teksti)).join(" "),
    hasPart: luvut.map((l, i) => ({
      "@type": "Clip",
      name: l.nimi,
      startOffset: Math.round(l.alku),
      endOffset: Math.round(luvut[i + 1]?.alku ?? kesto),
      url: `${url}#luvut`,
    })),
  };
  const breadcrumb = breadcrumbLd([
    { name: "Etusivu", item: `${BASE}/` },
    { name: "Videot ja esitykset", item: `${BASE}/esitykset` },
    { name: title },
  ]);
  return (
    <main id="sisalto" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([videoLd, breadcrumb]) }} />
      <Nav locale="fi" alternateHref="/en#videot" />

      <article className="px-5 pb-16 pt-10 md:px-10 md:pb-24 md:pt-14">
        <div className="mx-auto max-w-[1040px]">
          <p className="eyebrow">
            Video · {luvut.length} lukua · {v.minutes} min
          </p>
          <h1 className="h1 mt-4 text-teksti-50">{title}</h1>
          <p className="lead mb-8 mt-4 max-w-[42em]">{v.fi.lead ?? v.fi.blurb}</p>

          <VideoSoitin
            src={`${kansio}/${slug}.mp4`}
            poster={`${kansio}/juliste.jpg`}
            title={title}
            luvut={luvut.map(({ id, nimi, alku }) => ({ id, nimi, alku }))}
          />

          <details className="card mt-12 !p-0">
            <summary className="cursor-pointer px-6 py-5 text-[18px] font-bold text-teksti-50 hover:text-syaani-300">
              Lue käsikirjoitus tekstinä
            </summary>
            <div className="border-t border-teksti-50/10 px-6 pb-8 pt-2">
              {luvut.map((l) => (
                <section key={l.id} className="mt-7">
                  <h2 className="font-sans text-[18px] font-bold leading-[1.35] text-teksti-50">{l.nimi}</h2>
                  {l.puhe.map((p, i) => (
                    <p key={i} className="mt-2.5 max-w-[42em] text-[16px] leading-[1.7] text-teksti-200">
                      <strong className="text-syaani-400">{p.puhuja}:</strong> {p.teksti}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </details>

          <a
            href={seuraava.href}
            className="card card-hover-lift group mt-12 grid items-center gap-5 !p-5 sm:grid-cols-[260px_1fr]"
            style={{ ["--c" as string]: seuraava.color }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- staattinen kansikuva public-kansiosta */}
            <img
              src={`/esitykset/${seuraava.slug}/kansi.jpg`}
              width={960}
              height={540}
              alt=""
              loading="lazy"
              className="block aspect-video h-auto w-full rounded-[6px]"
            />
            <span className="block">
              <span className="eyebrow-sm block" style={{ color: seuraava.color }}>
                Seuraava video · {seuraava.minutes} min
              </span>
              <span className="mt-2 block font-display text-[28px] text-teksti-50" style={{ lineHeight: "var(--display-lh)" }}>
                {seuraava.fi.title}
              </span>
              <span className="mt-1 block text-[15px] text-teksti-300">{seuraava.fi.tagline}</span>
              <span className="mt-3 block text-[14.5px] font-bold text-syaani-400 group-hover:text-syaani-300">
                Katso video <span aria-hidden>→</span>
              </span>
            </span>
          </a>

          <p className="mt-10">
            <Link href="/esitykset" className="text-[15.5px] font-bold text-syaani-400 hover:text-syaani-300">
              Kaikki videot ja esitykset <span aria-hidden>→</span>
            </Link>
          </p>
        </div>
      </article>

      <Footer locale="fi" />
    </main>
  );
}
