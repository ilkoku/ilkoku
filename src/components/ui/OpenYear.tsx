import styles from "./open-year.module.css";

const OPEN_YEAR = "202∞";

/**
 * Metindeki "202∞" yılını yazar. Sonsuz işareti altın bir anahtarın başıdır:
 * gövdesi ve dişleri sağa uzanır. Ekran okuyucu onun yerine "Her yıl" der.
 */
export function OpenYear({ text }: { text: string }) {
  const [before, after] = text.split(OPEN_YEAR);
  if (after === undefined) return text;

  return (
    <>
      {before}
      <span className="sr-only">Her yıl</span>
      <span aria-hidden="true" className={styles.year}>
        202
        <svg className={styles.key} viewBox="0 0 70 26">
          <path d="M22 13C18 7 15 3 10.5 3a8 10 0 0 0 0 20C15 23 18 19 22 13s7-10 11.5-10a8 10 0 0 1 0 20C29 23 26 19 22 13Z" />
          <path d="M41.5 13H68M57.5 13v8M66 13v6" />
        </svg>
      </span>
      {after}
    </>
  );
}
