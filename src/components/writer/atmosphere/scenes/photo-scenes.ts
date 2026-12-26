import mistyHouse from "@/assets/writer/scenes/misty-house.webp";
import lightForest from "@/assets/writer/scenes/light-forest.webp";
import eveningLamp from "@/assets/writer/scenes/evening-lamp.webp";
import oldStudy from "@/assets/writer/scenes/old-study.webp";
import openRoad from "@/assets/writer/scenes/open-road.webp";
import drawingTable from "@/assets/writer/scenes/drawing-table.webp";
import stageLight from "@/assets/writer/scenes/stage-light.webp";
import library from "@/assets/writer/scenes/library.webp";

import type { Scene } from "./types";

/* Fotoğraflı sahneler. Resim durur; üstünden yalnız ışık, sis ve toz geçer. */
const maxWidth = 1800;

export const photoScenes = {
  /** Sisli ev: sis bahçenin içinden ağır ağır geçer. */
  mistyHouse: {
    maxWidth,
    photo: { source: mistyHouse, focus: 88 },
    answer: [
      { x: 0.856, y: 0.665, radius: 0.016, color: [1, 0.78, 0.42] },
      { x: 0.856, y: 0.67, radius: 0.06, color: [0.3, 0.2, 0.1] },
      { x: 0.815, y: 0.66, radius: 0.035, color: [0.45, 0.3, 0.14] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 garden = texture(picture, at).rgb;
  vec2 wide = at * vec2(size.x / size.y, 1.);
  float mist = clouds(wide * vec2(1.6, 3.) + vec2(time * .022, time * .006));
  mist = smoothstep(.38, .78, mist) * smoothstep(1.05, .25, at.y);
  return mix(garden, vec3(.80, .84, .90), mist * .5);
}`,
  },
  /** Işıklı orman: ışık huzmeleri açılıp kapanır, içinde tozlar süzülür. */
  lightForest: {
    maxWidth,
    photo: { source: lightForest, focus: 38 },
    answer: [
      { x: 0.207, y: 0.735, radius: 0.035, color: [0.25, 0.75, 0.62] },
      { x: 0.186, y: 0.83, radius: 0.03, color: [0.8, 0.5, 0.16] },
      { x: 0.262, y: 0.82, radius: 0.03, color: [0.8, 0.5, 0.16] },
      { x: 0.79, y: 0.765, radius: 0.035, color: [0.25, 0.75, 0.62] },
      { x: 0.822, y: 0.815, radius: 0.03, color: [0.8, 0.5, 0.16] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 trees = texture(picture, at).rgb;
  vec2 wide = at * vec2(size.x / size.y, 1.);
  float light = dot(trees, vec3(.3, .59, .11));
  float ray = noise(vec2(wide.x * 5. + wide.y * 4. + time * .07, time * .05));
  vec3 result = trees * (1. + smoothstep(.35, .8, light) * (ray - .45) * .34);
  float dust = motes(at, 11.) + motes(at + .37, 19.) * .7;
  result += vec3(1., .88, .55) * dust * smoothstep(.2, .6, light) * .75;
  return mix(result, vec3(.42, .50, .36), .1);
}`,
  },
  /** Akşam lambası: lambanın ışığı belli belirsiz soluk alır. */
  eveningLamp: {
    maxWidth,
    photo: { source: eveningLamp, focus: 4 },
    answer: [
      { x: 0.06, y: 0.34, radius: 0.3, color: [0.34, 0.22, 0.1] },
      { x: 0.06, y: 0.12, radius: 0.22, color: [0.2, 0.13, 0.06] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 room = texture(picture, at).rgb;
  float warm = smoothstep(.0, .35, room.r - room.b);
  float breath = sin(time * .5) * .5 + sin(time * 1.3 + 2.) * .2;
  return room * (1. + vec3(.030, .022, .010) * breath * warm);
}`,
  },
  /** Eski çalışma odası: yandan giren güneşte tozlar. */
  oldStudy: {
    maxWidth,
    photo: { source: oldStudy, focus: 12 },
    answer: [
      { x: 0.245, y: 0.51, radius: 0.05, color: [0.95, 0.75, 0.4] },
      { x: 0.24, y: 0.62, radius: 0.16, color: [0.42, 0.3, 0.13] },
      { x: 0.23, y: 0.82, radius: 0.12, color: [0.4, 0.27, 0.1] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 room = texture(picture, at).rgb;
  float sun = smoothstep(.55, .85, dot(room, vec3(.3, .59, .11)));
  float dust = motes(at, 13.) + motes(at + .53, 22.) * .7;
  return room * (1. + sun * .035 * sin(time * .22)) + vec3(1., .92, .72) * dust * (.12 + sun * .5) * step(.3, at.y);
}`,
  },
  /** Açık yol: vadide pus, yamaçlarda bulut gölgesi gezinir. */
  openRoad: {
    maxWidth,
    photo: { source: openRoad, focus: 74 },
    answer: [
      { x: 0.468, y: 0.655, radius: 0.007, color: [1, 0.8, 0.45] },
      { x: 0.486, y: 0.668, radius: 0.006, color: [1, 0.8, 0.45] },
      { x: 0.452, y: 0.672, radius: 0.006, color: [1, 0.75, 0.4] },
      { x: 0.475, y: 0.664, radius: 0.035, color: [0.35, 0.22, 0.1] },
      { x: 0.3, y: 0.13, radius: 0.005, color: [1, 0.98, 0.92] },
      { x: 0.3, y: 0.13, radius: 0.02, color: [0.2, 0.2, 0.22] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 pass = texture(picture, at).rgb;
  vec2 wide = at * vec2(size.x / size.y, 1.);
  float haze = clouds(wide * vec2(1.4, 5.) + vec2(time * .018, 0.));
  float valley = smoothstep(.22, .38, at.y) * smoothstep(.58, .42, at.y);
  float shade = smoothstep(.4, .7, clouds(wide * 1.3 + vec2(time * .02, 4.))) * smoothstep(.5, .3, at.y);
  return mix(pass * (1. - shade * .16), vec3(.96, .87, .82), smoothstep(.4, .75, haze) * valley * .38);
}`,
  },
  /** Çizim masası: pencerenin önünden geçen yaprakların gölgesi. */
  drawingTable: {
    maxWidth,
    photo: { source: drawingTable, focus: 90 },
    answer: [
      { x: 0.86, y: 0.42, radius: 0.3, color: [0.3, 0.24, 0.12] },
      { x: 0.12, y: 0.5, radius: 0.25, color: [0.2, 0.16, 0.08] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 desk = texture(picture, at).rgb;
  vec2 wide = at * vec2(size.x / size.y, 1.);
  float leaves = smoothstep(.42, .68, clouds(wide * 2.2 + vec2(sin(time * .21) * .12, cos(time * .17) * .1)));
  float place = smoothstep(.55, 1.15, at.y + abs(at.x - .5) * .7);
  return desk * (1. - leaves * place * vec3(.13, .12, .08));
}`,
  },
  /** Sahne ışığı: huzmenin içinde ince duman ve tozlar. */
  stageLight: {
    maxWidth,
    photo: { source: stageLight, focus: 50 },
    answer: [
      { x: 0.2, y: 0.0, radius: 0.2, color: [0.6, 0.4, 0.28] },
      { x: 0.8, y: 0.0, radius: 0.2, color: [0.6, 0.4, 0.28] },
      { x: 0.5, y: 0.84, radius: 0.2, color: [0.4, 0.26, 0.12] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 stage = texture(picture, at).rgb;
  vec2 wide = at * vec2(size.x / size.y, 1.);
  float middle = abs(at.x - .5) * size.x / size.y;
  float beam = smoothstep(.10 + (1. - at.y) * .55, .02, middle) * smoothstep(.08, .4, at.y);
  float smoke = clouds(wide * vec2(2.6, 1.8) + vec2(time * .03, -time * .025)) - .45;
  float dust = motes(at, 12.) + motes(at + .61, 21.) * .7;
  return stage + vec3(1., .80, .62) * beam * (smoke * .20 + dust * .34);
}`,
  },
  /** Kütüphane: pencereden gelen ışık yavaşça değişir. */
  library: {
    maxWidth,
    photo: { source: library, focus: 50 },
    answer: [
      { x: 0.247, y: 0.575, radius: 0.045, color: [0.45, 0.8, 0.35] },
      { x: 0.753, y: 0.575, radius: 0.045, color: [0.45, 0.8, 0.35] },
      { x: 0.247, y: 0.64, radius: 0.11, color: [0.4, 0.3, 0.12] },
      { x: 0.753, y: 0.64, radius: 0.11, color: [0.4, 0.3, 0.12] },
    ],
    light: `
vec3 shade(vec2 at) {
  vec3 hall = texture(picture, at).rgb;
  float window = smoothstep(.75, .98, dot(hall, vec3(.3, .59, .11)));
  float dust = motes(at, 14.) * smoothstep(.45, .1, abs(at.x - .5));
  hall *= 1. + window * .03 * sin(time * .3);
  return mix(hall, vec3(.93, .88, .80), .16) + vec3(1., .95, .82) * dust * .3;
}`,
  },
} satisfies Record<string, Scene>;
