import VideoSivu, { videoMetadata } from "@/components/VideoSivu";
import video from "@/content/videot/agenttiputki.json";

/** Animaatiovideo agenttiputkesta. Tiedostot ja src/content/videot/agenttiputki.json tekee scripts/julkaise-video.py. */
const description =
  "Video siitä, miten tekoälyagentit suunnittelevat, rakentavat ja tarkastavat opetusmateriaalia ja miksi opettaja hyväksyy jokaisen julkaistavan sisällön.";

export const metadata = videoMetadata("agenttiputki", description);

export default function Page() {
  return <VideoSivu slug="agenttiputki" video={video} description={description} uploadDate="2026-12-23T00:00:00+02:00" />;
}
