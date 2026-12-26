import Form from "next/form";
import Link from "next/link";

import { filterHref, type FilterField, type FilterFields, type FilterValues } from "@/lib/admin/filters";

import styles from "./admin.module.css";

type InputProps = { name: string; field: FilterField; value: string | undefined };

function Input({ name, field, value }: InputProps) {
  if (field.type === "choice") {
    return (
      <select name={name} defaultValue={value ?? ""}>
        <option value="">{field.all ?? "Tümü"}</option>
        {Object.entries(field.options).map(([option, label]) => (
          <option key={option} value={option}>
            {label}
          </option>
        ))}
      </select>
    );
  }
  return field.type === "date" ? (
    <input type="date" name={name} defaultValue={value} />
  ) : (
    <input type="search" name={name} maxLength={160} placeholder={field.placeholder} defaultValue={value} />
  );
}

type FilterFormProps<Fields extends FilterFields> = {
  action: string;
  fields: Fields;
  values: FilterValues<Fields>;
  /** Formda alanı olmayan ama süzünce korunması gereken adres değerleri. */
  hidden?: Record<string, string | undefined>;
};

export function FilterForm<Fields extends FilterFields>({ action, fields, values, hidden = {} }: FilterFormProps<Fields>) {
  const isFiltered = Object.keys(values).length > 0;
  return (
    // Süzgeç değişince alanlar adresteki değerlerle yeniden kurulur.
    <Form key={JSON.stringify(values)} action={action} scroll={false} className={styles.filters}>
      {Object.entries(fields).map(([name, field]) => (
        <label key={name} data-type={field.type}>
          {field.label}
          <Input name={name} field={field} value={values[name]} />
        </label>
      ))}
      {Object.entries(hidden).map(([name, value]) =>
        value ? <input key={name} type="hidden" name={name} value={value} /> : null,
      )}
      <button type="submit">Filtrele</button>
      {isFiltered ? (
        <Link href={filterHref(action, hidden)} scroll={false}>
          Temizle
        </Link>
      ) : null}
    </Form>
  );
}
