import type { EditorReviewStatus, WorkContentRating } from "@/generated/prisma/client";

/** Demo kayıtlarının tamamı bu ekle ya da bu yayınevi adresiyle tanınır; başka hiçbir kayda dokunulmaz. */
const demoEmail = (name: string) => `demo-${name}@ilkoku.com`;
export const demoPublisherSlug = "ilkoku-demo-yayinevi";

type DemoAccount = {
  email: string;
  name: string;
  role: "writer" | "reader" | "editor" | "publisher";
  /** Hesabın göstermek için kurulduğu durum. */
  scene: string;
  birthYear: number;
  city: string;
  bio?: string;
  genre?: string;
};

const support = { birthYear: 1990, city: "İstanbul" };

export const demoAccounts = {
  defne: {
    email: demoEmail("defne-aras"),
    name: "Defne Aras — Demo Yazar",
    role: "writer",
    scene: "Editör incelemesi istemedi",
    birthYear: 2007,
    city: "İstanbul",
    genre: "Fantastik",
    bio: "İlk eserini okurla buluşturan genç bir fantastik kurgu yazarı.",
  },
  emir: {
    email: demoEmail("emir-sancak"),
    name: "Emir Sancak — Demo Yazar",
    role: "writer",
    scene: "Birinci editörü bekliyor",
    birthYear: 2003,
    city: "İzmir",
    genre: "Gençlik",
    bio: "İlk romanını tamamlayıp editör havuzuna gönderen bir yazar.",
  },
  selin: {
    email: demoEmail("selin-yalcin"),
    name: "Selin Yalçın — Demo Yazar",
    role: "writer",
    scene: "Birinci editör inceliyor",
    birthYear: 1999,
    city: "Ankara",
    genre: "Polisiye",
    bio: "Polisiye dosyası birinci editörün masasında olan yazar.",
  },
  kerem: {
    email: demoEmail("kerem-aydin"),
    name: "Kerem Aydın — Demo Yazar",
    role: "writer",
    scene: "İkinci editörü bekliyor",
    birthYear: 1995,
    city: "Bursa",
    genre: "Psikolojik Roman",
    bio: "Birinci raporunu almış, ikinci görüşü bekleyen roman yazarı.",
  },
  duru: {
    email: demoEmail("duru-erdem"),
    name: "Duru Erdem — Demo Yazar",
    role: "writer",
    scene: "İkinci editör inceliyor",
    birthYear: 1991,
    city: "Antalya",
    genre: "Bilim Kurgu",
    bio: "İkinci editör incelemesi süren bilim kurgu yazarı.",
  },
  baran: {
    email: demoEmail("baran-koc"),
    name: "Baran Koç — Demo Yazar",
    role: "writer",
    scene: "İki inceleme de tamamlandı",
    birthYear: 1987,
    city: "Eskişehir",
    genre: "Tarihî Kurgu",
    bio: "İki editör raporunu da almış tarihî kurgu yazarı.",
  },
  nehir: {
    email: demoEmail("nehir-demir"),
    name: "Nehir Demir — Demo Yazar",
    role: "writer",
    scene: "Okurlarla yazışıyor",
    birthYear: 1983,
    city: "İstanbul",
    genre: "Gerilim",
    bio: "İncelemeleri bitmiş, okur yorumlarını yanıtlayan gerilim yazarı.",
  },
  mert: {
    email: demoEmail("mert-ekinci"),
    name: "Mert Ekinci — Demo Yazar",
    role: "writer",
    scene: "Yayınevinin dikkatini çekti",
    birthYear: 1979,
    city: "Çanakkale",
    genre: "Edebî Roman",
    bio: "Yayınevi keşfinde ilgi görmeye başlayan edebî roman yazarı.",
  },
  ipek: {
    email: demoEmail("ipek-aksoy"),
    name: "İpek Aksoy — Demo Yazar",
    role: "writer",
    scene: "Yayınevi takip ediyor",
    birthYear: 1974,
    city: "Ankara",
    genre: "Macera",
    bio: "Yayınevinin beğendiği ve takip ettiği macera yazarı.",
  },
  arda: {
    email: demoEmail("yazar"),
    name: "Arda Koral — Demo Yazar",
    role: "writer",
    scene: "Her aşamadan eseri var",
    birthYear: 1969,
    city: "İzmir",
    genre: "Roman",
    bio: "Eserleri taslaktan yayın planına kadar her aşamada bulunan yazar.",
  },
  reader: {
    ...support,
    email: demoEmail("okuyucu"),
    name: "İlkOku Demo Okuyucu",
    role: "reader",
    scene: "Favori, okuma ilerlemesi, yorum",
  },
  editorA: {
    ...support,
    email: demoEmail("editor-a"),
    name: "İlkOku Demo Editör A",
    role: "editor",
    scene: "Birinci editör, yayınevi talebi",
  },
  editorB: {
    ...support,
    email: demoEmail("editor-b"),
    name: "İlkOku Demo Editör B",
    role: "editor",
    scene: "İkinci editör, editör önerisi",
  },
  outsideEditor: {
    ...support,
    email: demoEmail("dis-editor"),
    name: "İlkOku Demo Dış Editör",
    role: "editor",
    scene: "İkinci editör olarak davet edilebilir",
  },
  owner: {
    ...support,
    email: demoEmail("yayinevi"),
    name: "İlkOku Demo Yayınevi Sahibi",
    role: "publisher",
    scene: "Keşif, ekip, paylaşım, başvurular",
  },
  member: {
    ...support,
    email: demoEmail("yayinevi-ekip"),
    name: "İlkOku Demo Yayınevi Editoryal",
    role: "publisher",
    scene: "Kısıtlı yetki, paylaşım, yetki talebi",
  },
} satisfies Record<string, DemoAccount>;

export type DemoName = keyof typeof demoAccounts;
export const demoEmails = Object.values(demoAccounts).map(({ email }) => email);

export type DemoWork = {
  slug: string;
  title: string;
  author: DemoName;
  genre: string;
  rating: WorkContentRating;
  review: EditorReviewStatus;
  status: "published" | "draft" | "archived";
};

const work = (
  author: DemoName,
  slug: string,
  title: string,
  genre: string,
  review: EditorReviewStatus,
  rating: WorkContentRating = "teen_13",
  status: DemoWork["status"] = "published",
): DemoWork => ({ slug: `demo-${slug}`, title, author, genre, rating, review, status });

export const demoWorks: DemoWork[] = [
  work("defne", "ay-isigindaki-kapi", "Ay Işığındaki Kapı", "Fantastik", "not_requested"),
  work("emir", "kirik-pusula", "Kırık Pusula", "Gençlik", "requested"),
  work("selin", "son-peron", "Son Peron", "Polisiye", "in_progress", "young_adult_16"),
  work("kerem", "sessiz-oda", "Sessiz Oda", "Psikolojik Roman", "awaiting_second_editor"),
  work("duru", "yedinci-yorunge", "Yedinci Yörünge", "Bilim Kurgu", "second_in_progress"),
  work("baran", "kervan-yolu", "Kervan Yolu", "Tarihî Kurgu", "completed", "young_adult_16"),
  work("nehir", "karanlik-iskele", "Karanlık İskele", "Gerilim", "completed"),
  work("mert", "ruzgarin-defteri", "Rüzgârın Defteri", "Edebî Roman", "completed"),
  work("ipek", "haritadaki-bosluk", "Haritadaki Boşluk", "Macera", "completed", "young_adult_16"),
  work("arda", "kayip-harfler", "Kayıp Harfler", "Roman", "not_requested"),
  work("arda", "kiyi-kutuphanesi", "Kıyı Kütüphanesi", "Gençlik", "requested", "all_ages"),
  work("arda", "gece-treni", "Gece Treni", "Dram", "in_progress", "young_adult_16"),
  work("arda", "camdan-sehir", "Camdan Şehir", "Roman", "awaiting_second_editor"),
  work("arda", "iki-koridor", "İki Koridor", "Gizem", "second_in_progress"),
  work("arda", "mavi-defter", "Mavi Defter", "Öykü", "completed", "all_ages"),
  work("arda", "sessiz-yorunge", "Sessiz Yörünge", "Bilim Kurgu", "awaiting_second_editor", "young_adult_16"),
  work("arda", "tas-kapinin-ardinda", "Taş Kapının Ardında", "Fantastik", "not_requested", "teen_13", "draft"),
  work("arda", "eski-notlar", "Eski Notlar", "Deneme", "not_requested", "all_ages", "archived"),
];

export const chapterTitles = ["İlk İz", "Dönüm Noktası"];

/** Demo bölümünün metni; gerçek bir eserden alınmadı, demo olduğu metnin içinde yazar. */
export const chapterText = ({ title, genre }: DemoWork, chapter: string) =>
  [
    `Bu bölüm, “${title}” adlı demo eserin “${chapter}” bölümüdür. Okuma ekranını, yorumları ve editör araçlarını dolu veriyle göstermek için yazıldı.`,
    `Sabah, sokağın ucundaki pencere yine açıktı. Defterini masaya bıraktı, bir süre dışarıyı dinledi ve ilk cümleyi yüksek sesle okudu.`,
    `Yazdıkları ona yabancı gelmedi. Her satırda biraz daha yavaşladı; bir karar vermesi gerektiğini biliyordu ama acele etmek istemiyordu.`,
    `Akşam olduğunda aynı pencereden ışık sızıyordu. Defteri kapattı ve yarın kaldığı yerden devam etmek üzere bir işaret koydu.`,
    `Tür: ${genre}. Buradaki kişiler, yerler ve olaylar kurmacadır.`,
  ].join("\n\n");
