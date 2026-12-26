import Form from "next/form";
import Link from "next/link";

import night from "@/components/account/night.module.css";
import type { ListPage } from "@/content/reader";
import { ratings } from "@/lib/catalog/query";
import {
  activeFilters,
  allowedRatings,
  fieldsOf,
  languageLabels,
  lengthLabels,
  reviewLabels,
  type FilterField,
  type ListFilters,
} from "@/lib/reader/filters";
import { guides } from "@/lib/writing-school";

import { DeskPanel } from "./DeskPanel";
import styles from "./reader-lists.module.css";

type FilterDeskProps = { page: ListPage; filters: ListFilters; canReadAdult: boolean };
type ChoiceProps = { label: string; name: string; value?: string; all?: string; options: string[][] };

function Choice({ label, name, value = "", all, options }: ChoiceProps) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value}>
        {all ? <option value="">{all}</option> : null}
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function FilterInput({ field, page, filters, canReadAdult }: FilterDeskProps & { field: FilterField }) {
  switch (field) {
    case "search":
      return (
        <label className={styles.search}>
          Arama
          <input type="search" name="arama" maxLength={220} placeholder={page.placeholder} defaultValue={filters.search} />
        </label>
      );
    case "genre": {
      const genres = guides.map(({ label }) => [label, label]);
      return <Choice label="Tür" name="tur" value={filters.genre} all="Tüm türler" options={genres} />;
    }
    case "rating": {
      const allowed = allowedRatings(canReadAdult).map((rating) => [rating, ratings[rating].short]);
      return <Choice label="Hitap yaşı" name="hitapYasi" value={filters.rating} all="Tümü" options={allowed} />;
    }
    case "review":
      return (
        <Choice label="Editör durumu" name="editor" value={filters.review} all="Tümü" options={Object.entries(reviewLabels)} />
      );
    case "language":
      return (
        <Choice label="Dil" name="dil" value={filters.language} all="Tüm diller" options={Object.entries(languageLabels)} />
      );
    case "length":
      return (
        <Choice
          label="Kelime sayısı"
          name="kelime"
          value={filters.length}
          all="Tümü"
          options={Object.entries(lengthLabels)}
        />
      );
    case "city":
      return (
        <label>
          Şehir
          <input name="sehir" maxLength={120} placeholder="Örn. İstanbul" defaultValue={filters.city} />
        </label>
      );
  }
}

export function FilterDesk({ page, filters, canReadAdult }: FilterDeskProps) {
  const active = activeFilters(page, filters);
  const clearHref = page.fixed ? `${page.path}?${new URLSearchParams(page.fixed)}` : page.path;

  return (
    <DeskPanel className={styles.filters} isOpen={active.length > 0} isWideOpen={page.isDeskOpen}>
      <summary>
        <span>
          <span className={night.eyebrow}>Arama ve süzgeçler</span>
          <strong>{page.filterTitle}</strong>
        </span>
      </summary>
      {/* Süzgeç değişince alanlar adresteki değerlerle yeniden kurulur. */}
      <Form key={JSON.stringify(filters)} action={`${page.path}#sonuclar`}>
        {Object.entries(page.fixed ?? {}).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        {fieldsOf(page).map((field) => (
          <FilterInput key={field} field={field} page={page} filters={filters} canReadAdult={canReadAdult} />
        ))}
        {page.sorts.length > 1 ? (
          <Choice
            label="Sıralama"
            name="siralama"
            value={filters.sort}
            options={page.sorts.map(({ value, label }) => [value, label])}
          />
        ) : null}
        <button type="submit" className={night.button}>
          Sonuçları göster
        </button>
      </Form>
      {active.length > 0 ? (
        <ul className={styles.active} aria-label="Açık süzgeçler">
          {active.map(({ label, href }) => (
            <li key={label}>
              <Link href={href} scroll={false} aria-label={`${label} süzgecini kaldır`}>
                {label} <span aria-hidden="true">×</span>
              </Link>
            </li>
          ))}
          <li>
            <Link href={clearHref} scroll={false}>
              Tümünü temizle
            </Link>
          </li>
        </ul>
      ) : (
        <p className={styles.hint}>{page.filterHint}</p>
      )}
    </DeskPanel>
  );
}
