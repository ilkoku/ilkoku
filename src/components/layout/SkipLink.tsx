import styles from "./SkipLink.module.css";

/** Klavyeyle gezeni menüyü geçip sayfanın içeriğine götürür; yalnız odaklanınca görünür. */
export const SkipLink = ({ href = "#icerik" }: { href?: string }) => (
  <a className={styles.skip} href={href}>
    İçeriğe geç
  </a>
);
