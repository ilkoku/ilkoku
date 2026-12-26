import night from "@/components/account/night.module.css";
import { logoutAction } from "@/server/account/actions";

import styles from "./gate.module.css";

/** Davet başka bir adrese gönderilmişse: oturumu kapatır ve aynı davete döner. */
export const SwitchAccount = ({ returnPath }: { returnPath: string }) => (
  <form action={logoutAction} className={styles.links}>
    <input type="hidden" name="next" value={returnPath} />
    <button type="submit" className={night.button}>
      Çıkış yap, doğru hesapla gir
    </button>
  </form>
);
