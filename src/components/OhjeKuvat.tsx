import type { ReactNode } from "react";

/**
 * Piirretyt havainnekuvat kokeilusivun ohjeisiin. Sovellusten näkymät on yksinkertaistettu, eivätkä ne ole
 * kuvakaappauksia. Numerot vastaavat viereisen ohjeen kohtia. Kuvan sisältö luetaan ruudunlukijalle kuvauksesta.
 */
function Kuva({ kuvaus, selite, children }: { kuvaus: string; selite: string; children: ReactNode }) {
  return (
    <figure className="mt-6">
      <div role="img" aria-label={kuvaus} className="ruutu-sm overflow-hidden bg-paperi text-muste">
        <div aria-hidden>{children}</div>
      </div>
      <figcaption className="mt-4 text-[15px] leading-[1.55] text-teksti-300">Havainnekuva. {selite}</figcaption>
    </figure>
  );
}

function Nro({ n }: { n: number }) {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-muste bg-keltainen text-[13px] font-extrabold leading-none">
      {n}
    </span>
  );
}

function Nappi({ children, vahva = false }: { children: ReactNode; vahva?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-[7px] border-2 border-muste px-2.5 py-1 text-[13.5px] font-bold leading-tight ${vahva ? "bg-syaani-400" : "bg-white"}`}
    >
      {children}
    </span>
  );
}

function Ikkuna({ nimi, children }: { nimi: string; children: ReactNode }) {
  return (
    <>
      <div className="flex items-center gap-1.5 border-b-2 border-muste bg-ruutu px-3 py-2">
        <i className="h-2.5 w-2.5 rounded-full border-2 border-muste" />
        <i className="h-2.5 w-2.5 rounded-full border-2 border-muste" />
        <span className="ml-2 text-[13.5px] font-bold">{nimi}</span>
      </div>
      {children}
    </>
  );
}

const rivi = "flex flex-wrap items-center gap-2";
const palkki = "flex flex-col gap-3 border-muste bg-[#efe3d3] p-3 text-[13.5px] max-sm:border-b-2 sm:border-r-2";
const kentta = "rounded-[9px] border-2 border-muste bg-white p-3 text-[14px] leading-[1.45]";

/** Kuka tekee mitä: Dot asentaa, Codex ajaa putken, opettaja hyväksyy. */
export function KuvaDotJaCodex() {
  const osat = [
    { nimi: "Dot", vari: "bg-violetti", teksti: "Asentaa putken koneellesi. Tämä tehdään kerran." },
    { nimi: "Codex", vari: "bg-syaani-400", teksti: "Ajaa putken työkansiossasi aina, kun teet oppitunnin." },
    { nimi: "Sinä", vari: "bg-keltainen", teksti: "Annat aiheen, vastaat kysymyksiin ja hyväksyt valmiin materiaalin." },
  ];
  return (
    <Kuva
      kuvaus="Dot asentaa putken kerran. Codex ajaa putken aina, kun teet oppitunnin. Sinä annat aiheen ja hyväksyt materiaalin."
      selite="Dot ja Codex ovat samassa ChatGPT-sovelluksessa, mutta niillä on eri tehtävä."
    >
      <div className="grid sm:grid-cols-3">
        {osat.map((o, i) => (
          <div key={o.nimi} className={`p-4 ${i ? "border-muste max-sm:border-t-2 sm:border-l-2" : ""}`}>
            <span className={`inline-block border-2 border-muste px-3 py-1 font-display text-[22px] leading-[1.2] ${o.vari}`}>
              {o.nimi}
            </span>
            <p className="mt-3 text-[15px] font-medium leading-[1.5]">{o.teksti}</p>
          </div>
        ))}
      </div>
    </Kuva>
  );
}

export function KuvaDotTietokone() {
  return (
    <Kuva
      kuvaus="Dotin profiilissa on kohta Computers. Oman tietokoneen vieressä on nappi Allow, ja sen jälkeen vahvistus Allow access."
      selite="Dotin profiili ChatGPT-sovelluksessa. Oikeuden saa pois samasta paikasta valinnalla Revoke access."
    >
      <Ikkuna nimi="Dotin profiili">
        <div className="p-4">
          <p className="text-[14px] font-extrabold">Computers</p>
          <div className={`${rivi} mt-2 justify-between ${kentta}`}>
            <span className="font-bold">Oma tietokoneesi</span>
            <span className={rivi}>
              <Nro n={3} />
              <Nappi>Allow</Nappi>
            </span>
          </div>
          <div className={`${rivi} mt-3 justify-end`}>
            <span className="text-[13.5px]">Vahvista vielä:</span>
            <Nappi vahva>Allow access</Nappi>
          </div>
        </div>
      </Ikkuna>
    </Kuva>
  );
}

export function KuvaCodex() {
  return (
    <Kuva
      kuvaus="ChatGPT-sovellus. 1: vasemman yläkulman valikosta valitaan Codex. 2: Projects-kohdan plusmerkistä valitaan Use an existing folder. 3: kirjoituskentän alta valitaan Ask for approval. 4: pyyntö liitetään kirjoituskenttään."
      selite="ChatGPT-sovelluksen Codex-näkymä. Numerot ovat samat kuin ohjeessa."
    >
      <Ikkuna nimi="ChatGPT">
        <div className="grid sm:grid-cols-[180px_minmax(0,1fr)]">
          <div className={palkki}>
            <span className={rivi}>
              <Nro n={1} />
              <Nappi vahva>Codex ▾</Nappi>
            </span>
            <span className="mt-1 flex items-center justify-between font-extrabold">
              Projects
              <span className={rivi}>
                <Nro n={2} />
                <Nappi>+</Nappi>
              </span>
            </span>
            <span className="rounded-[7px] border-2 border-dashed border-muste px-2 py-1.5">Use an existing folder</span>
            <span className="font-bold">Työkansiosi</span>
          </div>
          <div className="flex flex-col justify-end gap-3 p-4 sm:min-h-[230px]">
            <div className={kentta}>
              <span className={rivi}>
                <Nro n={4} />
                Tee opetusmateriaali.
              </span>
              <span className="mt-2 block">
                Kurssi ja aihe: …<br />
                Kohderyhmä: …
              </span>
            </div>
            <span className={rivi}>
              <Nro n={3} />
              <Nappi>Ask for approval ▾</Nappi>
            </span>
          </div>
        </div>
      </Ikkuna>
    </Kuva>
  );
}

export function KuvaCodexLupa() {
  return (
    <Kuva
      kuvaus="Codex pyytää lupaa ajaa komennon, jossa lukee aja_agentti.py ja rooli rasmus. Opettaja hyväksyy sen kerran."
      selite="Lupapyyntö. Nappien tekstit voivat olla omassa sovelluksessasi erilaiset."
    >
      <div className="p-4">
        <p className="text-[15px] font-extrabold">Codex pyytää lupaa ajaa komennon</p>
        <p className="mt-2 rounded-[7px] border-2 border-muste bg-white p-2.5 font-mono text-[13px] leading-[1.5] [overflow-wrap:anywhere]">
          python3 …/<mark className="bg-keltainen px-0.5">aja_agentti.py</mark> --rooli rasmus …
        </p>
        <div className={`${rivi} mt-3`}>
          <Nappi vahva>Hyväksy kerran</Nappi>
          <Nappi>Hylkää</Nappi>
        </div>
      </div>
    </Kuva>
  );
}

export function KuvaClaude() {
  return (
    <Kuva
      kuvaus="Claude-sovellus. Sivupalkin yläosassa on Code-välilehti. Kirjoituskentän alla on ympäristön valinta Local ja sen vieressä kansion valinta. Pyyntö liitetään kirjoituskenttään."
      selite="Clauden Code-välilehti. Numerot ovat samat kuin ohjeessa."
    >
      <Ikkuna nimi="Claude">
        <div className="grid sm:grid-cols-[150px_minmax(0,1fr)]">
          <div className={palkki}>
            <span className={rivi}>
              <Nro n={2} />
              <Nappi vahva>Code</Nappi>
            </span>
            <span className="font-bold">+ New</span>
          </div>
          <div className="flex flex-col justify-end gap-3 p-4 sm:min-h-[210px]">
            <div className={kentta}>
              <span className={rivi}>
                <Nro n={4} />
                Ota tämän kansion opetusputki käyttöön…
              </span>
            </div>
            <span className={rivi}>
              <Nro n={3} />
              <Nappi>Local ▾</Nappi>
              <Nappi>opetusputki ▾</Nappi>
            </span>
          </div>
        </div>
      </Ikkuna>
    </Kuva>
  );
}

export function KuvaClaudeKortti() {
  return (
    <Kuva
      kuvaus="Keskustelussa näkyy kortti, jonka otsikko on Kierroksen 1 tarkastus. Opettaja painaa nappia Start session."
      selite="Tarkastuskortti. Napissa voi lukea myös New session."
    >
      <div className="p-4">
        <div className={kentta}>
          <p className="text-[15px] font-extrabold">Kierroksen 1 tarkastus</p>
          <div className={`${rivi} mt-3`}>
            <Nro n={4} />
            <Nappi vahva>Start session</Nappi>
            <Nappi>Do it here</Nappi>
          </div>
        </div>
      </div>
    </Kuva>
  );
}
