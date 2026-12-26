import { amazon } from "./amazon";
import { globeAndMailCanada, kyoboKorea, rakutenJapan, readingsAustralia } from "./beyond-europe";
import { bkmBestsellers, bkmNewReleases } from "./bkm";
import { dr } from "./dr";
import {
  abcSpain,
  bestseller60Netherlands,
  boklistaNorway,
  forlaggareSweden,
  ibsItaly,
  kirjakauppaliittoFinland,
  pubhubDenmark,
  spiegelGermany,
} from "./europe";
import { idefixBestsellers } from "./idefix";
import { illaKitap } from "./illakitap";
import { imgeBestsellers } from "./imge";
import { inkilapBestsellers, inkilapNewReleases } from "./inkilap";
import { kitapSecCategory, kitapSecGeneral } from "./kitapsec";
import { kitaplarSepetteBestsellers, kitaplarSepetteNewReleases } from "./kitaplarsepette";
import { kitapsepeti } from "./kitapsepeti";
import { kitapStoreBestsellers, kitapStoreNewReleases } from "./kitapstore";
import { kitapAmbariBestsellers, kitapzenBestsellers, kitapzenNewReleases } from "./kitapzen";
import { nobelKitap } from "./nobelkitap";
import type { ListedBook } from "./page";
import { pandoraBestsellers, pandoraNewReleases } from "./pandora";
import { penguenBestsellers } from "./penguen";
import { remziBestsellers, remziNewReleases } from "./remzi";

type Reader = (url: string) => Promise<ListedBook[]>;

const amazonTurkey = amazon({
  origin: "https://www.amazon.com.tr",
  language: "tr-TR,tr;q=0.9,en;q=0.5",
  card: 'div[data-asin]:not([data-asin=""])',
});

/** Liste koduna göre okuyucular; `lib/book-index/lists.ts` içindeki her listenin burada karşılığı vardır. */
export const readers: Record<string, Reader> = {
  "bkm-tr-weekly": bkmBestsellers("week"),
  "bkm-tr-monthly": bkmBestsellers("month"),
  "bkm-tr-yearly": bkmBestsellers("year"),
  "bkm-tr-new-releases": bkmNewReleases,
  "dr-tr-bestsellers-native": dr({ heading: "Çok Satanlar", detailsRequired: false }),
  "dr-tr-new-releases": dr({ heading: "Yeni Çıkanlar", detailsRequired: true }),
  "idefix-tr-live": idefixBestsellers,
  "penguen-tr-bestsellers": penguenBestsellers,
  "remzi-tr-weekly": remziBestsellers,
  "remzi-tr-new-releases": remziNewReleases,
  "amazon-tr-live": amazonTurkey,
  "amazon-tr-new-releases-research": amazonTurkey,
  "kitapsepeti-tr-live": kitapsepeti({ pages: 4, books: 100, atLeast: 100 }),
  "kitapsepeti-tr-new-releases": kitapsepeti({ pages: 2, books: 40, atLeast: 20 }),
  "kitapsec-general-live": kitapSecGeneral,
  "kitapsec-edebiyat-live": kitapSecCategory,
  "kitapsec-cocuk-genclik-live": kitapSecCategory,
  "kitapzen-tr-weekly": kitapzenBestsellers,
  "kitapzen-tr-monthly": kitapzenBestsellers,
  "kitapzen-tr-yearly": kitapzenBestsellers,
  "kitapzen-tr-new-releases": kitapzenNewReleases,
  "kitapambari-tr-live": kitapAmbariBestsellers,
  "inkilap-tr-live": inkilapBestsellers,
  "inkilap-tr-new-releases": inkilapNewReleases,
  "illakitap-tr-weekly": illaKitap(40),
  "illakitap-tr-new-releases": illaKitap(8),
  "nobelkitap-tr-live": nobelKitap({ authorRequired: true }),
  "nobelkitap-tr-new-releases": nobelKitap({ authorRequired: false }),
  "kitaplarsepette-tr-live": kitaplarSepetteBestsellers,
  "kitaplarsepette-tr-new-releases": kitaplarSepetteNewReleases,
  "pandora-tr-live": pandoraBestsellers,
  "pandora-tr-new-releases": pandoraNewReleases,
  "imge-tr-live": imgeBestsellers,
  "kitapstore-tr-live": kitapStoreBestsellers,
  "kitapstore-tr-new-releases": kitapStoreNewReleases,
  "amazon-us-live": amazon({ origin: "https://www.amazon.com", language: "en-US,en;q=0.9" }),
  "amazon-uk-live": amazon({ origin: "https://www.amazon.co.uk", language: "en-GB,en;q=0.9" }),
  "amazon-fr-live": amazon({ origin: "https://www.amazon.fr", language: "fr-FR,fr;q=0.9,en;q=0.6" }),
  "amazon-es-live": amazon({ origin: "https://www.amazon.es", language: "es-ES,es;q=0.9,en;q=0.6" }),
  "amazon-br-live": amazon({ origin: "https://www.amazon.com.br", language: "pt-BR,pt;q=0.9,en;q=0.5" }),
  "amazon-ca-live": amazon({
    origin: "https://www.amazon.ca",
    language: "en-CA,en;q=0.9,fr-CA;q=0.7",
    authorsOnProductPage: true,
  }),
  "ibs-it-daily": ibsItaly,
  "spiegel-de-fiction-hardcover-weekly": spiegelGermany,
  "bestseller60-nl-weekly": bestseller60Netherlands,
  "kirjakauppaliitto-fi-monthly": kirjakauppaliittoFinland,
  "pubhub-dk-ebooks-weekly": pubhubDenmark,
  "forlaggare-se-fiction-weekly": forlaggareSweden,
  "boklista-no-monthly-top50": boklistaNorway,
  "abc-gfk-es-fiction-weekly": abcSpain,
  "rakuten-jp-weekly": rakutenJapan,
  "kyobo-kr-weekly": kyoboKorea,
  "readings-au-monthly": readingsAustralia,
  "globe-mail-ca-hardcover-fiction-weekly": globeAndMailCanada,
};
