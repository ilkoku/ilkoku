"use client";

import { useEffect, useRef } from "react";

import type { FamilyName } from "@/lib/writer/atmosphere/families";

import styles from "./atmosphere.module.css";
import { scenes } from "./scenes";
import { createStage, type Stage } from "./scenes/stage";

type SceneProps = {
  name: FamilyName;
  isSoft: boolean;
  hasMotion: boolean;
  /** Her artışında sahnenin ışığı yanar; 0 iken hiç yanmamıştır. */
  answers: number;
};

const frame = 1 / 30;

/** Fotoğraf inmezse sahne kurulmaz, ortamın düz rengi kalır. */
const loadPhoto = (address: string) =>
  fetch(address)
    .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(address))))
    .then((blob) => createImageBitmap(blob));

/** Kâğıdın arkasındaki sahne. Sekme gizlenince durur; hareket kapalıysa tek kare çizilir. */
export function Scene({ name, isSoft, hasMotion, answers }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const answeredAt = useRef<number | null>(null);

  useEffect(() => {
    answeredAt.current = answers > 0 ? performance.now() : null;
  }, [answers]);

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    let stage: Stage | null = null;
    let request = 0;
    let last = 0;
    let photo: ImageBitmap | undefined;
    let isGone = false;

    const sinceAnswer = () => (answeredAt.current === null ? null : (performance.now() - answeredAt.current) / 1000);
    const run = (now: number) => {
      request = requestAnimationFrame(run);
      const passed = (now - last) / 1000;
      if (passed < frame * 0.9) return;
      last = now;
      stage?.draw(Math.min(passed, 0.1), sinceAnswer());
    };
    const build = (width: number, height: number) => {
      stage?.dispose();
      const canvas = document.createElement("canvas");
      box.replaceChildren(canvas);
      const scale = Math.min(1, scenes[name].maxWidth / Math.max(width, height));
      stage = createStage(canvas, scenes[name], Math.round(width * scale), Math.round(height * scale), photo);
      stage?.draw(frame, sinceAnswer());
    };

    // Telefonda klavye açılınca yalnız yükseklik değişir; sahne o zaman yeniden kurulmaz.
    let size = { width: 0, height: 0 };
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const { width, height } = contentRect;
      if (width === 0 || (width === size.width && height <= size.height)) return;
      size = { width, height };
      build(width, height);
    });
    const start = () => {
      if (isGone) return;
      observer.observe(box);
      if (hasMotion) request = requestAnimationFrame(run);
    };
    const address = scenes[name].photo?.source.src;
    if (!address) start();
    else {
      void loadPhoto(address).then((loaded) => {
        photo = loaded;
        start();
      }, () => undefined);
    }
    return () => {
      isGone = true;
      observer.disconnect();
      cancelAnimationFrame(request);
      stage?.dispose();
      photo?.close();
    };
  }, [name, hasMotion]);

  return <div ref={host} className={styles.scene} data-soft={isSoft} aria-hidden="true" />;
}
