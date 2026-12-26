/** Okurlar İçin sayfasının bütün metinleri. */
import type { LessonSection } from "@/lib/lessons";

export const forReaders = {
  path: "/okurlar-icin",
  seoTitle: "Okurlar İçin | Okurluk Okulu | İlkOku",
  seoDescription:
    "Okuma alışkanlığından aktif ve eleştirel okumaya, edebi çözümlemeden yorum yazmaya uzanan İlkOku Okurluk Okulu eğitimlerini keşfet.",
  hero: {
    eyebrow: "İlkOku · Okurluk Okulu",
    title: "Okumayı alışkanlıktan bilinçli bir pratiğe taşı.",
    lead: "Eser seçmeyi, metinle çalışmayı, anlatıyı çözümlemeyi ve okur görüşünü gerekçeli biçimde ifade etmeyi adım adım öğren.",
    summary:
      "Okurluk Okulu; okumaya başlamaktan eleştirel okumaya, türleri anlamaktan yorum ve eleştiri yazmaya uzanan birbirini tamamlayan eğitimlerden oluşur.",
  },
  directory: {
    eyebrow: "Eğitim yolu",
    title: "Okurluk Okulu eğitimleri",
    text: "İlk eğitimden başlayabilir veya geliştirmek istediğin okuma becerisine doğrudan geçebilirsin.",
  },
} as const;

export const readerSections: readonly LessonSection[] = [
  {
    tone: "white",
    eyebrow: "Hangi eğitimden başlamalı?",
    title: "Okuma ihtiyacını belirle, sonra doğru çalışmayı seç.",
    text: [
      "Okurluk Okulu’nda tek bir doğru başlangıç yok. Yeni bir okuma düzeni kurmak, okuduğunu daha iyi hatırlamak ve metin üzerine gerekçeli yorum yazmak farklı becerilerdir. Önce en çok zorlandığın anı seç; bir eğitimin çıktısını denedikten sonra diğerine geç.",
    ],
    blocks: [
      {
        type: "cards",
        columns: 3,
        surface: "sand",
        items: [
          {
            title: "Kitaplara başlayıp yarım bırakıyorum.",
            text: "Okumaya Başlama ile hedefini, zamanını ve eser seçme ölçütünü belirle. İlk haftanın sonunda kaç sayfa bitirdiğini değil, hangi koşulda okumaya devam edebildiğini not et.",
          },
          {
            title: "Okuyorum ama ayrıntıları unutuyorum.",
            text: "Aktif Okuma eğitiminde her bölümden sonra bir olay, bir soru ve bir dikkat çekici ayrıntı yaz. Notlarını metnin yerine geçecek uzun özetler hâline getirme.",
          },
          {
            title: "Beğendim diyorum, nedenini açıklayamıyorum.",
            text: "Edebi Okuma ile anlatıcıyı, temayı ve tekrarları araştır. Bir yorumunu destekleyen iki somut metin ayrıntısı bul; görüşünle metnin söylediğini birbirinden ayır.",
          },
        ],
      },
      {
        type: "note",
        title: "Örnek: On beş dakikalık okuma kararı",
        text: "Yalnızca akşamları on beş dakikan olduğunu düşün. Uzun bir kitaba hemen söz vermek yerine iki eserin ilk sayfalarına bak; hangisinin dili şu anki dikkatine uyuyor, hangisi merakını canlı tutuyor? Birini seç, üç akşam dene ve her okuma sonunda tek cümle yaz: Bugün hangi soru aklımda kaldı? Sonunda bu eseri okumaya devam edip etmeyeceğine ve okuma zamanını sürdürüp sürdürmeyeceğine bu küçük kayıtlara bakarak karar ver.",
      },
    ],
  },
  {
    tone: "violet",
    eyebrow: "İlk adım",
    title: "Nereden başlayacağını bilmiyorsan Okumaya Başlama eğitiminden başla.",
    text: [
      "Okuma amacını, eser seçimini ve sürdürülebilir okuma düzenini kurduktan sonra diğer eğitimlere geçmek daha kolaydır.",
    ],
    blocks: [
      {
        type: "actions",
        items: [
          { label: "Okumaya Başlama", href: "/okurlar-icin/okumaya-baslama" },
          { label: "Okuyucu Ol", href: "/kayit?rol=reader" },
        ],
      },
    ],
  },
];
