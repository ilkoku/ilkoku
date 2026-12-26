import { branch } from "./foliage";
import { seeded, type Scene, type Surface } from "./types";

/** Kırmızı kanalda pencereden düşen ışık, yeşilde önündeki dalların gölgesi. */
function paintShadows(surface: Surface, width: number, height: number) {
  const random = seeded(12);
  const unit = Math.max(height, width * 0.6) / 100;
  surface.fillStyle = "#000";
  surface.fillRect(0, 0, width, height);
  surface.globalCompositeOperation = "lighter";

  surface.save();
  surface.filter = `blur(${unit * 0.9}px)`;
  surface.translate(width * 0.5, height * 0.47);
  surface.transform(1, -0.24, 0.32, 1, 0, 0);
  surface.fillStyle = "#f00";
  const [paneWidth, paneHeight, bar] = [Math.max(unit * 30, width * 0.235), unit * 27, unit * 2.4];
  for (let column = -2; column < 2; column += 1) {
    for (let row = -2; row < 2; row += 1) {
      surface.fillRect(column * (paneWidth + bar), row * (paneHeight + bar), paneWidth, paneHeight);
    }
  }
  surface.restore();

  surface.filter = `blur(${unit * 0.75}px)`;
  surface.fillStyle = surface.strokeStyle = "#0f0";
  branch(surface, random, [width * 1.04, height * -0.05], 2.45, unit * 74, unit);
  branch(surface, random, [width * 1.05, height * 0.42], 2.8, unit * 50, unit);
  branch(surface, random, [width * -0.05, height * 1.02], -0.72, unit * 62, unit);
  branch(surface, random, [width * -0.04, height * 0.6], -0.35, unit * 40, unit);
  surface.filter = "none";
  surface.globalCompositeOperation = "source-over";
}

/** Sabah odası: duvara vuran pencere ışığı ve hafifçe sallanan yaprak gölgeleri. */
export const windowLight: Scene = {
  maxWidth: 1100,
  paint: paintShadows,
  answer: [
    { x: 0.75, y: 0.3, radius: 0.45, color: [0.2, 0.15, 0.08] },
  ],
  light: `
vec3 shade(vec2 at) {
  float breeze = .6 + .4 * sin(time * .23);
  vec2 sway = vec2(sin(time * .55 + at.y * 5.), cos(time * .43 + at.x * 6.)) * .006 * breeze;
  sway += (vec2(noise(at * 5. + time * .16), noise(at * 5. + 9. - time * .13)) - .5) * .014;
  float window = texture(picture, at).r;
  float leaves = texture(picture, at + sway).g;
  float sun = window * (1. - leaves * .82);
  vec3 wall = mix(vec3(.88, .735, .70), vec3(.94, .815, .765), at.y * .6 + at.x * .4);
  vec3 lit = mix(vec3(1., .885, .80), vec3(1., .94, .86), at.x);
  float plaster = clouds(at * vec2(size.x / size.y, 1.) * 34.) - .5;
  vec3 result = mix(wall, lit, sun);
  return result * (1. + plaster * .035) + vec3(.03, .012, 0.) * sin(time * .2) * sun;
}`,
};
