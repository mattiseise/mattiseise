import type { Locale } from "@/lib/blog";
import { aiperusteetUrl } from "@/lib/links";

const strings = {
  fi: {
    eyebrow: "Helsinki · opetus · tekoäly · automaatio",
    title: "Rakennan tekoälystä",
    words: ["oikeita työkaluja.", "parempaa opetusta.", "vähemmän klikkailua."],
    lead: "Olen erityisopettaja ja koodari. Käytän tekoälyä töissä joka päivä: kurssien rakentamiseen, arvioinnin suunnitteluun, Wilma- ja itslearning-rutiineihin sekä omiin agentteihin, jotka tekevät oikeaa työtä taustalla.",
    cta1: "Kysy koulutuksesta",
    cta2: "Katso, mitä olen tehnyt",
    tags: [
      "Tekoälykoulutukset",
      "AI-agentit",
      "Selainautomaatio",
      "Pedagoginen suunnittelu",
    ],
    liveTitle: "Hermes-agentti · tuotannossa",
    liveMsg: "Aamubriiffit, varaukset ja muut rutiinit ✓",
    teacherAlt: "Piirretty opettajahahmo vilkuttaa",
    clausAlt: "Claus-rapu, Matin tekoälyavustaja",
    stats: [
      { value: "15+ v", label: "ammatillista opetusta" },
      { value: "27", label: "avointa oppituntia tekoälystä", href: aiperusteetUrl("hero-stat") },
      { value: "19 000+", label: "opettajan yhteisön ylläpitäjä" },
      { value: "OPH", label: "tekoälytyöryhmän jäsen" },
    ],
  },
  en: {
    eyebrow: "Helsinki · teaching · AI · automation",
    title: "I turn AI into",
    words: ["real tools.", "better teaching.", "less clicking."],
    lead: "I'm a special education teacher who codes. I use AI every day for course production, assessment design, Wilma and itslearning routines, and personal agents that do actual background work.",
    cta1: "Ask about training",
    cta2: "See what I've built",
    tags: ["AI training", "AI agents", "Browser automation", "Pedagogical design"],
    liveTitle: "Hermes agent · in production",
    liveMsg: "Morning briefs, bookings and other routines ✓",
    teacherAlt: "Cartoon teacher waving",
    clausAlt: "Claus the crab, Matti's AI assistant",
    stats: [
      { value: "15+ yrs", label: "of vocational teaching" },
      { value: "27", label: "open AI lessons published", href: aiperusteetUrl("hero-stat-en") },
      { value: "19,000+", label: "teacher community admin" },
      { value: "EDUFI", label: "national AI working group member" },
    ],
  },
} as const;

const STAT_COLORS = ["#22d3ee", "#f0459b", "#fbbf24", "#a3e635"];

export default function Hero({ locale = "fi" }: { locale?: Locale }) {
  const t = strings[locale];
  const prefix = locale === "en" ? "/en" : "";
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-16 md:px-10 md:pb-[72px] md:pt-24">
      <div
        aria-hidden
        className="pisteet pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_80%_at_30%_20%,#000,transparent_75%)]"
      />
      <div className="container-narrow relative grid items-center gap-10 md:grid-cols-11 md:gap-14">
        <div className="md:col-span-6">
          <p className="eyebrow fade-up fade-up-1">{t.eyebrow}</p>
          <h1 className="fade-up fade-up-2 mt-[22px] font-display text-[clamp(34px,4.2vw,58px)] leading-[1.12] tracking-[0.01em]">
            {t.title}
            <br />
            <span className="inline-block h-[1.15em] overflow-hidden align-bottom">
              <span className="block animate-word-cycle text-syaani-400">
                {[...t.words, t.words[0]].map((w, i) => (
                  <span
                    key={i}
                    aria-hidden={i > 0}
                    className="block h-[1.15em] whitespace-nowrap"
                  >
                    {w}
                  </span>
                ))}
              </span>
            </span>
          </h1>
          <p className="fade-up fade-up-3 mt-[26px] max-w-[32em] text-lg leading-[1.7] text-teksti-200">
            {t.lead}
          </p>
          <div className="fade-up fade-up-4 mt-9 flex flex-wrap gap-3.5">
            <a href={`${prefix}/#koulutukset`} className="btn-primary">
              {t.cta1}
            </a>
            <a href={`${prefix}/#projektit`} className="btn-outline">
              {t.cta2}
            </a>
          </div>
          <div className="fade-up fade-up-5 mt-11 flex flex-wrap gap-x-[22px] gap-y-2 text-sm text-teksti-400">
            {t.tags.map((tag) => (
              <span key={tag}>· {tag}</span>
            ))}
          </div>
        </div>

        <div className="fade-up fade-up-3 relative md:col-span-5">
          {/* Sarjakuvaruutu: opettaja (Matin karikatyyri) ja Claus-rapu samoista hahmoista kuin esityksissä. */}
          <div className="ruutu relative mx-auto aspect-[4/4.3] w-full max-w-[460px] overflow-hidden bg-yo-800 md:max-w-none">
            <div aria-hidden className="sateet absolute inset-0" />
            <div aria-hidden className="pisteet absolute inset-0" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[17%] border-t-[3px] border-muste bg-yo-700" />
            <p className="absolute left-4 top-4 flex -rotate-1 items-center gap-[7px] border-[2.5px] border-muste bg-ruutu px-2.5 py-1 text-[12px] font-extrabold uppercase tracking-[0.1em] text-muste shadow-[3px_3px_0_0_#22d3ee]">
              <span
                aria-hidden
                className="inline-block h-[7px] w-[7px] animate-blink-dot rounded-full bg-rapu"
              />
              {t.liveTitle}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hahmot/matti-vilkutus.webp"
              alt={t.teacherAlt}
              width={371}
              height={658}
              className="hahmo-sisaan viive-6 absolute bottom-[3%] left-[4%] h-[68%] max-h-[520px] w-auto"
            />
            {/* Kupla ja Claus samassa sarakkeessa: kupla pysyy Clausin yläpuolella, ja sarake alkaa
                Matin vilkuttavan käden oikealta puolelta kaikilla leveyksillä. */}
            <div className="absolute bottom-[5%] right-[1%] flex w-[52%] max-w-[270px] flex-col items-end">
              <p className="kupla kupla-oikea kupla-pop viive-10 mb-3 mr-[4%] !px-3 text-[12px] min-[440px]:!px-4 min-[440px]:text-[14px] md:max-lg:!px-3 md:max-lg:text-[12px] lg:text-[15px]">
                {t.liveMsg}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hahmot/claus-vilkutus.webp"
                alt={t.clausAlt}
                width={491}
                height={392}
                className="hahmo-sisaan viive-8 h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container-narrow relative mt-16">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {t.stats.map((s, i) => {
            const body = (
              <>
                <p className="font-display text-[34px] text-syaani-400" style={{ lineHeight: "var(--display-lh)" }}>
                  {s.value}
                </p>
                <p className="mt-1 text-[13.5px] leading-[1.45] text-teksti-300">
                  {s.label}
                </p>
              </>
            );
            return "href" in s ? (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="card card-hover-lift group block !p-4 md:!p-5"
                style={{ ["--c" as string]: STAT_COLORS[i % STAT_COLORS.length] }}
              >
                <span className="sr-only">Tekoälyn perusteet -kurssi</span>
                {body}
              </a>
            ) : (
              <div
                key={s.label}
                className="card !p-4 md:!p-5"
                style={{ ["--c" as string]: STAT_COLORS[i % STAT_COLORS.length] }}
              >
                {body}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
