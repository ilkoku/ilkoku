import { editorWorksPage } from "@/content/editor";
import { publisherPaths } from "@/content/publisher";

/** Yöneticinin rol olarak görebildiği alanların ilk sayfası. Okur alanı yöneticiye zaten açıktır. */
export const viewHomes = { writer: "/yazar", editor: editorWorksPage.path, publisher: publisherPaths.desk };

export const roleView = {
  id: "rol-gorunumu",
  eyebrow: "Rol görünümü",
  hint: "Alanları başka rolle gez",
  title: "Siteyi başka bir rolle gör",
  text: "Rolün değişmez. Alanın sayfalarını gezersin, kayıt oluşturan ya da değiştiren işlemler kapalı kalır. Görünüm en çok 4 saat sürer.",
  open: { reader: "Okur alanı", writer: "Yazar olarak gör", editor: "Editör olarak gör", publisher: "Yayınevi seç" },
  banner: {
    title: (role: string) => `${role} görünümü`,
    text: "Yalnız geziyorsun; işlemler kapalı.",
    end: "Yönetime dön",
  },
  refused: {
    title: "Rol görünümünde işlem yapılmaz.",
    text: "Bu alanı yalnız geziyorsun. İşlem yapmak için önce yönetime dön.",
  },
  publisher: {
    title: "Yayınevi görünümü",
    text: "Yayınevinin çalışma alanını, seçtiğin ekip rolünün yetkileriyle ve işlem yapmadan gez.",
    role: "Ekip rolü",
    submit: "Çalışma alanını gör",
    closed: "Yalnız etkin, doğrulanmış ve arşivlenmemiş yayınevinin alanı görülebilir.",
  },
};
