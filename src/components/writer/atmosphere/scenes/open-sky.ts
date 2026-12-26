import { createSurface, seeded, type Layer, type Scene, type Surface } from "./types";

type Floating = { image: HTMLCanvasElement; x: number; y: number; speed: number };

const shadow = (surface: Surface, unit: number, strength: number) => {
  surface.shadowColor = `rgba(38, 74, 110, ${strength})`;
  surface.shadowBlur = unit * 2.2;
  surface.shadowOffsetY = unit * 0.7;
};

/** Üst üste üç kâğıttan kesilmiş bulut. */
function cloud(unit: number, seed: number) {
  const random = seeded(seed);
  const surface = createSurface(unit * 46, unit * 26);
  const puffs = Array.from({ length: 6 }, (_, index) => ({
    x: unit * (9 + index * 5.4),
    radius: unit * (3.4 + Math.sin(((index + 0.6) / 6) * Math.PI) * 4.6 + random(-0.6, 0.9)),
  }));
  for (const [sheet, color] of ["#dcebf5", "#eef6fb", "#ffffff"].entries()) {
    const path = new Path2D();
    const base = unit * (17 + sheet * 1.7);
    const shrink = 1 - sheet * 0.13;
    for (const { x, radius } of puffs) {
      const size = radius * shrink;
      const place = unit * 22.5 + (x - unit * 22.5) * (1 - sheet * 0.06);
      path.moveTo(place + size, base - size * 0.75);
      path.arc(place, base - size * 0.75, size, 0, Math.PI * 2);
    }
    path.roundRect(unit * (5.5 + sheet), base - unit * 5, unit * (34 - sheet * 2), unit * 5, unit * 2.5);
    surface.save();
    shadow(surface, unit, 0.16);
    surface.fillStyle = color;
    surface.fill(path);
    surface.restore();
  }
  return surface.canvas;
}

function balloon(unit: number) {
  const surface = createSurface(unit * 20, unit * 30);
  const [x, y, radius] = [unit * 10, unit * 10, unit * 7.4];
  const skin = new Path2D();
  skin.moveTo(x - unit * 1.7, unit * 21);
  skin.bezierCurveTo(x - unit * 3.4, unit * 17.6, x - radius, unit * 14.6, x - radius, y);
  skin.arc(x, y, radius, Math.PI, 0);
  skin.bezierCurveTo(x + radius, unit * 14.6, x + unit * 3.4, unit * 17.6, x + unit * 1.7, unit * 21);
  skin.closePath();
  surface.save();
  shadow(surface, unit, 0.25);
  surface.fillStyle = "#f08a5d";
  surface.fill(skin);
  surface.restore();
  surface.save();
  surface.clip(skin);
  for (const [spread, color] of [[7.4, "#f08a5d"], [5.1, "#ffd27a"], [2.5, "#f4694f"]] as const) {
    surface.fillStyle = color;
    surface.beginPath();
    surface.ellipse(x, y + unit * 1.5, unit * spread, unit * 12, 0, 0, Math.PI * 2);
    surface.fill();
  }
  const light = surface.createLinearGradient(x - radius, 0, x + radius, 0);
  light.addColorStop(0, "rgba(255, 255, 255, 0.28)");
  light.addColorStop(0.5, "rgba(255, 255, 255, 0)");
  light.addColorStop(1, "rgba(120, 40, 30, 0.18)");
  surface.fillStyle = light;
  surface.fillRect(0, 0, unit * 20, unit * 22);
  surface.restore();
  surface.strokeStyle = "#8a5a3c";
  surface.lineWidth = unit * 0.16;
  for (const side of [-1, 1]) {
    surface.beginPath();
    surface.moveTo(x + side * unit * 1.6, unit * 21);
    surface.lineTo(x + side * unit * 1.2, unit * 24);
    surface.stroke();
  }
  surface.fillStyle = "#a96f49";
  surface.beginPath();
  surface.roundRect(x - unit * 1.5, unit * 24, unit * 3, unit * 2.5, unit * 0.6);
  surface.fill();
  return surface.canvas;
}

function tree(surface: Surface, x: number, y: number, size: number, color: string) {
  surface.fillStyle = "#8a6a50";
  surface.fillRect(x - size * 0.06, y - size * 0.5, size * 0.12, size * 0.55);
  surface.fillStyle = color;
  for (const [offset, height, radius] of [[-0.2, 0.62, 0.27], [0.21, 0.66, 0.27], [0, 0.92, 0.33]]) {
    surface.beginPath();
    surface.arc(x + offset * size, y - height * size, radius * size, 0, Math.PI * 2);
    surface.fill();
  }
}

function house(surface: Surface, x: number, y: number, unit: number) {
  surface.fillStyle = "#fff3df";
  surface.fillRect(x, y - unit * 5, unit * 7, unit * 5.6);
  surface.fillStyle = "#e4785c";
  surface.beginPath();
  surface.moveTo(x - unit, y - unit * 5);
  surface.lineTo(x + unit * 3.5, y - unit * 9);
  surface.lineTo(x + unit * 8, y - unit * 5);
  surface.fill();
  surface.fillStyle = "#7fb2cf";
  surface.fillRect(x + unit * 4.3, y - unit * 3.9, unit * 1.6, unit * 1.6);
  surface.fillStyle = "#b5694c";
  surface.beginPath();
  surface.roundRect(x + unit * 1.3, y - unit * 3.2, unit * 1.7, unit * 3.8, [unit * 0.9, unit * 0.9, 0, 0]);
  surface.fill();
}

/** Gökyüzü, güneş ve katman katman tepeler. */
function paintLand(surface: Surface, width: number, height: number) {
  const unit = Math.max(height, width * 0.5) / 100;
  const sky = surface.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#8fc8e8");
  sky.addColorStop(0.55, "#cfe9f5");
  sky.addColorStop(0.8, "#fdf1da");
  surface.fillStyle = sky;
  surface.fillRect(0, 0, width, height);

  const [sunX, sunY] = [width * 0.13, height * 0.27];
  const glow = surface.createRadialGradient(sunX, sunY, unit * 5, sunX, sunY, unit * 34);
  glow.addColorStop(0, "rgba(255, 238, 178, 0.9)");
  glow.addColorStop(1, "rgba(255, 238, 178, 0)");
  surface.fillStyle = glow;
  surface.fillRect(0, 0, width, height);
  surface.fillStyle = "#ffd977";
  surface.beginPath();
  surface.arc(sunX, sunY, unit * 6.5, 0, Math.PI * 2);
  surface.fill();

  const hills = [
    { color: ["#b5dccb", "#a3d1bd"], top: 29, wave: 5, length: 0.62, shift: 0.4 },
    { color: ["#98cfa4", "#83c092"], top: 20, wave: 6, length: 0.8, shift: 2.4 },
    { color: ["#7cbd7d", "#68ab6d"], top: 10, wave: 5, length: 0.95, shift: 4.6 },
  ];
  for (const [index, { color, top, wave, length, shift }] of hills.entries()) {
    const lineAt = (x: number) => height - unit * (top + Math.sin((x / width) * Math.PI * 2 * length + shift) * wave);
    const path = new Path2D();
    path.moveTo(-unit * 5, height + unit * 5);
    for (let x = -unit * 5; x <= width + unit * 5; x += unit) path.lineTo(x, lineAt(x));
    path.lineTo(width + unit * 5, height + unit * 5);
    const fill = surface.createLinearGradient(0, height - unit * (top + wave), 0, height);
    fill.addColorStop(0, color[0]);
    fill.addColorStop(1, color[1]);
    surface.save();
    shadow(surface, unit, 0.24);
    surface.shadowOffsetY = -unit * 0.4;
    surface.fillStyle = fill;
    surface.fill(path);
    surface.restore();
    if (index === 1) house(surface, width * 0.84, lineAt(width * 0.87) + unit * 1.2, unit);
    const trees = [[0.06, 0.93, 0.7], [0.03, 0.77, 0.12, 0.96], [0.1, 0.18, 0.9]][index];
    for (const [place, at] of trees.entries()) {
      tree(surface, width * at, lineAt(width * at) + unit, unit * (6 + index * 2 + place), ["#8cc3a4", "#6bae7b", "#55995f"][index]);
    }
  }
}

function createDrift(width: number, height: number): Layer {
  const unit = Math.max(height, width * 0.5) / 100;
  const surface = createSurface(width, height);
  const drifting: Floating[] = [
    { image: cloud(unit * 0.8, 3), x: 0.7, y: 0.1, speed: 0.5 },
    { image: cloud(unit * 1.15, 5), x: -0.02, y: 0.33, speed: 0.8 },
    { image: cloud(unit * 1.05, 8), x: 0.76, y: 0.34, speed: 0.7 },
    { image: cloud(unit * 0.65, 13), x: 0.22, y: 0.08, speed: 0.4 },
  ].map((item) => ({ ...item, x: item.x * width, y: item.y * height, speed: item.speed * unit }));
  const flight = balloon(unit);
  let time = 0;
  return {
    canvas: surface.canvas,
    step: (seconds) => {
      time += seconds;
      surface.clearRect(0, 0, width, height);
      for (const [index, item] of drifting.entries()) {
        item.x += item.speed * seconds;
        if (item.x > width) item.x = -item.image.width;
        surface.drawImage(item.image, item.x, item.y);
        if (index !== 0) continue;
        const x = width * 0.8 + Math.sin(time * 0.09) * unit * 5;
        surface.drawImage(flight, x, height * 0.2 + Math.sin(time * 0.31) * unit * 1.6);
      }
    },
  };
}

/** Kâğıttan kesilmiş bir gün: süzülen bulutlar, bir balon, tepeler ve küçük bir ev. */
export const openSky: Scene = {
  maxWidth: 1600,
  paint: paintLand,
  createLayer: createDrift,
  answer: [
    { x: 0.16, y: 0.2, radius: 0.16, color: [0.35, 0.25, 0.1] },
    { x: 0.86, y: 0.3, radius: 0.12, color: [0.2, 0.15, 0.08] },
  ],
  light: `
vec3 shade(vec2 at) {
  vec3 land = texture(picture, at).rgb;
  vec4 air = texture(layer, at);
  float horizon = smoothstep(.2, .34, at.y);
  vec3 result = mix(land, air.rgb, air.a * horizon);
  float paper = clouds(at * size / 5.) - .5;
  return result * (1. + paper * .05);
}`,
};
