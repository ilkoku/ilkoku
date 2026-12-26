import { createSurface, seeded, type Layer, type Scene, type Surface } from "./types";

const lamps = ["#ffd08a", "#ffa978", "#ffe2b0", "#ff9db0", "#ffc27a"];

/** Yumuşak kenarlı ışık: odak dışındaki lamba ya da ampulün parıltısı. */
function glow(radius: number, color: string, stops: [number, string][]) {
  const surface = createSurface(radius * 2, radius * 2);
  const light = surface.createRadialGradient(radius, radius, 0, radius, radius, radius);
  for (const [place, alpha] of stops) light.addColorStop(place, `${color}${alpha}`);
  surface.fillStyle = light;
  surface.fillRect(0, 0, radius * 2, radius * 2);
  return surface.canvas;
}

/** Gün batımı göğü ve odak dışında kalan sokak. */
function paintStreet(surface: Surface, width: number, height: number) {
  const random = seeded(77);
  const unit = Math.max(height, width * 0.55) / 100;
  const sky = surface.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#7c74b8");
  sky.addColorStop(0.26, "#c58fb4");
  sky.addColorStop(0.46, "#f6b09a");
  sky.addColorStop(0.66, "#ffd9a3");
  sky.addColorStop(1, "#8a6590");
  surface.fillStyle = sky;
  surface.fillRect(0, 0, width, height);

  // Sokağın iki yanı: uzaktan yakına yükselen, kenarları erimiş evler.
  for (const side of [0, 1]) {
    for (let index = 0; index < 5; index += 1) {
      const near = (index + 1) / 5;
      const wide = Math.max(unit * 9, width * (0.33 - index * 0.055)) * random(0.92, 1.08);
      const top = height * (0.62 - near * 0.46) + random(0, unit * 6);
      const left = side === 0 ? -unit * 4 : width - wide + unit * 4;
      surface.filter = `blur(${unit * (0.9 + near * 0.8)}px)`;
      surface.fillStyle = ["#d190a0", "#b47a9c", "#966a98", "#7b5a90", "#664d82"][index];
      surface.fillRect(left, top, wide, height - top + unit * 6);
      surface.fillStyle = lamps[index % 3];
      for (let light = 0; light < 7; light += 1) {
        surface.globalAlpha = 0.25 + random() * 0.45;
        const x = left + wide * (0.12 + random() * 0.72);
        surface.fillRect(x, top + unit * 6 + random() * (height * 0.86 - top - unit * 8), unit * 2.2, unit * 3.4);
      }
      surface.globalAlpha = 1;
    }
  }
  const ground = surface.createLinearGradient(0, height * 0.8, 0, height);
  ground.addColorStop(0, "rgba(98, 70, 122, 0)");
  ground.addColorStop(1, "rgba(98, 70, 122, 0.85)");
  surface.filter = "none";
  surface.fillStyle = ground;
  surface.fillRect(0, height * 0.8, width, height * 0.2);
}

function createLights(width: number, height: number): Layer {
  const random = seeded(5);
  const unit = Math.max(height, width * 0.55) / 100;
  const surface = createSurface(width, height);
  const far = Array.from({ length: 34 }, (_, index) => {
    const side = index % 2 === 0 ? random(0, 0.34) : random(0.66, 1);
    return {
      image: glow(unit * random(1.6, 5), lamps[index % lamps.length], [[0, "70"], [0.82, "88"], [0.93, "a0"], [1, "00"]]),
      x: side * width,
      y: height * random(0.5, 0.92),
      pace: random(0.2, 0.7),
      shift: random(0, 6),
    };
  });
  const halo = glow(unit * 5, "#ffcf8c", [[0, "c8"], [0.2, "66"], [1, "00"]]);
  const bulb = glow(unit * 0.95, "#fff3d6", [[0, "ff"], [0.72, "ff"], [1, "00"]]);
  const strings = [
    { from: [-0.03, 0.1], to: [0.56, 0.05], sag: 0.17, bulbs: 9 },
    { from: [0.4, 0.03], to: [1.03, 0.16], sag: 0.16, bulbs: 10 },
    { from: [-0.03, 0.34], to: [0.3, 0.02], sag: 0.1, bulbs: 6 },
  ];
  let time = 0;
  return {
    canvas: surface.canvas,
    step: (seconds) => {
      time += seconds;
      surface.clearRect(0, 0, width, height);
      for (const { image, x, y, pace, shift } of far) {
        surface.globalAlpha = 0.5 + 0.28 * Math.sin(time * pace + shift);
        surface.drawImage(image, x - image.width / 2, y - image.height / 2);
      }
      surface.globalAlpha = 1;
      for (const [index, { from, to, sag, bulbs }] of strings.entries()) {
        const swing = Math.sin(time * 0.6 + index * 1.7) * unit * 0.7;
        const at = (part: number) => ({
          x: (from[0] + (to[0] - from[0]) * part) * width + swing * Math.sin(part * Math.PI),
          y: (from[1] + (to[1] - from[1]) * part + sag * 4 * part * (1 - part)) * height,
        });
        surface.strokeStyle = "rgba(62, 46, 78, 0.8)";
        surface.lineWidth = unit * 0.16;
        surface.beginPath();
        for (let step = 0; step <= 40; step += 1) surface.lineTo(at(step / 40).x, at(step / 40).y);
        surface.stroke();
        for (let place = 0; place < bulbs; place += 1) {
          const { x, y } = at((place + 0.5) / bulbs);
          surface.fillStyle = "#4a3a58";
          surface.fillRect(x - unit * 0.28, y, unit * 0.56, unit * 0.9);
          surface.globalAlpha = 0.85 + 0.15 * Math.sin(time * 0.9 + place * 2.1 + index);
          surface.drawImage(halo, x - halo.width / 2, y + unit * 1.5 - halo.height / 2);
          surface.globalAlpha = 1;
          surface.drawImage(bulb, x - bulb.width / 2, y + unit * 1.5 - bulb.height / 2);
        }
      }
    },
  };
}

/** Canlı sokak: gün batarken yanan ampuller ve arkada odak dışı şehir ışıkları. */
export const eveningStreet: Scene = {
  maxWidth: 1400,
  paint: paintStreet,
  createLayer: createLights,
  answer: [
    { x: 0.18, y: 0.24, radius: 0.14, color: [0.4, 0.26, 0.12] },
    { x: 0.5, y: 0.17, radius: 0.14, color: [0.4, 0.26, 0.12] },
    { x: 0.82, y: 0.24, radius: 0.14, color: [0.4, 0.26, 0.12] },
  ],
  light: `
vec3 shade(vec2 at) {
  vec3 street = texture(picture, at).rgb;
  vec4 lights = texture(layer, at);
  return mix(street, lights.rgb, lights.a);
}`,
};
