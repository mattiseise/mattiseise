/** Pienet hahmokuvat (alatunniste, kortit). Uudet piirrokset ovat webp-kuvia; opettajan apureilla on vielä svg. */
const UUDET = new Set(["claus", "gunnar", "sune", "rasmus", "linnea", "borje"]);

export const hahmoKuva = (id: string) => (UUDET.has(id) ? `/hahmot/${id}-pieni.webp` : `/hahmot/${id}.svg`);
