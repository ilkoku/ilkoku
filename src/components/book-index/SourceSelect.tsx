import form from "@/components/ui/form.module.css";

type SourceSelectProps = {
  sources: readonly string[];
  /** Tarayıcıda süzülen tablolar değeri kendisi tutar; form ile süzülenler yalnız başlangıç değeri verir. */
  value?: string;
  onChange?: (source: string) => void;
  name?: string;
  defaultValue?: string;
};

export function SourceSelect({ sources, onChange, ...select }: SourceSelectProps) {
  return (
    <label className={form.field}>
      <span>Kitap satış kanalı</span>
      <select {...select} onChange={onChange && ((event) => onChange(event.target.value))}>
        <option value="">Tüm kitap satış kanalları</option>
        {sources.map((source) => (
          <option key={source} value={source}>
            {source}
          </option>
        ))}
      </select>
    </label>
  );
}
