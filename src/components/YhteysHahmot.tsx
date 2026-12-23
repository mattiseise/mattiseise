"use client";

import { useEffect, useState } from "react";
import ElavaHahmo from "@/components/ElavaHahmo";
import { VIESTI_LAHTI } from "@/components/ContactForm";

/** Matti ja Claus yhteystietokortin reunan takana. Kun viesti on lähtenyt, Claus nostaa kirjeen. */
export default function YhteysHahmot() {
  const [lahti, setLahti] = useState(false);
  useEffect(() => {
    const kuuntele = () => setLahti(true);
    window.addEventListener(VIESTI_LAHTI, kuuntele);
    return () => window.removeEventListener(VIESTI_LAHTI, kuuntele);
  }, []);
  // Kuvan alareuna on suora ja asettuu kortin yläreunaan, joten kortti toimii pöytänä.
  return <ElavaHahmo key={lahti ? "kirje" : "yhteys"} kuva={lahti ? "kirje" : "yhteys"} className="-mb-3.5 hidden h-auto w-[300px] self-center md:block" />;
}
