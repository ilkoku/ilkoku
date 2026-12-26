import "server-only";

import { insightPages, insightPath } from "@/content/book-index";
import { editingSchool, readingSchool, type School } from "@/lib/lessons";
import { legalLinks, type NavGroup, type NavLink } from "@/lib/navigation";
import { getGuidesByHub, hubs } from "@/lib/writing-school";
import { getAllWorks, getAuthors, getGenres } from "@/server/catalog/listing";

import { getIndexedCustomPages } from "./public-pages";

const lessonLinks = (school: School): NavLink[] => school.lessons.map(({ title, href }) => ({ label: title, href }));

const fixedGroups: NavGroup[] = [
  {
    title: "İlkOku · Platform",
    links: [
      { label: "Ana Sayfa", href: "/" },
      { label: "Hakkımızda", href: "/hakkimizda" },
      { label: "Nasıl Çalışır?", href: "/nasil-calisir" },
    ],
  },
  { title: "Yazar · Başlangıç", links: [{ label: "Yazarlar İçin", href: "/yazarlar-icin" }] },
  { title: "Okur · Başlangıç", links: [{ label: "Okurlar İçin", href: "/okurlar-icin" }] },
  { title: "Editör · Başlangıç", links: [{ label: "Editörler İçin", href: "/editorler-icin" }] },
  { title: "Yayınevi · Başlangıç", links: [{ label: "Yayınevleri İçin", href: "/yayinevleri-icin" }] },
  {
    title: "İlkOku · Kitap Endeksi",
    links: [
      { label: "En Çok Satanlar", href: "/en-cok-satanlar" },
      { label: "Yeni Çıkanlar", href: "/yeni-cikanlar" },
      { label: "Türkiye", href: "/en-cok-satanlar/turkiye" },
      { label: "Dünya", href: "/en-cok-satanlar/dunya" },
      ...insightPages.map((page) => ({ label: page.name, href: insightPath(page) })),
    ],
  },
  {
    title: "İlkOku · Güven",
    links: [
      { label: "Editoryal Standartlar", href: "/editoryal-standartlar" },
      { label: "İçerik ve Yaş Politikası", href: "/icerik-ve-yas-politikasi" },
      { label: "Topluluk Kuralları", href: "/topluluk-kurallari" },
      { label: "Telif Bildirimi", href: "/telif-bildirimi" },
    ],
  },
  {
    title: "Destek",
    links: [
      { label: "Yardım Merkezi", href: "/yardim" },
      { label: "İletişim", href: "/iletisim" },
      { label: "Site Haritası", href: "/site-haritasi" },
    ],
  },
  { title: "Yazar · Yazarlık Okulu", links: hubs.map(({ title, href }) => ({ label: title, href })) },
  ...hubs.map((hub) => ({ title: `Yazar · ${hub.title}`, links: getGuidesByHub(hub.slug) })),
  { title: "Okur · Okurluk Okulu", links: lessonLinks(readingSchool) },
  { title: "Editör · Editörlük Okulu", links: lessonLinks(editingSchool) },
  {
    title: "Eserleri Keşfet",
    links: [
      { label: "Keşfe açık eserler", href: "/eserler" },
      { label: "Yeni yayımlananlar", href: "/eserler/yeni" },
      { label: "Son güncellenenler", href: "/eserler/guncellenen" },
      { label: "Yazarlar", href: "/yazarlar" },
      { label: "Türler", href: "/turler" },
    ],
  },
  { title: "Yasal", links: [...legalLinks, { label: "Üyelik Sözleşmesi", href: "/uyelik-sozlesmesi" }] },
];

/** Site Haritası'ndaki bağlantı grupları; eser, yazar ve türler yayındaki kayıtlardan gelir. */
export async function getSiteMap(): Promise<{ groups: NavGroup[]; works: NavLink[] }> {
  const [works, authors, genres, customPages] = await Promise.all([
    getAllWorks(),
    getAuthors(),
    getGenres(),
    getIndexedCustomPages(),
  ]);

  const catalogGroups: NavGroup[] = [
    { title: "Öteki sayfalar", links: customPages.map(({ path, title }) => ({ label: title, href: path })) },
    { title: "Yazarlar", links: authors.map(({ id, name }) => ({ label: name, href: `/yazarlar/${id}` })) },
    { title: "Türler", links: genres.map(({ slug, label }) => ({ label, href: `/turler/${slug}` })) },
  ];

  return {
    groups: [...fixedGroups, ...catalogGroups.filter(({ links }) => links.length > 0)],
    works: works.map(({ slug, title }) => ({ label: title, href: `/kitap/${slug}` })),
  };
}
