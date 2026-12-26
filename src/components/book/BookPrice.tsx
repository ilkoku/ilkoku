import { price } from "@/lib/commerce/money";
import type { BookSale } from "@/server/commerce/listing";

import styles from "./book.module.css";

/** Eserin satış fiyatı; satın almış okura fiyat yerine eserin kütüphanesinde olduğu söylenir. */
export const BookPrice = ({ sale }: { sale: BookSale }) => (
  <p className={styles.price}>
    {sale.isOwned ? (
      <strong>Bu eser kütüphanende</strong>
    ) : (
      <>
        <strong>{price(sale.total)}</strong>
        <small>{sale.total > 0 ? "KDV dahil, tek seferlik ödeme" : "Şu an ücretsiz; ödeme alınmaz"}</small>
      </>
    )}
  </p>
);
