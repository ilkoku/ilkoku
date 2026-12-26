import { TextField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { contentPaths } from "@/content/cms/navigation";
import { settingsPage as page } from "@/content/cms/pages";
import { requireContentAdmin } from "@/server/content/access";
import { saveSettingsAction } from "@/server/content/actions";
import { getPrivacySettings } from "@/server/site/privacy";

export const metadata = { title: page.seoTitle };

type FieldsProps = { labels: Record<string, string>; values: Record<string, boolean | number | string> };

/** Açık-kapalı ayarlar kutu, diğerleri yazı alanı olur. */
const SettingFields = ({ labels, values }: FieldsProps) => (
  <>
    <h3 className={request.wide}>{labels.title}</h3>
    {Object.entries(values).map(([name, value]) =>
      typeof value === "boolean" ? (
        <label key={name} className={request.confirm}>
          <input type="checkbox" name={name} defaultChecked={value} />
          {labels[name]}
        </label>
      ) : (
        <TextField
          key={name}
          label={labels[name]}
          name={name}
          defaultValue={value}
          {...(typeof value === "number" ? { type: "number", min: 1, max: 365 } : { maxLength: 240 })}
        />
      ),
    )}
  </>
);

export default async function SettingsPage() {
  await requireContentAdmin(contentPaths.settings);
  const { consent, measurement } = await getPrivacySettings();

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.title}>
        <div className={request.fields}>
          <InlineForm action={saveSettingsAction} submit={page.submit} tone="primary">
            <SettingFields labels={page.consent} values={consent} />
            <SettingFields labels={page.measurement} values={measurement} />
          </InlineForm>
        </div>
      </Panel>
    </>
  );
}
