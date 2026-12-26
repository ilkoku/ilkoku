import { adminArea, type WorkGroup } from "@/content/admin/navigation";

export const contentHome = "/icerik";

export const contentPaths = {
  texts: `${contentHome}/metinler`,
  pages: `${contentHome}/sayfalar`,
  media: `${contentHome}/medya`,
  notices: `${contentHome}/duyurular`,
  messages: `${contentHome}/mesajlar`,
  history: `${contentHome}/gecmis`,
  redirects: `${contentHome}/yonlendirmeler`,
  access: `${contentHome}/yetkiler`,
  settings: `${contentHome}/ayarlar`,
};

export const textPath = (textId: string) => `${contentPaths.texts}/${encodeURIComponent(textId)}`;

const editorGroups: WorkGroup[] = [
  { label: "Bugün", links: [{ label: "Genel bakış", href: contentHome, icon: "dashboard" }] },
  {
    label: "Site",
    links: [
      { label: "Metinler", href: contentPaths.texts, icon: "editors" },
      { label: "Ek sayfalar", href: contentPaths.pages, icon: "page" },
      { label: "Görseller", href: contentPaths.media, icon: "image" },
      { label: "Duyurular", href: contentPaths.notices, icon: "megaphone" },
    ],
  },
  {
    label: "Takip",
    links: [
      { label: "Gelen mesajlar", href: contentPaths.messages, icon: "email" },
      { label: "Geçmiş", href: contentPaths.history, icon: "log" },
    ],
  },
];

const adminGroup: WorkGroup = {
  label: "Yalnız yönetici",
  links: [
    { label: "Yönlendirmeler", href: contentPaths.redirects, icon: "arrow" },
    { label: "İçerik ekibi", href: contentPaths.access, icon: "users" },
    { label: "Çerez ve ölçüm", href: contentPaths.settings, icon: "settings" },
  ],
};

/** İletişim mesajlarında kişisel bilgi vardır; yalnız yayın yetkisi olan görür. */
const draftGroups = editorGroups.map(({ links, ...group }) => ({
  ...group,
  links: links.filter(({ href }) => href !== contentPaths.messages),
}));

export const contentArea = ({ isAdmin, canPublish }: { isAdmin: boolean; canPublish: boolean }) => ({
  name: "İçerik",
  home: contentHome,
  groups: isAdmin ? [...editorGroups, adminGroup] : canPublish ? editorGroups : draftGroups,
  search: { path: contentPaths.texts, label: "Sitedeki metinlerde ara", placeholder: "Sitedeki bir cümleyi ara…" },
});

export const previewPath = (textId: string) => `${contentHome}/onizleme?metin=${encodeURIComponent(textId)}`;
export const previewExit = `${contentHome}/onizleme?kapat=1`;

/** Yöneticinin aralarında geçtiği iki alan. */
export const workAreas = [
  { label: adminArea.name, href: adminArea.home },
  { label: "İçerik", href: contentHome },
];
