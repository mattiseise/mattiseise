import VideoSivu, { videoMetadata } from "@/components/VideoSivu";
import video from "@/content/videot/opettajan-apurit.json";

/** Animaatiovideo opettajan apureista. Tiedostot ja src/content/videot/opettajan-apurit.json tekee scripts/julkaise-video.py. */
const description =
  "Video neljästä pienestä apurista, jotka on tehty tekoälyn avulla helpottamaan opettajan työtä Wilmassa ja itslearningissa. Lopuksi näytetään, miten sellaisen voi tehdä itse.";

export const metadata = videoMetadata("opettajan-apurit", description);

export default function Page() {
  return <VideoSivu slug="opettajan-apurit" video={video} description={description} uploadDate="2026-12-23T12:00:00+02:00" />;
}
