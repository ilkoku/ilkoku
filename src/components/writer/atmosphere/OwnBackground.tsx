import type { Background } from "@/lib/writer/atmosphere/background";

import styles from "./atmosphere.module.css";

/** Yazarın kendi görseli: ölçüsü ne olursa olsun ekranı doldurur. */
export function OwnBackground({ background, isSoft }: { background: Background; isSoft: boolean }) {
  const { url, focus, isSmall } = background;
  return (
    <div className={styles.scene} data-soft={isSoft} data-small={isSmall} aria-hidden="true">
      {/* Görsel yazarın tarayıcısında zaten küçültüldü; yeniden boyutlandırma gerekmez. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" style={{ objectPosition: `${focus.x}% ${focus.y}%` }} />
    </div>
  );
}
