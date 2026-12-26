import { writingDesk } from "@/content/writer";

import styles from "./desk.module.css";

type StaleNoticeProps = { isBusy: boolean; onKeep: () => void; onOpenSaved: () => void };

const { stale: texts } = writingDesk;

/** Aynı metin iki yerde yazıldığında hangisinin kalacağını yazara sorar. */
export function StaleNotice({ isBusy, onKeep, onOpenSaved }: StaleNoticeProps) {
  return (
    <div className={styles.stale} role="alert">
      <p>{texts.text}</p>
      <button type="button" className={styles.outline} disabled={isBusy} onClick={onKeep}>
        {texts.keep}
      </button>
      <button type="button" className={styles.outline} disabled={isBusy} onClick={onOpenSaved}>
        {texts.open}
      </button>
    </div>
  );
}
