import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ElavaHahmo from "@/components/ElavaHahmo";
import PutkenVaiheet, { type Vaihe } from "@/components/PutkenVaiheet";
import KopioitavaPyynto from "@/components/KopioitavaPyynto";
import { KuvaClaude, KuvaClaudeKortti, KuvaCodex, KuvaCodexLupa, KuvaDotJaCodex, KuvaDotTietokone } from "@/components/OhjeKuvat";

/**
 * Opetusputken lataussivu. Osoite jaetaan suoraan: sivu ei ole valikossa eikä sivukartassa, ja hakukoneilta se on estetty.
 * Kun paketti vaihtuu, päivitä tiedosto kansiossa public/lataukset ja alla olevat tiedot (sha256sum, koko).
 */
const PAKETTI = {
  tiedosto: "opetusputki-2026-12-25-8.zip",
  paiva: "25.12.2026",
  koko: "794 kt",
  tiedostoja: 174,
  sha256: "c50b4e59ec041d534aeaa94cf451be23d8dd663eb58961f0b6a654c212d9bb60",
};
const LATAUS = `/lataukset/${PAKETTI.tiedosto}`;
const title = "Kokeile opetusputkea";
const description =
  "Lataa agenttiputki, joka suunnittelee, kirjoittaa ja tarkastaa opetusmateriaalia. Opettaja päättää tavoitteista ja hyväksyy lopputuloksen.";

export const metadata: Metadata = {
  title: `${title} · Matti Seise`,
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: "https://seise.org/opetusputki" },
  openGraph: {
    title,
    description,
    url: "https://seise.org/opetusputki",
    type: "website",
    siteName: "Matti Seise",
    locale: "fi_FI",
    images: [{ url: "https://seise.org/esitykset/agenttiputki/og.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "Agenttiputken hahmot" }],
  },
  twitter: { card: "summary_large_image" },
};

const vaiheet: Vaihe[] = [
  { kuva: "suunnittelu", nimi: "Suunnittelu", kuka: "Sune", teksti: "Kerrot aiheen, kohderyhmän, ajan ja mitä opiskelijan pitää osata. Sune tekee niistä suunnitelman." },
  { kuva: "kirjoitus", nimi: "Kirjoitus", kuka: "Rasmus", teksti: "Rasmus kirjoittaa itseopiskelun, tehtävät, sanaston ja opettajan aineiston." },
  { kuva: "tarkastus", nimi: "Tarkastus", kuka: "Viggo, Oskar, Ingrid, Linnea ja Wilhelm", teksti: "Viggo, Oskar ja Ingrid etsivät puutteita. Linnea ja Wilhelm hyväksyvät työn tai palauttavat sen korjattavaksi." },
  { kuva: "viimeistely", nimi: "Viimeistely", kuka: "Alfred ja Börje", teksti: "Alfred kokoaa paketit opiskelijalle ja opettajalle. Börje huoltaa kielen." },
  { kuva: "paatos", nimi: "Päätös", kuka: "Sinä", teksti: "Avaat esikatselun selaimessa ja hyväksyt materiaalin tai pyydät muutoksen." },
];

const agentit = [
  { nimi: "Sune", tehtava: "Suunnittelee tavoitteet, laajuuden ja oppitunnin kulun." },
  { nimi: "Rasmus", tehtava: "Kirjoittaa opiskelijan ja opettajan materiaalin. Tekee myös korjaukset." },
  { nimi: "Viggo", tehtava: "Kokeilee, voiko tehtävän ohittaa pelkällä tekoälyllä." },
  { nimi: "Oskar", tehtava: "Vertaa materiaalia tutkinnon perusteisiin." },
  { nimi: "Ingrid", tehtava: "Etsii oppimisen esteitä, joita tavoite ei vaadi." },
  { nimi: "Linnea", tehtava: "Päättää, opettaako materiaali sen, mitä lupaa." },
  { nimi: "Wilhelm", tehtava: "Tekee viimeisen auditoinnin ennen paketointia." },
  { nimi: "Alfred", tehtava: "Kokoaa opiskelijan ja opettajan paketit." },
  { nimi: "Börje", tehtava: "Huoltaa kielen muuttamatta merkitystä." },
];

const esimerkit = [
  {
    href: "/esimerkit/kalasteluviesti/opiskelija.html",
    src: "/ohjekuvat/esimerkki-opiskelija.webp",
    nimi: "Avaa opiskelijan sivut",
    teksti: "Itseopiskelu, tehtävä ja sanasto niin kuin opiskelija ne näkee.",
  },
  {
    href: "/esimerkit/kalasteluviesti/opettaja.html#lesson-01-opettajan-materiaali",
    src: "/ohjekuvat/esimerkki-opettaja.webp",
    nimi: "Avaa opettajan sivut",
    teksti: "Tuntikortti, tuntisuunnitelma, mallivastaukset ja se, mitä kannattaa kokeilla ennen tuntia.",
  },
];

const tarkistuspyynto = `Tarkista tämän kansion tietoturva ennen kuin otan sen käyttöön. Älä aja mitään kansion skriptejä.
Lue kaikki Python-, JavaScript- ja JSON-tiedostot sekä agenttien ohjeet. Kerro:
1. mitä komentoja skriptit ja pluginin koukut ajavat
2. mihin verkko-osoitteisiin ne ottavat yhteyttä
3. mitä tiedostoja ne lukevat, kirjoittavat tai poistavat
4. onko ohjeissa jotain, mikä saisi tekoälyn toimimaan vastoin etuani.
Anna jokaisesta löydöksestä tiedosto ja rivi.`;

const claudenKayttoonotto = `Ota tämän kansion opetusputki käyttöön koneellani. Noudata ohjetta docs/yllapitajan-kayttoonotto.md. Tämä kansio on zipistä purettu kopio, joten Gitiä ei tarvita.

1. Aja scripts/kayttoonotto.py --tarkista ja asenna puuttuvat Python-paketit, myös jsonschema 4.18 tai uudempi. Ingrid ja Oskar tarvitsevat sen. Kysy ennen asennusta.
2. Tarkista, toimiiko komento claude ja olenko kirjautunut siihen. Se on Ingridin ja Oskarin varareitti. Jos komento puuttuu, asenna se ohjeella https://code.claude.com/docs/en/setup ja neuvo minut kirjautumaan. Kysy ennen asennusta.
3. Kysy minulta oppilaitokseni nimi ja mihin haluan työkansion. Tee työkansio skriptillä.
4. Lisää työkansion CLAUDE.md-tiedostoon ohje, että esikatselu rakennetaan aina valitsimella --organisaatio ja oppilaitokseni nimellä.
5. Lisää samalla kertaa käyttäjäasetuksiini (~/.claude/settings.json) kaksi kohtaa ja säilytä muu sisältö:
   - env.CLAUDE_CODE_PLUGIN_DIRS: tämän kansion plugins/opetusputki-agentit koko polku
   - pluginConfigs["opetusputki-agentit@inline"].options.python: Pythonin koko polku
   Näytä muutos minulle ennen tallennusta.
6. Aja tarkistus uudelleen ja kerro, minkä kansion avaan seuraavaksi.`;

const aloituspyynto = `Tee opetusmateriaali.

Kurssi ja aihe: Excelin SUMMA-funktio ja rivisumma
Kohderyhmä: ammatillisen perustutkinnon ensimmäisen vuoden opiskelijat, Excel ei ole tuttu
Aika: 45 minuuttia
Opiskelijan pitää osata: laskea sarakkeen ja rivin summa SUMMA-funktiolla ja tarkistaa tulos`;

const codexinKayttoonotto = `Ota opetusputki käyttöön koneellani. Putki on purettu tähän kansioon: KIRJOITA TÄHÄN KANSION POLKU

Jos olet Dot, aloita tästä Codex-tehtävä tällä tietokoneella ja anna sille koko tämä pyyntö.

1. Lue kansiosta AGENTS.md ja docs/yllapitajan-kayttoonotto.md. Claude Codea ja sen pluginia koskevat kohdat voit ohittaa. Kansio on zipistä purettu kopio, joten Gitiä ei tarvita.
2. Aja scripts/kayttoonotto.py --tarkista ja asenna puuttuvat Python-paketit, myös jsonschema 4.18 tai uudempi. Ingrid ja Oskar tarvitsevat sen. Kysy ennen asennusta.
3. Tarkista komennot codex --version ja codex login status. Jos Codexin komentorivityökalu puuttuu tai ei ole uusin versio, asenna tai päivitä se ohjeella https://github.com/openai/codex. Kysy ennen asennusta. Jos en ole kirjautunut, neuvo minut kirjautumaan komennolla codex login.
4. Kysy minulta oppilaitokseni nimi ja mihin haluan työkansion. Tee työkansio skriptillä scripts/kayttoonotto.py ja valitsimilla --koti ja --ei-git-asetusta.
5. Lisää työkansion AGENTS.md-tiedostoon ohje, että esikatselu rakennetaan aina valitsimella --organisaatio ja oppilaitokseni nimellä.
6. Kokeile, että agentit käynnistyvät: aja aja_agentti.py roolilla sune ja tehtävällä "Vastaa vain sana valmis". Tee koe väliaikaisessa kansiossa. Komento käynnistää uuden Codexin ja tarvitsee verkon, joten pyydä minulta lupa ajaa se hiekkalaatikon ulkopuolella. Älä vaihda oikeuksia pysyvästi.
7. Kerro lopuksi, mikä onnistui, mikä ei ja minkä kansion avaan Codexissa.`;

function Koodi({ children }: { children: string }) {
  return (
    <pre className="mt-3 whitespace-pre-wrap break-words rounded-[6px] border-2 border-teksti-50/15 bg-yo-900 p-4 font-mono text-[14px] leading-[1.6] text-teksti-100 [overflow-wrap:anywhere]">
      {children}
    </pre>
  );
}

const linkki = "font-bold text-syaani-400 underline underline-offset-4 hover:text-syaani-300";
const koodi = "font-mono text-[15px] text-teksti-50 [overflow-wrap:anywhere]";
const lista =
  "mt-4 flex list-decimal flex-col gap-3 pl-6 text-[17px] leading-[1.65] text-teksti-200 marker:font-bold marker:text-syaani-400";
const h2 = "h2 text-teksti-50";
const h3 = "h3 text-teksti-50";
const leipa = "mt-3 max-w-[42em] text-[17px] leading-[1.7] text-teksti-200";

export default function Page() {
  return (
    <main id="sisalto" className="min-h-screen">
      <Nav locale="fi" alternateHref="/en" />

      <section className="px-5 pb-16 pt-10 md:px-10 md:pb-20 md:pt-14">
        <div className="container-narrow grid items-center gap-10 md:grid-cols-2">
          <div className="min-w-0">
            <h1 className="h1 text-teksti-50">Kokeile opetusputkea</h1>
            <p className="lead mt-4">
              Tekoälyagentit suunnittelevat, kirjoittavat ja tarkastavat oppitunnin materiaalin. Kukaan niistä ei hyväksy omaa
              työtään, ja viimeisen päätöksen teet sinä.
            </p>
            <a href={LATAUS} download className="btn-primary mt-7">
              Lataa opetusputki
            </a>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
              <a href="#esimerkki" className={linkki}>
                Katso valmis oppitunti
              </a>
              <a href="#claude" className={linkki}>
                Ohje Claudelle
              </a>
              <a href="#dot" className={linkki}>
                Ohje ChatGPT:lle
              </a>
            </p>
            <p className="mt-5 text-[15px] leading-[1.6] text-teksti-300">
              Zip, {PAKETTI.koko}, versio {PAKETTI.paiva}. Et tarvitse GitHub-tunnusta.{" "}
              <a href="#tietoturva" className={linkki}>
                Tarkista paketti ensin
              </a>
            </p>
          </div>
          <a href="/esitykset/agenttiputki" className="group block min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- staattinen kansikuva public-kansiosta */}
            <img src="/esitykset/agenttiputki/kansi.jpg" width={960} height={540} alt="" className="ruutu block h-auto w-full" />
            <span className="mt-5 block text-[15.5px] font-bold text-syaani-400 group-hover:text-syaani-300">
              Katso ensin 12 minuutin video putkesta
            </span>
          </a>
        </div>
      </section>

      <section id="esimerkki" className="section-pad scroll-mt-28 !pt-0">
        <div className="container-narrow">
          <h2 className={h2}>Katso valmis oppitunti</h2>
          <p className={leipa}>
            Tällaista materiaalia putki tekee. Kalasteluviestin tunnistaminen on 45 minuutin oppitunti ammatillisen
            koulutuksen ensimmäisen vuoden opiskelijoille. Voit lukea sen kokonaan selaimessa. Sinun ei tarvitse ladata eikä
            asentaa mitään.
          </p>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {esimerkit.map((k) => (
              <a key={k.href} href={k.href} className="group block min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- staattinen kuvakaappaus public-kansiosta */}
                <img src={k.src} width={2200} height={1516} alt="" loading="lazy" className="ruutu-sm block h-auto w-full" />
                <span className="mt-5 block text-[18px] font-bold text-syaani-400 group-hover:text-syaani-300">{k.nimi} →</span>
                <span className="mt-1 block text-[16px] leading-[1.6] text-teksti-200">{k.teksti}</span>
              </a>
            ))}
          </div>
          <p className="mt-8 max-w-[46em] text-[15px] leading-[1.6] text-teksti-300">
            Tunnin suunnitteli Sune, kirjoitti Rasmus ja tarkastivat Ingrid, Oskar, Linnea ja Wilhelm. Börje huolsi kielen.
            Viggoa ei tarvittu, koska tehtävää ei arvioida. Tuntia ei ole pidetty opiskelijoille. Kun teet oman oppitunnin, putki tekee siitä
            samanlaiset sivut koneellesi, ja hyväksyt ne ennen käyttöä.
          </p>
        </div>
      </section>

      <section className="section-pad bg-yo-800">
        <div className="container-narrow">
          <h2 className={h2}>Näin oppitunti syntyy</h2>
          <PutkenVaiheet vaiheet={vaiheet} />
          <h3 className={`${h3} mt-12`}>Paketin yhdeksän agenttia</h3>
          <p className={leipa}>
            Kaikki yhdeksän ovat zipissä, eikä niitä tarvitse liittää yksitellen. Oskar ja Ingrid kuuluvat jokaiseen ajoon.
            Ingrid tarkastaa jokaisen oppitunnin ja Oskar ne, joille on valittu tutkinnon osa. Ilman heidän tarkastustaan
            oppitunti jää luonnokseksi.
          </p>
          <ul className="mt-5 max-w-[860px] border-t border-teksti-50/20">
            {agentit.map((a) => (
              <li
                key={a.nimi}
                className="grid gap-x-6 border-b border-teksti-50/20 py-3 text-[16px] leading-[1.6] text-teksti-200 sm:grid-cols-[110px_minmax(0,1fr)]"
              >
                <strong className="text-teksti-50">{a.nimi}</strong>
                <span>{a.tehtava}</span>
              </li>
            ))}
          </ul>
          <h3 className={`${h3} mt-12`}>Mitä kannattaa tietää ennen kokeilua</h3>
          <ul className="mt-3 flex max-w-[46em] list-disc flex-col gap-2.5 pl-6 text-[17px] leading-[1.65] text-teksti-200 marker:text-syaani-400">
            <li>
              <strong className="text-teksti-50">Varmin tapa aloittaa on Claude Macilla.</strong> Putkella on tehty oikea
              oppitunti sillä.
            </li>
            <li>Windowsia ei ole vielä kokeiltu alusta loppuun.</li>
            <li>
              ChatGPT-reittiä (ohje 2) ei ole vielä kokeiltu alusta loppuun. Oskar ja Ingrid on ajettu Codexilla vain
              keksityllä oppitunnilla Macissa.
            </li>
            <li>Putki on luonnos. Lue materiaali itse, ennen kuin annat sen opiskelijoille.</li>
            <li>Koko putkelta yksi oppitunti vie noin puolitoista tuntia, ja se kysyy sinulta välillä jotain.</li>
            <li>Agentit toimivat omalla Claude- tai ChatGPT-tililläsi ja kuluttavat sen käyttörajaa.</li>
          </ul>
        </div>
      </section>

      <section id="tietoturva" className="section-pad scroll-mt-6">
        <div className="container-narrow grid gap-x-12 gap-y-12 lg:grid-cols-2">
          <div className="min-w-0">
            <ElavaHahmo kuva="etsii" className="mb-5 h-auto w-[170px] md:w-[200px]" />
            <h2 className={h2}>Tarkista paketti ennen käyttöä</h2>
            <p className={leipa}>
              Paketissa on {PAKETTI.tiedostoja} tiedostoa: ohjeita, Python-skriptejä, malleja ja testejä. Yhtä fonttia
              lukuun ottamatta kaikki on luettavaa tekstiä, eikä mukana ole valmiiksi käännettyjä ohjelmia. Mikään ei käynnisty, kun lataat tai purat zipin.
            </p>
            <h3 className={`${h3} mt-8`}>Mitä skriptit tekevät</h3>
            <ul className="mt-3 flex list-disc flex-col gap-2.5 pl-6 text-[17px] leading-[1.65] text-teksti-200 marker:text-syaani-400">
              <li>Kurssit ja esikatselut tallentuvat omalle koneellesi.</li>
              <li>Tutkinnon perusteet haetaan ePerusteet-palvelusta.</li>
              <li>Kurssin aineisto menee tekoälypalveluun, jota käytät. Älä anna putkelle opiskelijoiden henkilötietoja.</li>
              <li>Claude Coden plugin ajaa Python-skriptin aina, kun Claude kutsuu toista agenttia.</li>
              <li>Vienti itslearningiin on erillinen vaihe. Kirjaudut sinne itse.</li>
            </ul>
          </div>
          <div className="min-w-0">
            <h3 className={h3}>Varmista, että tiedosto on oikea</h3>
            <p className={leipa}>Aja komento latauskansiossa. Tuloksen pitää olla sama kuin alla.</p>
            <p className="mt-4 text-[15px] font-bold text-teksti-50">Windows</p>
            <Koodi>{`certutil -hashfile ${PAKETTI.tiedosto} SHA256`}</Koodi>
            <p className="mt-4 text-[15px] font-bold text-teksti-50">Mac</p>
            <Koodi>{`shasum -a 256 ${PAKETTI.tiedosto}`}</Koodi>
            <p className="mt-4 text-[15px] font-bold text-teksti-50">SHA-256</p>
            <Koodi>{PAKETTI.sha256}</Koodi>
            <h3 className={`${h3} mt-10`}>Pyydä tekoälyltä toinen mielipide</h3>
            <p className={leipa}>Pura zip, avaa kansio Claudessa tai Codexissa ja liitä tämä:</p>
            <KopioitavaPyynto teksti={tarkistuspyynto} />
          </div>
        </div>
      </section>

      <section id="claude" className="section-pad scroll-mt-6 bg-yo-800">
        <div className="container-narrow">
          <h2 className={h2}>Ohje 1: näin käytät Claudella</h2>
          <p className={leipa}>
            Claude ajaa koko putken omina agentteinaan ja tekee esikatselun. Tarvitset maksullisen Claude-tilauksen, Clauden
            työpöytäsovelluksen ja <a href="https://www.python.org/downloads/" className={linkki}>Pythonin</a> (3.9 tai uudempi).
          </p>
          <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <div className="min-w-0">
              <h3 className={h3}>Käyttöönotto kerran</h3>
              <ol className={lista}>
                <li>Pura zip pysyvään paikkaan. Putki toimii siitä kansiosta myös jatkossa.</li>
                <li>
                  Asenna{" "}
                  <a href="https://code.claude.com/docs/en/desktop-quickstart" className={linkki}>
                    Clauden työpöytäsovellus
                  </a>
                  , kirjaudu ja avaa <strong>Code</strong>-välilehti.
                </li>
                <li>
                  Valitse ympäristöksi <strong>Local</strong> ja avaa purettu kansio <code className={koodi}>opetusputki</code>.
                </li>
                <li>Liitä alla oleva pyyntö. Claude näyttää, mitä se aikoo muuttaa koneellasi.</li>
              </ol>
              <KuvaClaude />
              <KopioitavaPyynto teksti={claudenKayttoonotto} />
            </div>
            <div className="min-w-0">
              <h3 className={h3}>Oppitunnin tekeminen</h3>
              <ol className={lista}>
                <li>Sulje Claude ja käynnistä se uudelleen. Avaa Code-välilehdellä työkansio, jonka Claude teki.</li>
                <li>Aloita uusi keskustelu ja vaihda alla olevaan pyyntöön omat tietosi.</li>
                <li>
                  Vastaa aloituskysymyksiin: ryhmän tuen tarve, opintosuunnitelma, tutkinnon osa ja henkilötiedot. Älä kirjoita
                  opiskelijoiden nimiä.
                </li>
                <li>
                  Kun näet kortin tarkastuksesta, valitse <strong>Start session</strong> tai{" "}
                  <strong>New session</strong>. Älä kirjoita uuteen keskusteluun mitään, vaan palaa omaasi. Kortteja voi
                  tulla useita.
                </li>
                <li>Avaa lopuksi saamasi index.html selaimessa. Vastaa ”Hyväksyn version v1” tai kerro, mitä muutetaan.</li>
              </ol>
              <KopioitavaPyynto teksti={aloituspyynto} />
              <KuvaClaudeKortti />
            </div>
          </div>
        </div>
      </section>

      <section id="dot" className="section-pad scroll-mt-6">
        <div className="container-narrow">
          <h2 className={h2}>Ohje 2: asenna Dotilla, käytä Codexilla</h2>
          <p className={leipa}>
            Codex on ChatGPT-sovelluksen osa, joka tekee työtä koneesi kansioissa. Siinä ajat koko putken. Dot on
            ChatGPT:n apuri, joka voi hoitaa asennuksen puolestasi. Et tarvitse aiempaa kokemusta kummastakaan.
          </p>
          <p className={leipa}>
            Tarvitset maksullisen ChatGPT-tilauksen, ChatGPT:n työpöytäsovelluksen ja{" "}
            <a href="https://www.python.org/downloads/" className={linkki}>
              Pythonin
            </a>{" "}
            (3.9 tai uudempi). Tätä reittiä ei ole vielä kokeiltu alusta loppuun, joten varaudu siihen, että jokin kohta
            vaatii säätöä.
          </p>
          <div className="max-w-[760px]">
            <KuvaDotJaCodex />
          </div>
          <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-2">
            <div className="min-w-0">
              <h3 className={h3}>Asennus Dotilla kerran</h3>
              <ol className={lista}>
                <li>
                  Pura zip pysyvään paikkaan, esimerkiksi Tiedostot-kansioon. Kopioi kansion{" "}
                  <code className={koodi}>opetusputki</code> polku: napsauta kansiota Windowsissa hiiren oikealla ja valitse
                  Kopioi polkuna. Macissa pidä lisäksi Optio-näppäintä pohjassa.
                </li>
                <li>
                  Asenna{" "}
                  <a href="https://learn.chatgpt.com/docs/quickstart" className={linkki}>
                    ChatGPT:n työpöytäsovellus
                  </a>{" "}
                  ja kirjaudu. Jos sinulla ei ole Dotia,{" "}
                  <a href="https://help.openai.com/en/articles/20001530-getting-started-with-your-dot" className={linkki}>
                    luo se
                  </a>
                  .
                </li>
                <li>
                  Avaa Dotin profiili. Valitse kohdassa <strong>Computers</strong> oman koneesi vierestä{" "}
                  <strong>Allow</strong> ja sitten <strong>Allow access</strong>. Pidä sovellus auki.
                </li>
                <li>Lähetä Dotille alla oleva pyyntö. Vaihda siihen puretun kansion polku.</li>
                <li>
                  Dot aloittaa Codex-tehtävän, joka näkyy sivupalkissa. Avaa se, vastaa kysymyksiin ja hyväksy asennukset.
                  Kirjautuminen avautuu selaimeen.
                </li>
              </ol>
              <KuvaDotTietokone />
              <KopioitavaPyynto teksti={codexinKayttoonotto} />
              <h4 className="mt-8 text-[18px] font-bold text-teksti-50">Jos Dot ei löydä konettasi</h4>
              <p className={leipa}>
                Dotia ei tarvita asennukseen. Avaa purettu kansio <code className={koodi}>opetusputki</code> itse Codexissa
                ja liitä sama pyyntö sinne. Kansio avataan samalla tavalla kuin
                työkansio kohdassa ”Oppitunnin tekeminen Codexilla”.
              </p>
            </div>
            <div className="min-w-0">
              <h3 className={h3}>Oppitunnin tekeminen Codexilla</h3>
              <ol className={lista}>
                <li>
                  Avaa ChatGPT-sovellus ja valitse vasemman yläkulman valikosta <strong>Codex</strong>.
                </li>
                <li>
                  Paina <strong>Projects</strong>-kohdan plusmerkkiä, valitse <strong>Use an existing folder</strong> ja avaa{" "}
                  <strong>työkansio</strong>, jonka asennus teki. Älä avaa kansiota{" "}
                  <code className={koodi}>opetusputki</code>.
                </li>
                <li>
                  Valitse kirjoituskentän alta <strong>Ask for approval</strong>. Silloin Codex kysyy sinulta luvan.
                </li>
                <li>Aloita uusi keskustelu ja liitä pyyntö omilla tiedoillasi. Vastaa kysymyksiin tuen tarpeesta ja opintosuunnitelmasta.</li>
                <li>
                  Codex pyytää luvan aina, kun se käynnistää uuden agentin. Hyväksy, jos komennossa lukee{" "}
                  <code className={koodi}>aja_agentti.py</code> tai <code className={koodi}>lmr_putki.py</code>. Jälkimmäinen
                  käynnistää Ingridin ja Oskarin. Agentti tarvitsee verkkoyhteyden, joten se ei toimi ilman
                  lupaa. Jos et tunnista komentoa, kysy Codexilta, mitä se tekee.
                </li>
                <li>
                  Avaa lopuksi saamasi index.html selaimessa. Vastaa ”Hyväksyn version v1” tai kerro, mitä muutetaan.
                </li>
              </ol>
              <KuvaCodex />
              <KopioitavaPyynto teksti={aloituspyynto} />
              <KuvaCodexLupa />
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 md:px-10">
        <div className="container-narrow">
          {/* Kuvan alareuna on suora ja asettuu kortin yläreunaan, joten kortti toimii pöytänä. */}
          <ElavaHahmo kuva="yhteys" className="-mb-px ml-auto mr-6 h-auto w-[240px] md:mr-10 md:w-[280px]" />
          <div className="card-glow flex flex-wrap items-center justify-between gap-7 p-8">
            <p className="max-w-[34em] text-[17px] leading-[1.65] text-teksti-200">
              Kerro minulle, jos jokin jää jumiin tai materiaali on huonoa. Juuri sitä kokeilusta haluan kuulla.
            </p>
            <a href="/#yhteys" className="btn-primary-sm shrink-0">
              Ota yhteyttä
            </a>
          </div>
        </div>
      </section>

      <Footer locale="fi" />
    </main>
  );
}
