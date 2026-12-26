import { brand } from "@/lib/brand";
import { footerColumns, legalLinks, mainMenus } from "@/lib/navigation";

/** Bütün açık sayfaların üst çubuğu ve alt bilgisi. */
export const frame = {
  header: { positioning: brand.positioning, menus: mainMenus },
  footer: {
    slogan: { text: "İlk cümle, ilk okurun,", strong: "ilk adımın." },
    columns: footerColumns,
    email: brand.supportEmail,
    socialLinks: brand.socialLinks,
    copyright: "Tüm hakları saklıdır.",
    legalLinks,
  },
};
