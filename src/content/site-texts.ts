import { frame } from "@/content/frame";
import * as about from "@/content/about";
import { insightMethod, insightPages, newReleases, overview, turkey, world } from "@/content/book-index";
import {
  authorsPage,
  editorsPage,
  exampleShowcase,
  genresPage,
  newWorksPage,
  updatedWorksPage,
  worksPage,
} from "@/content/catalog";
import * as communityRules from "@/content/community-rules";
import * as contact from "@/content/contact";
import * as contentAgePolicy from "@/content/content-age-policy";
import * as copyrightNotice from "@/content/copyright-notice";
import * as editorialStandards from "@/content/editorial-standards";
import * as forEditors from "@/content/for-editors";
import * as forPublishers from "@/content/for-publishers";
import * as forReaders from "@/content/for-readers";
import * as forWriters from "@/content/for-writers";
import * as help from "@/content/help";
import { benefits, hero, history, partner, passport, roles, writingSchool } from "@/content/home";
import * as howItWorks from "@/content/how-it-works";
import { consentBanner } from "@/content/privacy";
import { motivations } from "@/content/writer";

/** İçerik Yönetimi'ndeki bölümler. */
export const textGroups = {
  main: "Ana sayfa ve çerçeve",
  pages: "Tanıtım sayfaları",
  trust: "Güven sayfaları",
  legal: "Yasal metinler",
  catalog: "Eserler ve Kitap Endeksi",
  writing: "Yazarlık Okulu",
  reading: "Okurluk Okulu",
  editing: "Editörlük Okulu",
} as const;

export type TextGroup = keyof typeof textGroups;

type SiteText = { label: string; group: TextGroup; /** Metnin göründüğü sayfa. */ path: string; content: object };

/** Dosyadaki metinler, sayfadaki sıralarıyla; düzenleyici de aynı sırayı gösterir. */
const inOrder = <Texts extends object, Key extends keyof Texts>(texts: Texts, ...keys: Key[]) =>
  Object.fromEntries(keys.map((key) => [key, texts[key]])) as Pick<Texts, Key>;

/** İçerik Yönetimi'nden değiştirilebilen metinler. Özgün halleri src/content altındadır. */
export const siteTexts = {
  home: {
    label: "Ana sayfa",
    group: "main",
    path: "/",
    content: { hero, history, roles, writingSchool, passport, benefits },
  },
  frame: { label: "Menüler ve alt bilgi", group: "main", path: "/", content: frame },
  partner: { label: "Ana sayfadaki reklam", group: "main", path: "/", content: { partner } },
  consent: { label: "Çerez izni penceresi", group: "main", path: "/", content: consentBanner },
  motivations: { label: "Yazar motivasyonları", group: "main", path: "/yazar", content: { motivations } },
  about: {
    label: "Hakkımızda",
    group: "pages",
    path: "/hakkimizda",
    content: inOrder(about, "about", "roles", "passport", "trust", "future", "closing"),
  },
  howItWorks: {
    label: "Nasıl Çalışır?",
    group: "pages",
    path: "/nasil-calisir",
    content: inOrder(
      howItWorks,
      "howItWorks",
      "definition",
      "quickStart",
      "journey",
      "journeySteps",
      "roles",
      "visibility",
      "rights",
      "benefits",
      "status",
      "start",
      "readerSchool",
      "related",
    ),
  },
  forWriters: {
    label: "Yazarlar İçin",
    group: "pages",
    path: "/yazarlar-icin",
    content: inOrder(forWriters, "forWriters", "writerFirsts", "topicGroups", "start", "directory"),
  },
  forReaders: {
    label: "Okurlar İçin",
    group: "pages",
    path: "/okurlar-icin",
    content: inOrder(forReaders, "forReaders", "readerSections"),
  },
  forEditors: {
    label: "Editörler İçin",
    group: "pages",
    path: "/editorler-icin",
    content: inOrder(forEditors, "forEditors", "topicGroups", "records", "start", "training", "firstSteps"),
  },
  forPublishers: {
    label: "Yayınevleri İçin",
    group: "pages",
    path: "/yayinevleri-icin",
    content: inOrder(forPublishers, "forPublishers", "topicGroups", "start", "related"),
  },
  help: {
    label: "Yardım Merkezi",
    group: "pages",
    path: "/yardim",
    content: inOrder(help, "help", "rolePaths", "supportPaths", "faq", "support"),
  },
  contact: {
    label: "İletişim",
    group: "pages",
    path: "/iletisim",
    content: inOrder(contact, "contact", "shortcuts", "message", "contactForm", "formResults"),
  },
  editorialStandards: {
    label: "Editoryal Standartlar",
    group: "trust",
    path: "/editoryal-standartlar",
    content: inOrder(
      editorialStandards,
      "editorialStandards",
      "purpose",
      "criteria",
      "report",
      "independence",
      "guardrails",
      "boundary",
      "feedback",
      "related",
    ),
  },
  contentAgePolicy: {
    label: "İçerik ve Yaş Politikası",
    group: "trust",
    path: "/icerik-ve-yas-politikasi",
    content: inOrder(
      contentAgePolicy,
      "contentAgePolicy",
      "ratings",
      "warnings",
      "responsibility",
      "boundaries",
      "existingWorks",
      "report",
      "related",
    ),
  },
  communityRules: {
    label: "Topluluk Kuralları",
    group: "trust",
    path: "/topluluk-kurallari",
    content: inOrder(communityRules, "communityRules", "topicGroups", "report", "appeal", "related"),
  },
  copyrightNotice: {
    label: "Telif Bildirimi",
    group: "trust",
    path: "/telif-bildirimi",
    content: inOrder(copyrightNotice, "copyrightNotice", "topicGroups", "submit", "related"),
  },
  works: { label: "Eserler", group: "catalog", path: "/eserler", content: { worksPage, exampleShowcase } },
  newWorks: { label: "Yeni yayımlananlar", group: "catalog", path: "/eserler/yeni", content: { newWorksPage } },
  updatedWorks: {
    label: "Son güncellenenler",
    group: "catalog",
    path: "/eserler/guncellenen",
    content: { updatedWorksPage },
  },
  authors: { label: "Yazarlar", group: "catalog", path: "/yazarlar", content: { authorsPage } },
  genres: { label: "Türler", group: "catalog", path: "/turler", content: { genresPage } },
  editors: { label: "Editörler", group: "catalog", path: "/editorler", content: { editorsPage } },
  bookIndex: {
    label: "Kitap Endeksi",
    group: "catalog",
    path: "/en-cok-satanlar",
    content: { overview, turkey, world, newReleases, insightPages, insightMethod },
  },
} as const satisfies Record<string, SiteText>;

export type SiteTextId = keyof typeof siteTexts;
