import form from "@/components/ui/form.module.css";
import { openRatings, ratings } from "@/lib/catalog/query";
import type { WorkFilters } from "@/lib/catalog";

/** Eser listelerinin ortak süzgeç alanları: arama, tür ve hitap yaşı. */
export function FilterFields({ filters, genres }: { filters: WorkFilters; genres: string[] }) {
  return (
    <>
      <label className={form.field}>
        <span>Eser veya yazar ara</span>
        <input
          type="search"
          name="arama"
          maxLength={100}
          placeholder="Başlık, tanıtım veya yazar"
          defaultValue={filters.search}
        />
      </label>
      <label className={form.field}>
        <span>Tür</span>
        <select name="tur" defaultValue={filters.genre ?? ""}>
          <option value="">Tüm türler</option>
          {genres.map((genre) => (
            <option key={genre}>{genre}</option>
          ))}
        </select>
      </label>
      <label className={form.field}>
        <span>Hitap yaşı</span>
        <select name="hitap" defaultValue={filters.rating ?? ""}>
          <option value="">Tüm hitap yaşları</option>
          {openRatings.map((rating) => (
            <option key={rating} value={rating}>
              {ratings[rating].short}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
