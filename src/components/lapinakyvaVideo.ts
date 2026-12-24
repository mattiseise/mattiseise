/**
 * Läpinäkyvän videon toisto. Selaimilla ei ole yhteistä läpinäkyvää videomuotoa, joten tiedostossa on kaksi kuvaa
 * päällekkäin: ylhäällä hahmo mustalla ja alhaalla sen peittävyys harmaana. Näytönohjain yhdistää ne joka ruudulla.
 */
const KARKI = `attribute vec2 p; varying vec2 u;
void main() { u = vec2(p.x + 1.0, 1.0 - p.y) * 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
// Puolikkaan reunapikseli rajataan pois, jotta kuva ja peittävyys eivät vuoda toisiinsa.
const PIKSELI = `precision mediump float; varying vec2 u; uniform sampler2D v; uniform float reuna;
void main() {
  float y = clamp(u.y * 0.5, reuna, 0.5 - reuna);
  float a = clamp((texture2D(v, vec2(u.x, y + 0.5)).g - 0.03) / 0.94, 0.0, 1.0);
  gl_FragColor = vec4(min(texture2D(v, vec2(u.x, y)).rgb, vec3(a)), a);
}`;

/** Palauttaa funktion, joka piirtää videon nykyisen ruudun, tai null, jos selain ei tue tätä. */
export function lapinakyvaPiirto(kangas: HTMLCanvasElement, korkeus: number): { piirra: (video: HTMLVideoElement) => void; vapauta: () => void } | null {
  const gl = kangas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const ohjelma = gl.createProgram();
  for (const [laji, koodi] of [[gl.VERTEX_SHADER, KARKI], [gl.FRAGMENT_SHADER, PIKSELI]] as const) {
    const s = gl.createShader(laji);
    if (!s) return null;
    gl.shaderSource(s, koodi);
    gl.compileShader(s);
    gl.attachShader(ohjelma, s);
  }
  gl.linkProgram(ohjelma);
  if (!gl.getProgramParameter(ohjelma, gl.LINK_STATUS)) return null;
  gl.useProgram(ohjelma);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(ohjelma, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1f(gl.getUniformLocation(ohjelma, "reuna"), 0.5 / (2 * korkeus));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [nimi, arvo] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, nimi, arvo);
  return {
    piirra(video) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    vapauta: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
