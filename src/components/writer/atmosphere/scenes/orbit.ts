import { seeded, type Scene, type Surface } from "./types";

/** Yıldızlar ve arkalarındaki silik bulutsu; ekrandan geniş bir kare, yavaşça döner. */
function paintStars(surface: Surface, width: number, height: number) {
  const random = seeded(33);
  const unit = Math.max(width, height) / 1000;
  surface.fillStyle = "#000";
  surface.fillRect(0, 0, width, height);
  const colors = ["255, 255, 255", "200, 220, 255", "255, 232, 205"];
  for (let index = 0; index < 1500; index += 1) {
    const brightness = random() ** 9;
    const radius = unit * (0.45 + brightness * 1.3);
    const [x, y] = [random(0, width), random(0, height)];
    const color = colors[Math.floor(random(0, 3))];
    surface.fillStyle = `rgba(${color}, ${0.3 + brightness * 0.7})`;
    surface.beginPath();
    surface.arc(x, y, radius, 0, Math.PI * 2);
    surface.fill();
    if (brightness < 0.5) continue;
    const glow = surface.createRadialGradient(x, y, 0, x, y, radius * 5);
    glow.addColorStop(0, `rgba(${color}, 0.22)`);
    glow.addColorStop(1, `rgba(${color}, 0)`);
    surface.fillStyle = glow;
    surface.fillRect(x - radius * 5, y - radius * 5, radius * 10, radius * 10);
  }
}

/** Yörünge penceresi: altta dönen gezegenin ışıklı kenarı, üstte yıldızlar. */
export const orbit: Scene = {
  maxWidth: 1600,
  paint: paintStars,
  answer: [
    { x: 0.79, y: 0.2, radius: 0.006, color: [1, 1, 1] },
    { x: 0.79, y: 0.2, radius: 0.03, color: [0.35, 0.42, 0.6] },
    { x: 0.2, y: 0.3, radius: 0.005, color: [0.9, 0.95, 1] },
  ],
  light: `
vec3 shade(vec2 at) {
  float wide = size.x / size.y;
  vec2 p = vec2((at.x - .5) * wide, at.y);
  float reach = max(1.5, wide * 1.25);
  vec2 middle = vec2(wide * .12, .2 - reach);
  float away = length(p - middle) - reach;
  float around = atan(p.x - middle.x, p.y - middle.y);

  vec3 space = mix(vec3(.16, .21, .43), vec3(.095, .125, .30), smoothstep(.1, 1., at.y));
  float cloud = clouds(p * 1.7 + vec2(time * .004, 3.));
  space += vec3(.17, .13, .30) * smoothstep(.42, .85, cloud) * .75;
  space += vec3(.05, .16, .22) * smoothstep(.5, .9, clouds(p * 1.3 + 11.)) * .8;
  float turn = time * .0016;
  vec2 q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (at - vec2(.5, .2)) * .82 + vec2(.5, .42);
  float twinkle = .72 + .28 * noise(at * size / 14. + time * 1.1);
  space += texture(picture, abs(1. - abs(1. - q))).rgb * twinkle * smoothstep(.0, .12, away);

  // Güneş, gezegenin sağ ardından doğuyor; kenar orada en parlak.
  float dawn = exp(-pow((around - .2) * 2.6, 2.));
  vec3 air = mix(vec3(.30, .52, .92), vec3(.80, .90, 1.), dawn);
  vec3 result = space + air * exp(-max(away, 0.) * 26.) * (.24 + dawn * .5) + air * exp(-max(away, 0.) * 7.) * (.07 + dawn * .13);

  if (away < 0.) {
    float depth = -away;
    vec2 ground = vec2(around * 6. + time * .004, sqrt(depth) * 5.);
    float weather = smoothstep(.42, .78, clouds(ground * vec2(1.6, 1.2) + clouds(ground * 2.) * .9));
    float day = exp(-depth * 5.) * (.32 + dawn * .8) + .10;
    vec3 sea = mix(vec3(.07, .16, .36), vec3(.12, .34, .55), day);
    vec3 planet = mix(sea, vec3(.78, .88, 1.), weather * .75) * (day * 1.15 + .12);
    planet += air * exp(-depth * 34.) * (.28 + dawn * .42);
    result = mix(result, planet, smoothstep(0., .004, depth));
  }
  return min(result, vec3(1.));
}`,
};
