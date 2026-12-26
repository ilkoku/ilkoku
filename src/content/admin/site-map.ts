import { roleNames } from "@/content/account";

import { salesPaths } from "./commerce";
import { adminPaths } from "./navigation";

export const siteMapPage = {
  seoTitle: "Sistem haritası | Yönetim",
  eyebrow: "Bugün",
  title: "Sistem haritası",
  text: "Bir eser İlkOku'da hangi yoldan geçer, şu an nerede kaç kayıt var ve sitenin hangi sayfasını kim görür.",
  journey: "Eserin yolu",
  areas: "Sitenin bölümleri",
  roleNote: "Okur, yazar, editör ve yayınevi sayfaları yönetici hesabıyla açılmaz; önce o rolün görünümüne geç.",
  openRole: "Rol görünümünü aç",
  pageCount: (count: number) => `${count} sayfa`,
  missing: "Sayfa listesi, sitenin kaynak dosyalarından okunur; bu sunucuda dosyalar bulunamadı.",
};

/** Eserin yolundaki duraklar, sırasıyla. */
export const journeySteps = {
  members: { title: "Üye olunur", unit: "etkin üye", href: adminPaths.users },
  drafts: { title: "Eser yazılır", unit: "taslak eser", href: `${adminPaths.works}?durum=draft` },
  published: { title: "Yayımlanır", unit: "yayında eser", href: `${adminPaths.works}?durum=published` },
  read: { title: "Okunur", unit: "okunan eser", href: adminPaths.readers },
  comments: { title: "Yorumlanır", unit: "yorum", href: adminPaths.comments },
  reviews: { title: "Editör inceler", unit: "süren inceleme", href: adminPaths.editors },
  submissions: { title: "Yayınevine gider", unit: "açık başvuru", href: adminPaths.publishers },
  sales: { title: "Satışa çıkar", unit: "satıştaki eser", href: `${adminPaths.works}?model=ucretli` },
  orders: { title: "Satılır", unit: "tamamlanan sipariş", href: `${salesPaths.orders}?durum=paid` },
} as const;

export type JourneyStep = keyof typeof journeySteps;

/** src/app altındaki bölüm klasörleri: adı ve kimin girebildiği. */
export const siteAreas: Record<string, { title: string; access: string }> = {
  site: { title: "Açık sayfalar", access: "Herkes" },
  book: { title: "Kitap ve Eser Pasaportu", access: "Herkes" },
  plain: { title: "Üyelik sözleşmesi", access: "Herkes" },
  account: { title: "Giriş, kayıt ve hesap", access: "Herkes; hesap sayfaları üyeler" },
  gate: { title: "Kapılar: davet, yaş, onay", access: "Giriş yapan" },
  member: { title: "Üyelerin sayfaları", access: "Rolüne göre üyeler" },
  reading: { title: "Okuma ekranı", access: "Üyeler" },
  writing: { title: "Yazma ekranı", access: roleNames.writer },
  publisher: { title: "Yayınevi", access: "Yayınevi ekibi" },
  content: { title: "İçerik", access: "Yönetici ve içerik ekibi" },
  admin: { title: "Yönetim", access: "Yönetici" },
};
