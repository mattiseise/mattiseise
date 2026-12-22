import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import VideoSoitin from "@/components/VideoSoitin";
import video from "@/content/videot/agenttiputki.json";
import { VIDEOS } from "@/lib/esitykset";
import { BASE, PERSON, breadcrumbLd } from "@/lib/schema";

/** Animaatiovideo agenttiputkesta. Tiedostot ja src/content/videot/agenttiputki.json tekee scripts/julkaise-video.py. */
const v = VIDEOS.find((x) => x.slug === "agenttiputki")!;
const title = v.fi.title;
const description =
  "Video siitä, miten tekoälyagentit suunnittelevat, rakentavat ja tarkastavat opetusmateriaalia ja miksi opettaja hyväksyy jokaisen julkaistavan sisällön.";
const url = `${BASE}${v.href}`;
const kansio = "/esitykset/agenttiputki";

export const metadata: Metadata = {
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

export default function Page() {
  const { kesto, luvut } = video;
  const videoLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: title,
    description,
    thumbnailUrl: [`${BASE}${kansio}/juliste.jpg`],
    uploadDate: "2026-12-23T00:00:00+02:00",
    duration: `PT${Math.floor(kesto / 60)}M${kesto % 60}S`,
    contentUrl: `${BASE}${kansio}/agenttiputki.mp4`,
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
          <p className="lead mb-8 mt-4 max-w-[42em]">{v.fi.blurb}</p>

          <VideoSoitin
            src={`${kansio}/agenttiputki.mp4`}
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
