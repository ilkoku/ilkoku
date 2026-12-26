import Form from "next/form";
import Link from "next/link";

import desk from "@/components/writer/desk.module.css";
import { deskPage, publisherPaths } from "@/content/publisher";
import { deskChoices, type DeskChoice, type DeskFilters } from "@/lib/publisher/desk-filters";

import styles from "./publisher.module.css";

function Choice({ name, filters }: { name: DeskChoice; filters: DeskFilters }) {
  const { label, options } = deskChoices[name];
  return (
    <label>
      {label}
      <select name={name} defaultValue={filters[name] ?? ""}>
        <option value="">{deskPage.filters.all}</option>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DeskFilterForm({ filters, genres }: { filters: DeskFilters; genres: string[] }) {
  const { search, placeholder, genre, from, to, all, submit, clear } = deskPage.filters;

  return (
    // Süzgeç değişince alanlar adresteki değerlerle yeniden kurulur.
    <Form key={JSON.stringify(filters)} action={publisherPaths.desk} scroll={false} className={styles.filters}>
      <label>
        {search}
        <input type="search" name="arama" maxLength={160} placeholder={placeholder} defaultValue={filters.arama} />
      </label>
      <Choice name="durum" filters={filters} />
      <label>
        {genre}
        <select name="tur" defaultValue={filters.tur ?? ""}>
          <option value="">{all}</option>
          {genres.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <Choice name="editor" filters={filters} />
      <Choice name="sozlesme" filters={filters} />
      <Choice name="plan" filters={filters} />
      <label>
        {from}
        <input type="date" name="baslangic" defaultValue={filters.baslangic} />
      </label>
      <label>
        {to}
        <input type="date" name="bitis" defaultValue={filters.bitis} />
      </label>
      <div>
        <button type="submit" className={desk.primary}>
          {submit}
        </button>
        <Link href={publisherPaths.desk} className={desk.quiet} scroll={false}>
          {clear}
        </Link>
      </div>
    </Form>
  );
}
