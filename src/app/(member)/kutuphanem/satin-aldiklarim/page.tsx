import Link from "next/link";

import night from "@/components/account/night.module.css";
import styles from "@/components/reader/library.module.css";
import { ShelfCover } from "@/components/reader/ShelfCover";
import { library as page } from "@/content/reader";
import { shortDate } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";
import { requireReader } from "@/server/reader/access";
import { getLibrary } from "@/server/reader/library";

export const metadata = { title: page.seoTitle };

const path = "/kutuphanem/satin-aldiklarim";

export default async function PurchasedWorksPage() {
  const { user } = await requireReader(path);
  const items = await getLibrary(user.id);

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={night.eyebrow}>{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p>{page.text}</p>
        </div>
        <Link href="/okuyucu">{page.back}</Link>
      </header>
      {items.length > 0 ? (
        <ul className={styles.items}>
          {items.map((item) => (
            <li key={item.id}>
              <ShelfCover work={item} className={styles.cover} />
              <div>
                <h2>{item.title}</h2>
                <p>{item.author}</p>
                <small>
                  {item.isPurchase ? page.purchased : page.granted} · {shortDate(item.grantedAt)}
                </small>
              </div>
              {item.slug ? (
                <Link className={night.button} href={withReturnPath(`/oku/${item.slug}/kapak`, path)} prefetch={false}>
                  {page.read}
                </Link>
              ) : (
                <span>Eser şu an yayında değil</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>{page.empty}</p>
          <Link className={night.button} href="/kesfet">
            Eserleri keşfet
          </Link>
        </div>
      )}
    </div>
  );
}
