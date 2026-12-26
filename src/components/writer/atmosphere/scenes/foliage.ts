import type { Surface } from "./types";

function leaf(surface: Surface, x: number, y: number, length: number, angle: number) {
  surface.save();
  surface.translate(x, y);
  surface.rotate(angle);
  surface.beginPath();
  surface.moveTo(0, 0);
  surface.quadraticCurveTo(length * 0.5, -length * 0.34, length, 0);
  surface.quadraticCurveTo(length * 0.5, length * 0.34, 0, 0);
  surface.fill();
  surface.restore();
}

/** Dalın gölgesi: ince bir gövde ve iki yanında yapraklar. */
export function branch(surface: Surface, random: () => number, from: [number, number], angle: number, length: number, unit: number) {
  let [x, y] = from;
  let heading = angle;
  const steps = 16;
  surface.lineWidth = unit * 0.55;
  for (let index = 0; index < steps; index += 1) {
    const nextX = x + (Math.cos(heading) * length) / steps;
    const nextY = y + (Math.sin(heading) * length) / steps;
    surface.beginPath();
    surface.moveTo(x, y);
    surface.lineTo(nextX, nextY);
    surface.stroke();
    const size = unit * (9 - (index / steps) * 4) * (0.75 + random() * 0.5);
    leaf(surface, nextX, nextY, size, heading - 0.65 - random() * 0.5);
    leaf(surface, nextX, nextY, size, heading + 0.65 + random() * 0.5);
    heading += (random() - 0.42) * 0.22;
    [x, y] = [nextX, nextY];
  }
}
