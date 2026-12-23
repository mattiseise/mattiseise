import VideoSivu, { videoMetadata } from "@/components/VideoSivu";
import video from "@/content/videot/esteiden-raivaajat.json";

/** Animaatiovideo erityisen tuen työkaluista. Tiedostot ja src/content/videot/esteiden-raivaajat.json tekee scripts/julkaise-video.py. */
const description =
  "Video siitä, miten tehtävänanto eriytetään, osaava opiskelija etenee nopeammin, viikosta tulee selkeä polku ja näyttö tehdään projektina. Tuki on rakenteessa, ja tavoitteet pysyvät samoina.";

export const metadata = videoMetadata("esteiden-raivaajat", description);

export default function Page() {
  return <VideoSivu slug="esteiden-raivaajat" video={video} description={description} uploadDate="2026-12-23T12:00:00+02:00" />;
}
