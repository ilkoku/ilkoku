import { createSurface, seeded, type Layer, type Scene, type Surface } from "./types";

type Drop = { x: number; y: number; radius: number; speed: number; pause: number; trail: number };

function lamp(surface: Surface, x: number, y: number, radius: number, color: string, strength: number) {
  const glow = surface.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgba(${color}, ${strength * 0.8})`);
  glow.addColorStop(0.82, `rgba(${color}, ${strength})`);
  glow.addColorStop(1, `rgba(${color}, 0)`);
  surface.fillStyle = glow;
  surface.beginPath();
  surface.arc(x, y, radius, 0, Math.PI * 2);
  surface.fill();
}

/** Odaklanmamış akşam sokağı: gökyüzü, binalar, pencereler, sokak lambaları ve ıslak yol. */
function paintStreet(surface: Surface, width: number, height: number) {
  const random = seeded(7);
  const unit = Math.max(height, width * 0.55) / 100;
  const horizon = height * 0.68;

  const sky = surface.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#41516a");
  sky.addColorStop(0.45, "#6b7488");
  sky.addColorStop(0.66, "#8d7f80");
  sky.addColorStop(0.7, "#4a5264");
  sky.addColorStop(1, "#2f3a4d");
  surface.fillStyle = sky;
  surface.fillRect(0, 0, width, height);

  surface.filter = `blur(${unit * 1.6}px)`;
  for (let x = -unit * 8; x < width + unit * 8; ) {
    const breadth = unit * random(10, 22);
    const edge = Math.abs(x + breadth / 2 - width / 2) / (width / 2);
    const top = horizon - unit * (8 + edge * 40 + random(0, 12));
    surface.fillStyle = `rgb(${random(48, 62)}, ${random(58, 72)}, ${random(80, 96)})`;
    surface.fillRect(x, top, breadth, horizon - top + unit * 2);
    x += breadth * random(0.75, 1.05);
  }
  surface.filter = `blur(${unit * 0.35}px)`;
  surface.globalCompositeOperation = "lighter";

  const warm = ["255, 184, 105", "255, 206, 146", "255, 154, 84"];
  const cool = ["150, 196, 222", "214, 226, 236"];
  for (let index = 0; index < 90; index += 1) {
    const x = random(0, width);
    const edge = Math.abs(x - width / 2) / (width / 2);
    const y = horizon - unit * random(3, 10 + edge * 42);
    const colors = random() < 0.76 ? warm : cool;
    lamp(surface, x, y, unit * random(0.8, 2.2), colors[Math.floor(random(0, colors.length))], random(0.16, 0.5));
  }
  for (const side of [-1, 1]) {
    for (let index = 0; index < 7; index += 1) {
      const near = (index + 0.6) / 7;
      const x = width / 2 + side * width * (0.05 + near * near * 0.5);
      const y = horizon - unit * (4 + near * 34);
      lamp(surface, x, y, unit * (1.4 + near * 4.6), warm[index % 3], 0.6);
      // Islak yolda uzayan yansıma.
      const reflection = surface.createLinearGradient(0, horizon, 0, height);
      reflection.addColorStop(0, "rgba(255, 178, 102, 0.16)");
      reflection.addColorStop(1, "rgba(255, 178, 102, 0)");
      surface.fillStyle = reflection;
      surface.filter = `blur(${unit * (1 + near * 1.6)}px)`;
      surface.fillRect(x - unit * (0.6 + near * 1.6), horizon + unit * near * 9, unit * (1.2 + near * 3.2), height);
      surface.filter = `blur(${unit * 0.35}px)`;
    }
  }
  for (let index = 0; index < 12; index += 1) {
    const isLeaving = index % 2 === 0;
    const near = random(0.1, 1);
    const x = width / 2 + (isLeaving ? 1 : -1) * width * near * 0.26 + unit * random(-3, 3);
    const y = horizon + unit * (1.5 + near * 12);
    const color = isLeaving ? "255, 84, 66" : "255, 240, 214";
    lamp(surface, x, y, unit * (0.9 + near * 1.9), color, 0.5);
    lamp(surface, x + unit * (2 + near * 3), y, unit * (0.9 + near * 1.9), color, 0.5);
  }
  surface.filter = "none";
  surface.globalCompositeOperation = "source-over";
}

/** Damlanın resmi: kırmızı ve yeşil kanalda ışığın nereye kırıldığı, saydamlıkta suyun kalınlığı. */
function dropSprite(size: number) {
  const surface = createSurface(size, size);
  const pixels = surface.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const across = (x / (size - 1)) * 2 - 1;
      const down = (y / (size - 1)) * 2 - 1;
      const distance = Math.hypot(across, down);
      const place = (y * size + x) * 4;
      pixels.data[place] = (across * 0.5 + 0.5) * 255;
      pixels.data[place + 1] = (down * 0.5 + 0.5) * 255;
      pixels.data[place + 2] = 255;
      pixels.data[place + 3] = Math.max(0, 1 - distance ** 3) * 255;
    }
  }
  surface.putImageData(pixels, 0, 0);
  return surface.canvas;
}

function createRain(width: number, height: number): Layer {
  const random = seeded(21);
  const unit = Math.max(height, width * 0.55) / 100;
  const sprite = dropSprite(64);
  const still = createSurface(width, height);
  const wet = createSurface(width, height);
  const stamp = (surface: Surface, x: number, y: number, radius: number, stretch = 1.15) =>
    surface.drawImage(sprite, x - radius, y - radius * stretch, radius * 2, radius * 2 * stretch);
  const settle = (count: number) => {
    for (let index = 0; index < count; index += 1) {
      stamp(still, random(0, width), random(0, height), unit * (0.12 + random() ** 5 * 0.85), random(0.9, 1.25));
    }
  };
  settle(Math.round((width * height) / (unit * unit * 6)));

  const runnerAt = (y: number): Drop => ({
    x: random(0, width),
    y,
    radius: unit * random(0.6, 1.25),
    speed: 0,
    pause: random(0, 5),
    trail: 0,
  });
  const runners = Array.from({ length: Math.round(width / unit / 5.5) }, () => runnerAt(random(0, height)));

  return {
    canvas: wet.canvas,
    step: (seconds) => {
      if (random() < seconds * 14) settle(3);
      for (const [index, drop] of runners.entries()) {
        drop.pause -= seconds;
        if (drop.pause > 0) drop.speed *= 0.9;
        else drop.speed = Math.min(unit * 26, drop.speed + unit * 30 * seconds);
        if (drop.pause < -random(1, 6)) drop.pause = random(0.2, 3);
        const distance = drop.speed * seconds;
        if (distance > 0.05) {
          drop.y += distance;
          drop.x += Math.sin(drop.y / (unit * 3) + index) * distance * 0.12;
          drop.trail += distance;
          // Akan damla yolundaki küçükleri toplar, arkasında ince bir iz bırakır.
          still.save();
          still.globalCompositeOperation = "destination-out";
          still.beginPath();
          still.ellipse(drop.x, drop.y - distance / 2, drop.radius * 0.8, drop.radius + distance, 0, 0, Math.PI * 2);
          still.fill();
          still.restore();
          if (drop.trail > unit * random(1, 3.4)) {
            drop.trail = 0;
            stamp(still, drop.x, drop.y - drop.radius * 2, drop.radius * random(0.22, 0.45));
          }
        }
        if (drop.y > height + unit * 3) runners[index] = runnerAt(-unit * 2);
      }
      wet.clearRect(0, 0, width, height);
      wet.drawImage(still.canvas, 0, 0);
      for (const { x, y, radius, speed } of runners) stamp(wet, x, y, radius, 1.2 + (speed / unit) * 0.02);
    },
  };
}

/** Yağmurlu pencere: cam buğulu, damlaların içinde sokak ters ve net. */
export const rainyWindow: Scene = {
  maxWidth: 1440,
  paint: paintStreet,
  createLayer: createRain,
  answer: [
    { x: 0.17, y: 0.42, radius: 0.05, color: [0.85, 0.6, 0.3] },
    { x: 0.17, y: 0.46, radius: 0.14, color: [0.25, 0.16, 0.08] },
    { x: 0.84, y: 0.36, radius: 0.04, color: [0.7, 0.5, 0.26] },
  ],
  light: `
vec3 shade(vec2 at) {
  vec4 water = texture(layer, at);
  vec3 street = texture(picture, at).rgb;
  vec3 glass = mix(street, vec3(.45, .51, .60), .16);
  vec2 bend = vec2(water.r - .5, .5 - water.g) * 2.;
  vec3 seen = texture(picture, clamp(at - bend * vec2(.16, .3), 0., 1.)).rgb;
  seen = mix(seen, glass, .35) * (1.06 + bend.y * .16) + smoothstep(.3, .9, bend.y - abs(bend.x) * .5) * .16;
  float isDrop = smoothstep(.42, .62, water.a);
  vec3 result = mix(glass, seen, isDrop * .9);
  // Işıklar hafifçe titreşir.
  return result * (.97 + .03 * noise(vec2(time * .7, at.x * 3.)));
}`,
};
