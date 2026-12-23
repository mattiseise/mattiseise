#!/usr/bin/env python3
"""Vie animaatiomoottorin videon sivustolle.

  python3 scripts/julkaise-video.py <studio-kansio> scripts/esitykset/<slug>.json [--ilman-pakkausta]

Lukee moottorin (sarjakuvaesitys-repo, studio/) valmiit tiedostot ja tekee:
  public/esitykset/<slug>/<slug>.mp4   verkkoon pakattu video (H.264 1080p). GitHub hyväksyy enintään 100 Mt:n tiedoston.
  public/esitykset/<slug>/kansi.jpg    kortin kansikuva
  public/esitykset/<slug>/juliste.jpg  videon alkukuva
  public/esitykset/<slug>/og.jpg       jakokuva 1200×630, jossa on otsikko
  src/content/videot/<slug>.json       kesto, luvut alkuaikoineen ja käsikirjoitus tekstinä

Sivu on src/app/esitykset/<slug>/page.tsx. Tarvitsee ffmpegin ja Playwrightin (jakokuva).
"""
import base64, json, pathlib, re, subprocess, sys

JUURI = pathlib.Path(__file__).resolve().parent.parent
KOKO_RAJA = 100 * 1024 * 1024


def aja(*a):
    subprocess.run([str(x) for x in a], check=True)


def main():
    argit = [a for a in sys.argv[1:] if not a.startswith("--")]
    studio, asetus = pathlib.Path(argit[0]).expanduser(), json.loads(pathlib.Path(argit[1]).read_text(encoding="utf-8"))
    slug = asetus["slug"]
    dist, ulos = studio / "dist", JUURI / "public/esitykset" / slug
    ulos.mkdir(parents=True, exist_ok=True)

    # Luvut: alkuajat lasketaan kestoista, joten ne pysyvät kuvan tahdissa.
    kestot = re.findall(r"^\d+:\d+ (\S+) \(([\d.]+) s\)$", (dist / f"{slug}.luvut.txt").read_text(encoding="utf-8"), re.M)
    nimet = {l["id"]: l for l in asetus["luvut"]}
    if [k for k, _ in kestot] != [l["id"] for l in asetus["luvut"]]:
        sys.exit(f"Luvut eivät täsmää: videossa {[k for k, _ in kestot]}, asetuksissa {list(nimet)}")
    luvut, alku = [], 0.0
    for tunnus, kesto in kestot:
        # "jatkaa": true = puheeton jatko (lopetusanimaatio), joka kuuluu edelliseen lukuun eikä saa omaa riviä
        if nimet[tunnus].get("jatkaa"):
            alku += float(kesto)
            continue
        puhe = json.loads((studio / "tekstit" / f"{tunnus}.fi.json").read_text(encoding="utf-8"))["puhe"]
        kertoja = set(nimet[tunnus].get("kertoja", []))
        puhuja, rivit = nimet[tunnus].get("puhuja", "Claus"), []
        # "valissa": { "1b": ["1", 2] } = repliikki 1b sanotaan repliikin 1 kahden ensimmäisen rivin jälkeen
        jono = list(puhe.items())
        for vali, (pohja, rivi) in nimet[tunnus].get("valissa", {}).items():
            jono = [(k, v) for k, v in jono if k != vali]
            i = next(n for n, (k, _) in enumerate(jono) if k == pohja)
            jono[i:i + 1] = [(pohja, puhe[pohja][:rivi]), (vali, puhe[vali]), (pohja, puhe[pohja][rivi:])]
        for avain, teksti in jono:
            t = (" ".join(teksti) if isinstance(teksti, list) else teksti).replace("\n", " ")
            kuka = "Kertoja" if avain in kertoja else puhuja
            if rivit and rivit[-1]["puhuja"] == kuka:
                rivit[-1]["teksti"] += " " + t
            else:
                rivit.append({"puhuja": kuka, "teksti": t})
        luvut.append({"id": tunnus, "nimi": nimet[tunnus]["nimi"], "alku": round(alku, 1), "puhe": rivit})
        alku += float(kesto)

    if "--ilman-pakkausta" not in sys.argv:
        aja("ffmpeg", "-v", "error", "-y", "-i", dist / f"{slug}.mp4", "-map", "0:v", "-map", "0:a",
            "-vf", "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,"
                   "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709",
            "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", str(asetus.get("crf", 32)), "-maxrate", "3500k",
            "-bufsize", "7000k", "-g", "150", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
            "-movflags", "+faststart", "-map_metadata", "-1", ulos / f"{slug}.mp4")
    video = ulos / f"{slug}.mp4"
    if video.stat().st_size > KOKO_RAJA:
        sys.exit(f"Video on liian suuri GitHubiin: {video.stat().st_size / 1048576:.1f} Mt (raja 100 Mt). Nosta asetuksen crf-arvoa yhdellä.")
    kesto = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)]))

    kansi = dist / asetus.get("kansi", "kansi.png")
    aja("ffmpeg", "-v", "error", "-y", "-i", kansi, "-vf", "scale=960:-2:flags=lanczos", "-q:v", "3", ulos / "kansi.jpg")
    aja("ffmpeg", "-v", "error", "-y", "-i", kansi, "-vf", "scale=1600:-2:flags=lanczos", "-q:v", "3", ulos / "juliste.jpg")
    jakokuva(studio, kansi, asetus, ulos / "og.jpg")

    data = JUURI / "src/content/videot" / f"{slug}.json"
    data.parent.mkdir(parents=True, exist_ok=True)
    data.write_text(json.dumps({"kesto": round(kesto), "luvut": luvut}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{slug}: {len(luvut)} lukua, {kesto:.1f} s, {video.stat().st_size / 1048576:.1f} Mt")


def jakokuva(studio, kansi, asetus, ulos):
    from playwright.sync_api import sync_playwright
    b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
    html = f"""<style>@font-face{{font-family:Anton;src:url(data:font/woff2;base64,{b64(studio / 'fontit/anton.woff2')})}}
body{{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:url(data:image/png;base64,{b64(kansi)}) center 60%/cover}}
div{{position:absolute;left:50%;top:22px;transform:translateX(-50%);white-space:nowrap;font:400 58px/1.2 Anton;color:#1c1420;background:#ffd34e;border:5px solid #1c1420;padding:2px 24px 6px;box-shadow:6px 6px 0 #1c1420}}</style><div>{asetus['title']}</div>"""
    with sync_playwright() as p:
        b = p.chromium.launch()
        s = b.new_page(viewport={"width": 1200, "height": 630})
        s.set_content(html)
        s.evaluate("document.fonts.ready")
        s.screenshot(path=str(ulos), type="jpeg", quality=88)
        b.close()


main()
