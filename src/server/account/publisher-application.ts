import { z } from "zod";

import { publisherApplication as form } from "@/content/account";

const phone = (message: string) => z.string().regex(/^[+0-9][0-9+\s().-]{8,23}$/, message);
const text = (min: number, max: number, message: string) => z.string().min(min, message).max(max, message);
const link = z
  .url({ protocol: /^https?$/, error: "Geçerli bir bağlantı girin; http veya https ile başlamalıdır." })
  .max(500);
const optionalLink = z.union([z.literal("").transform(() => null), link]);
const list = <Item extends z.ZodType>(items: z.ZodArray<Item>) => items.transform((value) => JSON.stringify(value));

const companyTypes = Object.keys(form.companyTypes) as [keyof typeof form.companyTypes];

/** Tanıtım ve iletişim: başvuruda da yayınevinin kendi sayfasında da aynı kurallarla yazılır. */
export const publisherContactFields = {
  corporateEmail: z.email("Kurumsal e-posta geçerli değil.").max(320).toLowerCase(),
  corporatePhone: phone("Kurumsal telefon geçerli değil."),
  websiteUrl: optionalLink,
  logoUrl: optionalLink,
  description: text(20, 5000, "Tanıtım yazısı 20 ile 5000 karakter arasında olmalıdır."),
  city: text(2, 120, "İl bilgisi zorunludur."),
  district: text(2, 120, "İlçe bilgisi zorunludur."),
  address: text(10, 1000, "Açık adres 10 ile 1000 karakter arasında olmalıdır."),
};

/** Kurumsal başvuru. Çıktısı doğrudan veritabanı satırıdır. */
const schema = z.object({
  authorizedPersonFirstName: text(2, 100, "Yetkili kişi adı zorunludur."),
  authorizedPersonLastName: text(2, 100, "Yetkili kişi soyadı zorunludur."),
  authorizedPersonTitle: text(2, 160, "Yetkili kişinin görevi zorunludur."),
  authorizedPersonPhone: phone("Yetkili kişi telefonu geçerli değil."),
  authorizedPersonEmail: z.email("Yetkili kişi e-postası geçerli değil.").max(320).toLowerCase(),
  publisherName: text(2, 220, "Yayınevi adı zorunludur."),
  legalCompanyName: text(2, 240, "Resmî şirket unvanı zorunludur."),
  companyType: z.enum(companyTypes, "Şirket türünü seçin."),
  establishmentYear: z.coerce
    .number("Kuruluş yılı geçerli değil.")
    .int("Kuruluş yılı tam sayı olmalıdır.")
    .min(1450, "Kuruluş yılı geçerli değil.")
    .refine((year) => year <= new Date().getFullYear(), "Kuruluş yılı gelecekte olamaz."),
  taxOffice: text(2, 160, "Vergi dairesinin adını tam yazın."),
  taxNumber: z.string().regex(/^\d{10,11}$/, "Vergi numarası 10 veya 11 rakam olmalıdır."),
  mersisOrRegistryNumber: z
    .string()
    .regex(/^[A-Za-zÇĞİÖŞÜçğıöşü0-9./\s-]{6,64}$/, "MERSİS veya ticaret sicil numarası geçerli değil."),
  ...publisherContactFields,
  publicationCategories: list(z.array(z.enum(form.categories)).min(1, "En az bir yayın kategorisi seçin.")),
  acceptsSubmissions: z.boolean(),
  verificationDocumentUrls: list(z.array(link).max(10, "En fazla 10 doğrulama belgesi ekleyebilirsiniz.")),
});

export type PublisherApplicationData = z.output<typeof schema>;

export function readPublisherApplication(data: FormData) {
  const values: Record<string, unknown> = Object.fromEntries(
    Object.keys(schema.shape).map((name) => [name, String(data.get(name) ?? "").trim()]),
  );

  return schema.safeParse({
    ...values,
    publicationCategories: data.getAll("publicationCategories"),
    acceptsSubmissions: data.get("acceptsSubmissions") === "accepted",
    verificationDocumentUrls: String(values.verificationDocumentUrls)
      .split(/[\s,]+/)
      .filter(Boolean),
  });
}
