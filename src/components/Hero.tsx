import type { Locale } from "@/lib/blog";
import { aiperusteetUrl } from "@/lib/links";
import HeroKeskustelu, { HeroKohtaukset, HeroOtsikko, type Kohtaus } from "@/components/HeroKeskustelu";

const strings = {
  fi: {
    eyebrow: "Helsinki · opetus · tekoäly · automaatio",
    title: "Rakennan tekoälystä",
    titleKaikki: "Rakennan tekoälystä oikeita työkaluja, parempaa opetusta ja vähemmän klikkailua.",
    lead: "Olen erityisopettaja ja koodari. Käytän tekoälyä töissä joka päivä: kursseihin, arvioinnin suunnitteluun, Wilman ja itslearningin rutiineihin sekä omiin agentteihin.",
    cta1: "Kysy koulutuksesta",
    cta2: "Katso, mitä olen tehnyt",
    tags: [
      "Tekoälykoulutukset",
      "AI-agentit",
      "Selainautomaatio",
      "Pedagoginen suunnittelu",
    ],
    liveTitle: "Claus · Hermes-agentti",
    kohtaukset: [
      {
        otsikko: "oikeita työkaluja.",
        repliikit: [
          { kuka: "claus", kenelle: "sinä", teksti: "Hei! Olen Claus, Matin tekoälyapuri." },
          { kuka: "claus", kenelle: "sinä", teksti: "Vahdin matkavarauksia, kun\u00a0Matti nukkuu." },
          { kuka: "matti", kenelle: "toinen", teksti: "Kuulin kyllä." },
        ],
      },
      {
        otsikko: "parempaa opetusta.",
        repliikit: [
          { kuka: "matti", kenelle: "sinä", teksti: "Rakennan kursseja tekoälyn avulla. Opetan itse." },
          { kuka: "claus", kenelle: "sinä", teksti: "Matti hoitaa puheen. Minä hoidan rutiinit." },
        ],
      },
      {
        otsikko: "vähemmän klikkailua.",
        repliikit: [
          { kuka: "claus", kenelle: "sinä", teksti: "Kokoan aamulla Matin päivän asiat valmiiksi." },
          { kuka: "claus", kenelle: "sinä", teksti: "Mikä rutiini vie sinulta eniten aikaa?" },
          { kuka: "matti", kenelle: "sinä", teksti: "Kerro meille. Siitä\u00a0on\u00a0hyvä aloittaa.", linkki: "Kerro meille." },
        ],
      },
    ] as readonly Kohtaus[],
    courseName: "Tekoälyn perusteet -kurssi",
    clausNext: "Seuraava repliikki",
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
    titleKaikki: "I turn AI into real tools, better teaching and less clicking.",
    lead: "I'm a special education teacher who codes. I use AI every day for courses, assessment design, Wilma and itslearning routines, and my own agents.",
    cta1: "Ask about training",
    cta2: "See what I've built",
    tags: ["AI training", "AI agents", "Browser automation", "Pedagogical design"],
    liveTitle: "Claus · Hermes agent",
    kohtaukset: [
      {
        otsikko: "real tools.",
        repliikit: [
          { kuka: "claus", kenelle: "sinä", teksti: "Hi! I'm Claus, Matti's AI assistant." },
          { kuka: "claus", kenelle: "sinä", teksti: "I watch travel bookings while Matti sleeps." },
          { kuka: "matti", kenelle: "toinen", teksti: "I heard that." },
        ],
      },
      {
        otsikko: "better teaching.",
        repliikit: [
          { kuka: "matti", kenelle: "sinä", teksti: "I build courses with AI. I\u00a0do the teaching myself." },
          { kuka: "claus", kenelle: "sinä", teksti: "Matti does the talking. I do the routine work." },
        ],
      },
      {
        otsikko: "less clicking.",
        repliikit: [
          { kuka: "claus", kenelle: "sinä", teksti: "I get Matti's day sorted every morning." },
          { kuka: "claus", kenelle: "sinä", teksti: "Which routine task takes most of your time?" },
          { kuka: "matti", kenelle: "sinä", teksti: "Tell us. That's a good place to start.", linkki: "Tell us." },
        ],
      },
    ] as readonly Kohtaus[],
    courseName: "AI Fundamentals course",
    clausNext: "Next line",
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
    <section className="relative overflow-hidden px-5 pb-16 pt-8 md:px-10 md:pb-[72px] md:pt-24">
      <div
        aria-hidden
        className="pisteet pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_80%_at_30%_20%,#000,transparent_75%)]"
      />
      <HeroKohtaukset kohtaukset={t.kohtaukset}>
        <div className="container-narrow relative grid items-center gap-8 md:grid-cols-11 md:gap-14">
          <div className="min-w-0 md:col-span-6">
            <p className="eyebrow fade-up fade-up-1 max-md:!text-[10.5px] max-md:!tracking-[0.08em]">{t.eyebrow}</p>
            <h1 className="fade-up fade-up-2 mt-4 md:mt-[22px] font-display text-[clamp(34px,4.2vw,58px)] max-[359px]:text-[30px] leading-[1.12] tracking-[0.01em]">
              {/* Ruudunlukija saa koko lauseen kerralla; vaihtuva rivi on vain näkeville. */}
              <span className="sr-only">{t.titleKaikki}</span>
              <span aria-hidden>
                {t.title}
                <HeroOtsikko />
              </span>
            </h1>
            <p className="fade-up fade-up-3 mt-4 max-w-[32em] text-[16.5px] leading-[1.6] md:mt-[26px] md:text-lg md:leading-[1.7] text-teksti-200">
              {t.lead}
            </p>
            <div className="fade-up fade-up-4 mt-6 flex flex-wrap gap-x-2.5 gap-y-3.5 md:mt-9 md:gap-3.5">
              <a href={`${prefix}/#koulutukset`} className="btn-primary max-md:!px-3 max-md:!py-2.5 max-md:!text-[15px]">
                {t.cta1}
              </a>
              <a href={`${prefix}/#projektit`} className="btn-outline max-md:!px-3 max-md:!py-2.5 max-md:!text-[12.5px]">
                {t.cta2}
              </a>
            </div>
            <div className="fade-up fade-up-5 mt-11 hidden md:flex flex-wrap gap-x-[22px] gap-y-2 text-sm text-teksti-400">
              {t.tags.map((tag) => (
                <span key={tag}>· {tag}</span>
              ))}
            </div>
          </div>

          <div className="fade-up fade-up-3 relative min-w-0 md:col-span-5">
            {/* Sarjakuvaruutu: opettaja (Matin karikatyyri) ja Claus-rapu samoista hahmoista kuin esityksissä. */}
            <div className="hero-ruutu ruutu relative mx-auto aspect-[4/4.3] w-full max-w-[460px] overflow-hidden bg-yo-800 md:max-w-none">
              <div aria-hidden className="sateet absolute inset-0" />
              <div aria-hidden className="pisteet absolute inset-0" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-[17%] border-t-[3px] border-muste bg-yo-700" />
              <p className="absolute left-4 top-4 flex -rotate-1 items-center gap-[7px] border-[2.5px] border-muste bg-ruutu whitespace-nowrap px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.08em] min-[375px]:text-[12px] min-[375px]:tracking-[0.1em] md:max-lg:text-[10.5px] md:max-lg:tracking-[0.08em] text-muste shadow-[3px_3px_0_0_#22d3ee]">
                <span
                  aria-hidden
                  className="inline-block h-[7px] w-[7px] rounded-full bg-rapu"
                />
                {t.liveTitle}
              </p>
              <HeroKeskustelu
                t={{
                  next: t.clausNext,
                  teacherAlt: t.teacherAlt,
                  clausAlt: t.clausAlt,
                  contact: `${prefix}/#yhteys`,
                }}
              />
            </div>
          </div>
        </div>
      </HeroKohtaukset>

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
                <span className="sr-only">{t.courseName}</span>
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
