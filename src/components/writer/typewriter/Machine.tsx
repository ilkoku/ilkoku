"use client";

import { useImperativeHandle, useRef, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from "react";

import arm from "@/assets/writer/typewriter/arm.webp";
import body from "@/assets/writer/typewriter/body.webp";
import carriage from "@/assets/writer/typewriter/carriage.webp";
import keySheet from "@/assets/writer/typewriter/keys.webp";
import { writingDesk } from "@/content/writer";
import { wantsStillness } from "@/lib/accessibility/stillness";

import { command, keyOf, keys, lever, photo, spaceBar } from "./keyboard";
import styles from "./machine.module.css";

type Place = {
  /** Vuruş çizgisinin ekrandaki yüksekliği. */
  line: number;
  paper: number;
  middle: number;
  drift: number;
  duration: number;
};

export type MachineHandle = {
  place: (place: Place) => void;
  /** Yazılan karakterin ya da `command` işaretinin tuşu iner. */
  press: (sign: string) => void;
  /** Satır sonu zilinin görünen karşılığı. */
  ring: () => void;
};

type MachineProps = {
  isShown: boolean;
  /** Basılı duran tuşların işaretleri. */
  held: readonly string[];
  hasVisibleBell: boolean;
  onKey: (sign: string) => void;
  handle: Ref<MachineHandle>;
};

/** Fotoğraf pikselini ekrana çevirir; `--unit` kâğıdın merdaneye oturduğu ölçektir. */
const px = (value: number) => `calc(${value} * var(--unit))`;

const area = ({ left, top, width, height }: typeof lever): CSSProperties => ({
  left: px(left),
  top: px(top),
  width: px(width),
  height: px(height),
});

/** Tuş yüzeyi, altındaki halkası ve kenar payıyla birlikte fotoğraftan kesilir. */
const cut = (place: typeof lever): CSSProperties => ({
  ...area(place),
  backgroundImage: `url(${keySheet.src})`,
  backgroundSize: `${px(photo.width)} ${px(photo.height)}`,
  backgroundPosition: `${px(-place.left)} ${px(-place.top)}`,
});

const layer = ({ src }: { src: string }): CSSProperties => ({ backgroundImage: `url(${src})` });

/** Harf yazmayan tuşların üstündeki çizimler; her cihazda aynı görünsün diye yazı değildir. */
const drawings: Record<string, ReactNode> = {
  [command.erase]: <path d="M9 5h12v14H9l-7-7zM12 9.5l5 5m0-5-5 5" />,
  [command.tab]: <path d="M3 12h14m-5-5 5 5-5 5M21 5v14" />,
  [command.lock]: <path d="m12 3 8 8h-4v5H8v-5H4zM8 20.5h8" />,
  [command.shift]: <path d="m12 3 9 9h-5v8H8v-8H3z" />,
  [command.enter]: <path d="M20 4v8a3 3 0 0 1-3 3H4m5-5-5 5 5 5" />,
};

/** Kâğıdın genişliğine göre daktilonun ölçeği. */
export const unitOf = (paper: number) => paper / photo.roller;

/** Vuruş çizgisinin altında kalan yükseklik; altın çerçevenin son birkaç pikseli ekrandan taşar. */
export const depthOf = (paper: number) => (photo.height - photo.strike - 24) * unitOf(paper);

/**
 * Daktilo: arabası kâğıdın arkasında, gövdesi önündedir. Basılan tuş iner, kolu kâğıda vurur;
 * resimdeki tuşlar fareyle de yazar. Klavyenin kendisi zaten yazdığı için ekran okuyucudan gizlidir.
 */
export function Machine({ isShown, held, hasVisibleBell, onKey, handle }: MachineProps) {
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const space = useRef<HTMLButtonElement>(null);
  const hammer = useRef<HTMLElement>(null);
  const bell = useRef<HTMLSpanElement>(null);

  useImperativeHandle(handle, () => {
    const push = (element: Element | null | undefined) => {
      const down = { transform: wantsStillness() ? "none" : `translateY(${px(9)})`, filter: "brightness(0.82)" };
      element?.animate([down, { ...down, offset: 0.35 }, { transform: "none", filter: "none" }], {
        duration: 190,
        easing: "ease-out",
      });
    };
    return {
      place: ({ line, paper, middle, drift, duration }) => {
        for (const side of [back.current, front.current]) {
          if (!side) continue;
          side.style.setProperty("--unit", `${unitOf(paper)}px`);
          side.style.setProperty("--line", `${line}px`);
          side.style.setProperty("--middle", `${middle}px`);
          side.style.setProperty("--drift", `${drift}px`);
          side.style.setProperty("--pace", `${duration}ms`);
        }
      },
      press: (sign) => {
        if (sign === command.space) return push(space.current);
        const place = keyOf(sign);
        push(buttons.current?.children[place]);
        if (sign in drawings || wantsStillness()) return;
        // Kol sepetteki yerinden kalkar, vuruş noktasına varır ve geri düşer.
        const rest = place < 0 ? 0 : (keys[place].x - photo.width / 2) * -0.11;
        hammer.current?.animate(
          [
            { opacity: 1, transform: `rotate(${rest}deg) scaleY(1)` },
            { opacity: 1, transform: "rotate(0deg) scaleY(-1.6)", offset: 0.4 },
            { opacity: 1, transform: `rotate(${rest}deg) scaleY(1)` },
          ],
          { duration: 120, easing: "ease-in-out" },
        );
      },
      ring: () =>
        void bell.current?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 1400 }),
    };
  }, []);

  // Yazı alanı odakta kalsın: tuşa basmak imleci ve seçimi değiştirmez.
  const button = (sign: string) => ({
    type: "button" as const,
    tabIndex: -1,
    onPointerDown: (event: PointerEvent) => {
      event.preventDefault();
      onKey(sign);
    },
  });

  return (
    <>
      <div ref={back} className={styles.back} data-shown={isShown} aria-hidden="true">
        <div className={styles.carriage} style={{ ...layer(carriage), height: px(carriage.height) }} />
      </div>
      <div
        ref={front}
        className={styles.front}
        data-shown={isShown}
        data-writing="true"
        aria-hidden="true"
        onMouseDown={(event) => event.preventDefault()}
      >
        <div className={styles.body} style={{ ...layer(body), height: px(photo.height) }}>
          <i ref={hammer} className={styles.hammer} style={layer(arm)} />
          <span className={styles.ground} />
          <button {...button(command.enter)} className={styles.lever} style={area(lever)} />
          <div ref={buttons}>
            {keys.map(({ sign, upper, x, y, radius }) => (
              <button
                key={sign}
                {...button(sign)}
                className={styles.key}
                data-held={held.includes(sign)}
                data-double={upper !== undefined}
                style={cut({
                  left: x - radius - 4,
                  top: y - radius * 0.7 - 5,
                  width: radius * 2 + 8,
                  height: radius * 1.85 + 10,
                })}
              >
                {upper ? <small>{upper}</small> : null}
                {drawings[sign] ? <svg viewBox="0 0 24 24">{drawings[sign]}</svg> : sign}
              </button>
            ))}
          </div>
          <button ref={space} {...button(command.space)} className={styles.key} style={cut(spaceBar)} />
        </div>
        {hasVisibleBell ? (
          <span ref={bell} className={styles.bell}>
            {writingDesk.typewriter.lineEnd}
          </span>
        ) : null}
      </div>
    </>
  );
}
