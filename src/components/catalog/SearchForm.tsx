import Link from "next/link";

import form from "@/components/ui/form.module.css";
import site from "@/components/ui/site.module.css";

type SearchFormProps = {
  path: string;
  label: string;
  placeholder: string;
  submit: string;
  search?: string;
};

/** Yazar ve tür dizinlerindeki tek alanlı arama. */
export function SearchForm({ path, label, placeholder, submit, search }: SearchFormProps) {
  return (
    <form action={`${path}#liste-basligi`} className={form.filters}>
      <label className={form.field}>
        <span>{label}</span>
        <input type="search" name="arama" maxLength={100} placeholder={placeholder} defaultValue={search} />
      </label>
      <button className={site.primary} type="submit">{submit}</button>
      {search ? <Link className={site.secondary} href={path}>Aramayı temizle</Link> : null}
    </form>
  );
}
