import { branch } from "./foliage";
import { seeded, type Scene, type Surface } from "./types";

/** Kırmızı kanalda jaluziden süzülen ışık, yeşilde saksıdaki dalın gölgesi. */
function paintBlinds(surface: Surface, width: number, height: number) {
  const random = seeded(31);
  const unit = Math.max(height, width * 0.6) / 100;
  surface.fillStyle = "#000";
  surface.fillRect(0, 0, width, height);
  surface.globalCompositeOperation = "lighter";

  surface.save();
  surface.filter = `blur(${unit * 0.5}px)`;
  surface.translate(width * 0.5, height * 0.44);
  surface.transform(1, 0.2, -0.3, 1, 0, 0);
  surface.fillStyle = "#f00";
  const [pane, gap, slat] = [Math.max(unit * 34, width * 0.3), unit * 3, unit * 3.1];
  for (const side of [-1, 0]) {
    const left = side * (pane + gap) + gap / 2;
    for (let line = -12; line < 12; line += 1) surface.fillRect(left, line * slat, pane, slat * 0.62);
  }
  surface.restore();

  surface.filter = `blur(${unit * 0.6}px)`;
  surface.fillStyle = surface.strokeStyle = "#0f0";
  branch(surface, random, [width * 0.99, height * 1.02], -2.0, unit * 62, unit);
  branch(surface, random, [width * 1.01, height * 0.98], -2.45, unit * 46, unit);
  branch(surface, random, [width * 0.98, height * 1.03], -1.62, unit * 52, unit);
  surface.filter = "none";
  surface.globalCompositeOperation = "source-over";
}

/** Aydınlık stüdyo: beyaz duvarda jaluzi ışığı ve bir bitkinin gölgesi. */
export const blinds: Scene = {
  maxWidth: 1200,
  paint: paintBlinds,
  answer: [
    { x: 0.7, y: 0.4, radius: 0.45, color: [0.16, 0.13, 0.08] },
  ],
  light: `
vec3 shade(vec2 at) {
  vec2 sway = vec2(sin(time * .5 + at.y * 5.), cos(time * .37 + at.x * 5.)) * .004;
  float slats = texture(picture, at + vec2(0., sin(time * .12) * .006)).r;
  float leaves = texture(picture, at + sway).g;
  float day = .85 + .15 * noise(vec2(time * .12, 2.));
  float sun = slats * (1. - leaves * .85) * day;
  vec3 wall = mix(vec3(.80, .825, .875), vec3(.885, .90, .935), at.y * .5 + at.x * .3);
  wall *= 1. - leaves * .10;
  vec3 lit = vec3(1., .975, .93);
  float plaster = clouds(at * vec2(size.x / size.y, 1.) * 40.) - .5;
  return mix(wall, lit, sun * .9) * (1. + plaster * .025);
}`,
};
