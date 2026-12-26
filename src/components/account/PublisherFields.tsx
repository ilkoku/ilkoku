import type { ReactNode } from "react";

import { publisherApplication as application } from "@/content/account";
import { readJsonList } from "@/lib/json-list";
import type { PublisherApplicationData } from "@/server/account/publisher-application";

import { Field, TextArea } from "./Field";
import styles from "./form.module.css";
import publisher from "./publisher-fields.module.css";

type PartProps = { title: string; text: string; children: ReactNode };

function Part({ title, text, children }: PartProps) {
  return (
    <section className={publisher.part}>
      <header>
        <h3>{title}</h3>
        <p>{text}</p>
      </header>
      {children}
    </section>
  );
}

type TextName = Exclude<keyof PublisherApplicationData, "acceptsSubmissions">;
type PublisherFieldsProps = { defaults?: Omit<PublisherApplicationData, "companyType"> & { companyType: string } };

/** Kurumsal başvuru alanları: kayıtta ve rol seçiminde boş, düzeltmede önceki bilgilerle açılır. */
export function PublisherFields({ defaults }: PublisherFieldsProps) {
  const field = (name: TextName) => ({ name, defaultValue: defaults?.[name] ?? undefined });
  const categories = readJsonList(defaults?.publicationCategories);

  return (
    <fieldset className={publisher.application}>
      <legend>{application.title}</legend>
      <p className={publisher.intro}>{application.text}</p>

      <Part {...application.contact}>
        <div className={publisher.grid}>
          <Field
            label="Yetkili kişi adı"
            {...field("authorizedPersonFirstName")}
            maxLength={100}
            autoComplete="given-name"
            required
          />
          <Field
            label="Yetkili kişi soyadı"
            {...field("authorizedPersonLastName")}
            maxLength={100}
            autoComplete="family-name"
            required
          />
          <Field label="Görevi / unvanı" {...field("authorizedPersonTitle")} maxLength={160} required />
          <Field
            label="Yetkili kişi telefonu"
            {...field("authorizedPersonPhone")}
            type="tel"
            maxLength={24}
            autoComplete="tel"
            placeholder="+90 5xx xxx xx xx"
            required
          />
          <Field label="Yetkili kişi e-postası" {...field("authorizedPersonEmail")} type="email" maxLength={320} required />
        </div>
      </Part>

      <Part {...application.company}>
        <div className={publisher.grid}>
          <Field label="Yayınevi adı" {...field("publisherName")} maxLength={220} required />
          <Field label="Resmî şirket / ticaret unvanı" {...field("legalCompanyName")} maxLength={240} required />
          <label className={styles.field}>
            <span>Şirket türü</span>
            <select name="companyType" defaultValue={defaults?.companyType ?? ""} required>
              <option value="" disabled>
                Seçin
              </option>
              {Object.entries(application.companyTypes).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="Kuruluş yılı"
            {...field("establishmentYear")}
            type="number"
            min={1450}
            max={new Date().getFullYear()}
            required
          />
          <Field label="Vergi dairesi" {...field("taxOffice")} maxLength={160} required />
          <Field label="Vergi numarası" {...field("taxNumber")} inputMode="numeric" minLength={10} maxLength={11} required />
          <Field label="MERSİS / ticaret sicil numarası" {...field("mersisOrRegistryNumber")} maxLength={64} required />
          <Field label="Kurumsal e-posta" {...field("corporateEmail")} type="email" maxLength={320} required />
          <Field
            label="Kurumsal telefon"
            {...field("corporatePhone")}
            type="tel"
            maxLength={24}
            placeholder="+90 212 xxx xx xx"
            required
          />
          <Field label="Web sitesi" {...field("websiteUrl")} type="url" maxLength={500} placeholder="https://" />
          <Field label="Logo bağlantısı" {...field("logoUrl")} type="url" maxLength={500} placeholder="https://" />
        </div>
        <TextArea
          label="Yayınevi tanıtım yazısı"
          {...field("description")}
          rows={6}
          minLength={20}
          maxLength={5000}
          required
        />
      </Part>

      <Part {...application.address}>
        <div className={publisher.grid}>
          <Field label="İl" {...field("city")} maxLength={120} autoComplete="address-level1" required />
          <Field label="İlçe" {...field("district")} maxLength={120} autoComplete="address-level2" required />
        </div>
        <TextArea
          label="Açık adres"
          {...field("address")}
          rows={4}
          minLength={10}
          maxLength={1000}
          autoComplete="street-address"
          required
        />
        <fieldset className={publisher.categories}>
          <legend>Yayın türleri / kategorileri</legend>
          <div>
            {application.categories.map((category) => (
              <label key={category} className={publisher.option}>
                <input
                  type="checkbox"
                  name="publicationCategories"
                  value={category}
                  defaultChecked={categories.includes(category)}
                />
                <span>{category}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className={publisher.option}>
          <input
            type="checkbox"
            name="acceptsSubmissions"
            value="accepted"
            defaultChecked={defaults?.acceptsSubmissions ?? true}
          />
          <span>Eser başvurusu kabul ediyoruz.</span>
        </label>
      </Part>

      <Part {...application.documents}>
        <TextArea
          label="Doğrulama belgesi bağlantıları — İsteğe bağlı"
          name="verificationDocumentUrls"
          defaultValue={readJsonList(defaults?.verificationDocumentUrls).join("\n")}
          rows={5}
          placeholder={"https://…/vergi-levhasi.pdf\nhttps://…/ticaret-sicil.pdf"}
          hint="İsteğe bağlı. Bağlantı ekleyecekseniz her satıra bir tane yazın."
        />
      </Part>
    </fieldset>
  );
}
