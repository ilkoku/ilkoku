import { createSurface, type Glow, type Scene, type Surface } from "./types";

const vertex = `#version 300 es
in vec2 corner;
out vec2 at;
void main() { at = corner * .5 + .5; gl_Position = vec4(corner, 0., 1.); }`;

/** Karşılık ışığının süresi, saniye: yanar, bir süre parlak kalır, sonra kısık ışıkta durur. */
const answerPace = { rise: 2.4, bright: 6, settle: 5, rest: 0.45 };

const decimal = (value: number) => value.toFixed(4);
const glowAt = ({ x, y, radius, color }: Glow) =>
  `glow += vec3(${color.map(decimal).join(", ")}) * exp(-dot2((p - vec2(${decimal(x)}, ${decimal(1 - y)})) * ratio) / ${decimal(radius * radius)});`;

const fragment = ({ light, answer }: Scene) => `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D picture;
uniform sampler2D layer;
uniform vec2 size;
uniform float time;
uniform float answer;
// Ekrandaki yerin resimdeki karşılığı.
uniform vec4 frame;
uniform float shape;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float clouds(vec2 p) {
  float sum = 0., weight = .5;
  for (int i = 0; i < 5; i++) { sum += weight * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; weight *= .5; }
  return sum;
}
// Işıkta yavaşça süzülen toz taneleri.
float motes(vec2 at, float amount) {
  vec2 p = at * vec2(size.x / size.y, 1.) * amount + vec2(sin(time * .11) * .4, -time * .06);
  vec2 cell = floor(p), spot = vec2(hash(cell), hash(cell + 7.3));
  float away = length(fract(p) - .2 - spot * .6);
  float shine = .5 + .5 * sin(time * (.3 + spot.x * .5) + spot.y * 40.);
  return smoothstep(.035 + spot.y * .03, 0., away) * shine * step(.45, hash(cell + 3.1));
}
${light}
float dot2(vec2 p) { return dot(p, p); }
void main() {
  vec3 result = shade(at);
  if (answer > 0.) {
    vec2 p = at * frame.xy + frame.zw, ratio = vec2(shape, 1.);
    vec3 glow = vec3(0.);
    ${answer.map(glowAt).join("\n    ")}
    result = 1. - (1. - result) * (1. - clamp(glow * answer, 0., 1.));
  }
  // Çok ince gren, yumuşak geçişlerin bant bant görünmesini önler.
  color = vec4(result + (hash(at * size) - .5) / 90., 1.);
}`;

/** Resmin ekranda kapladığı yer: soldan, üstten uzaklığı ve ölçüsü. */
type Frame = { left: number; top: number; across: number; down: number };

/** Fotoğraf ekranı boşluksuz doldurur; taşan genişlikten `focus` yüzdesindeki yer görünür kalır. */
function frameOf(photo: ImageBitmap, focus: number, width: number, height: number): Frame {
  const scale = Math.max(width / photo.width, height / photo.height);
  const [across, down] = [photo.width * scale, photo.height * scale];
  return { left: ((width - across) * focus) / 100, top: (height - down) / 2, across, down };
}

function cover(surface: Surface, photo: ImageBitmap, { left, top, across, down }: Frame) {
  surface.imageSmoothingQuality = "high";
  surface.drawImage(photo, left, top, across, down);
}

const smooth = (value: number) => {
  const part = Math.min(1, Math.max(0, value));
  return part * part * (3 - 2 * part);
};

/** Karşılık ışığının verildiği andan `since` saniye sonraki parlaklığı. */
function brightness(since: number) {
  const { rise, bright, settle, rest } = answerPace;
  return smooth(since / rise) * (1 - (1 - rest) * smooth((since - bright) / settle));
}

export type Stage = {
  /** `since`, sahnenin karşılık vermesinden bu yana geçen saniye; vermediyse `null`. */
  draw: (seconds: number, since: number | null) => void;
  dispose: () => void;
};

/** Sahneyi verilen ölçüde kurar. Tarayıcı desteklemiyorsa `null`; o zaman düz zemin rengi kalır. */
export function createStage(
  canvas: HTMLCanvasElement,
  scene: Scene,
  width: number,
  height: number,
  photo?: ImageBitmap,
): Stage | null {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  canvas.width = width;
  canvas.height = height;
  gl.viewport(0, 0, width, height);

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment(scene)],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // Derlenemeyen sahne sayfayı durdurmaz, düz zemin kalır.
  gl.useProgram(program);

  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const textures = ["picture", "layer"].map((name, unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    return texture;
  });
  const upload = (unit: number, source: HTMLCanvasElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  };
  const frame =
    scene.photo && photo ? frameOf(photo, scene.photo.focus, width, height) : { left: 0, top: 0, across: width, down: height };
  if (scene.paint || photo) {
    const surface = createSurface(width, height);
    scene.paint?.(surface, width, height);
    if (scene.photo && photo) cover(surface, photo, frame);
    upload(0, surface.canvas);
  }
  const layer = scene.createLayer?.(width, height);

  gl.uniform2f(gl.getUniformLocation(program, "size"), width, height);
  const { left, top, across, down } = frame;
  gl.uniform4f(gl.getUniformLocation(program, "frame"), width / across, height / down, -left / across, (top + down - height) / down);
  gl.uniform1f(gl.getUniformLocation(program, "shape"), across / down);
  const answerPlace = gl.getUniformLocation(program, "answer");
  const timePlace = gl.getUniformLocation(program, "time");
  let time = 0;

  return {
    draw: (seconds, since) => {
      time += seconds;
      if (layer) {
        layer.step(seconds);
        upload(1, layer.canvas);
      }
      gl.uniform1f(timePlace, time);
      gl.uniform1f(answerPlace, since === null ? 0 : brightness(since));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => {
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteBuffer(corners);
      gl.deleteProgram(program);
    },
  };
}
