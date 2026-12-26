/** Editoryal Standartlar sayfasının bütün metinleri. */
import type { ActionPanel, AudiencePage, RoleName, Statement } from "@/lib/audience";

export const editorialStandards: AudiencePage = {
  path: "/editoryal-standartlar",
  title: "Editoryal Standartlar",
  seoTitle: "Editoryal Standartlar | İlkOku Editör İncelemesi",
  seoDescription: "İlkOku editör incelemelerindeki değerlendirme ölçütlerini, iki bağımsız görüşü, gerekçeli raporu, gizlilik ve yaratıcı karar ilkelerini inceleyin.",
  updatedAt: "2026-08-26",
  showUpdatedAt: true,
  eyebrow: "Eseri geliştiren profesyonel ikinci bakış",
  summary: "Bir eserin güçlü ve geliştirmeye açık yönlerini iki bağımsız profesyonel bakışla görünür kılan İlkOku editör modelini; ölçütleri, rapor standardını ve yazarın yaratıcı kararını nasıl koruduğunu keşfedin.",
  primary: { label: "Editör olarak katkı ver", href: "/editorler-icin" },
  secondary: { label: "Standartları incele", href: "#olcutler" },
  proof: [
    { strong: "8", text: "değerlendirme ölçütü" },
    { strong: "2", text: "bağımsız görüş" },
    { strong: "1", text: "yaratıcı karar sahibi" },
  ],
  image: {
    src: "/trust-pages/editorial-standards.webp",
    alt: "Gözlüklü bir editör iki metni yan yana koyup kurşun kalemle not alıyor; arkadaki masada ikinci bir editör kendi başına çalışıyor",
    focalPoint: "50% 50%",
    captions: [
      { role: "reader", label: "Metni keşfet" },
      { role: "editor", label: "Gerekçelendir" },
      { role: "editor", label: "Yeni bakış ekle" },
    ],
  },
  sections: [
    { id: "olcutler", label: "Ölçütler" },
    { id: "rapor", label: "Rapor" },
    { id: "bagimsizlik", label: "Bağımsızlık" },
    { id: "guven", label: "Güven" },
  ],
  promise: {
    role: "editor",
    title: "İyi editörlük, eserin güçlü ve gelişmeye açık yönlerini yazara görünür kılar.",
    body: [
      "İyi bir editör raporu, yazara yalnızca \"iyi\" ya da \"zayıf\" demek yerine metnini başka bir gözle yeniden görme imkânı verir. İlkOku'da editoryal değerlendirme; eserin güçlü yönlerini, geliştirmeye açık noktalarını ve okur deneyimine etkilerini metinden izlenebilen örneklerle görünür kılmayı amaçlar.",
      "Yazarın özgün sesi korunur. Editör çözüm seçenekleri sunar, gerekçesini açıklar ve profesyonel bir ikinci bakış üretir; yaratıcı yön hakkındaki son karar yazarda kalır.",
    ],
  },
};

export const purpose = {
  eyebrow: "Değerlendirmenin amacı",
  title: "Bir eserin güçlü ve gelişmeye açık yönlerini görünür kılmak.",
  body: [
    "Editör, kendisine yetkili süreç üzerinden açılan belirli eser ve sürümü inceler. Yapı, anlatım, tutarlılık, dil ve üslup, karakter, tempo, tür beklentisi ve hedef okur deneyimi birlikte değerlendirilir.",
    "Her eser kendi amacı içinde okunur. Polisiye ile şiir, çocuk kitabı ile deneysel anlatı aynı kalıba sokulmaz. Editör önce metnin ne yapmaya çalıştığını anlar; sonra bu hedefin okurda nasıl karşılık bulduğunu gerekçelendirir.",
  ],
  aside: {
    role: "writer",
    title: "Görüş editörden, yaratıcı karar yazardan.",
    text: "Editör gözlem ve seçenek üretir; yazar kendi sesini koruyarak karar verir.",
  },
} as const;

export const criteria: { id: string; eyebrow: string; title: string; text: string; items: readonly { role: RoleName; title: string; text: string }[] } = {
  id: "olcutler",
  eyebrow: "Sekiz profesyonel bakış alanı",
  title: "Değerlendirme ölçütleri",
  text: "Kurgu, anlatım, karakter, dil, tempo ve hedef okur gibi temel alanlar eserin kendi amacı içinde ele alınır.",
  items: [
    {
      role: "editor",
      title: "Yapı ve kurgu bütünlüğü",
      text: "Başlangıç, gelişme, sonuç, çatışma, dönüm noktaları ve bölüm akışı birlikte incelenir. \"Kurgu zayıf\" gibi genel bir hüküm yerine sorunun nerede ortaya çıktığı ve okuma deneyimini nasıl etkilediği açıklanır.",
    },
    {
      role: "writer",
      title: "Anlatıcı ve bakış açısı",
      text: "Anlatıcının konumu, bilgi sınırları, zaman kullanımı ve bakış açısının sürekliliği değerlendirilir. Bilinçli tercihler korunur; istemsiz kopmalar somut örneklerle gösterilir.",
    },
    {
      role: "reader",
      title: "Karakter ve motivasyon",
      text: "Karakterlerin amaçları, kararları, dönüşümleri ve ilişkileri metindeki davranışları üzerinden ele alınır. Editör karakteri sevip sevmediğini değil, anlatı içinde inandırıcı ve tutarlı kurulup kurulmadığını değerlendirir.",
    },
    {
      role: "writer",
      title: "Dil, üslup ve anlatım açıklığı",
      text: "Cümle yapısı, sözcük seçimi, tekrarlar, ton, ritim ve okunabilirlik incelenir. Yazarın özgün sesi korunur; öneriler metnin anlamını ve okurla kurduğu ilişkiyi güçlendirecek gerekçeye dayanır.",
    },
    {
      role: "reader",
      title: "Tempo ve sahne dengesi",
      text: "Olay, betimleme, diyalog ve iç anlatım arasındaki denge değerlendirilir. Hızlı veya yavaş anlatım tek başına kusur sayılmaz; temponun sahnenin amacıyla uyumu incelenir.",
    },
    {
      role: "editor",
      title: "Tutarlılık ve metin içi doğruluk",
      text: "Zaman çizgisi, mekân, karakter özellikleri ve olay nedenleri arasındaki olası çelişkiler işaretlenir. Doğrulanması gereken iddialar kesin hüküm yerine kontrol önerisiyle belirtilir.",
    },
    {
      role: "reader",
      title: "Tür, yaş grubu ve hedef okur",
      text: "Eserin beyan ettiği tür ve hedef okurla kurduğu ilişki değerlendirilir. Tür beklentileri yaratıcı özgürlüğü sınırlayan değişmez kurallar olarak değil, okur deneyimini anlamaya yarayan bağlam olarak kullanılır.",
    },
    {
      role: "editor",
      title: "Örnek, gerekçe ve uygulanabilirlik",
      text: "Önemli değerlendirmeler mümkün olduğunda bölüm, sahne, paragraf veya kısa metin örneğine bağlanır. Editör gözlemi, etkisini ve yazarın değerlendirebileceği seçenekleri birlikte açıklar.",
    },
  ],
};

export const report = {
  id: "rapor",
  eyebrow: "Geri bildirimi gelişim aracına dönüştür",
  title: "İyi bir editör raporu yazara ne kazandırır?",
  text: "Gözlem, metin örneği, okur üzerindeki etki ve uygulanabilir seçenek aynı raporda buluştuğunda yazarın önünde gerçek bir geliştirme haritası oluşur.",
  intro: "Güçlü bir rapor dört soruya yanıt verir: Ne gözlemlendi, metnin neresinde görüldü, okur veya eser bütünü üzerindeki etkisi ne ve yazar hangi seçenekleri değerlendirebilir?",
  table: {
    columns: [
      "Yeterli yaklaşım",
      "Yetersiz yaklaşım",
      "Neden",
    ],
    rows: [
      [
        "“Üçüncü bölümde hedef değişiyor fakat karakterin kararını hazırlayan bir sahne bulunmuyor.”",
        "“Karakter inandırıcı değil.”",
        "Sorunun yeri ve etkisi görünür olur.",
      ],
      [
        "“Açılıştaki iki bilgi paragrafı çatışmayı geciktiriyor; bir kısmı sahne içine dağıtılabilir.”",
        "“Başlangıcı tamamen değiştir.”",
        "Öneri gerekçeli ve uygulanabilirdir.",
      ],
      [
        "“Bu bilinçli bir üslup tercihi olabilir; ancak aynı bölümde üç kez bakış açısı değişmesi takip güçlüğü yaratıyor.”",
        "“Böyle yazılmaz.”",
        "Yazarın tercihi ile teknik etki ayrılır.",
      ],
      [
        "“Bu ayrıntıyı doğrulayamadım; yayımdan önce güvenilir bir kaynaktan kontrol edilmeli.”",
        "“Bu bilgi kesinlikle yanlış.”",
        "Editör kendi bilgi sınırını açıklar.",
      ],
    ],
  },
  note: "Raporun değeri otoriter bir tondan değil, izlenebilir gerekçeden gelir. Kişisel saldırı, küçümseme veya belirsiz övgü profesyonel değerlendirme yerine geçmez.",
} as const;

export const independence: { id: string; eyebrow: string; title: string; text: string; cards: readonly Statement[] } = {
  id: "bagimsizlik",
  eyebrow: "İki ayrı profesyonel pencere",
  title: "Bağımsızlık ikinci görüşün değerini büyütür.",
  text: "İki editör aynı metne farklı açılardan baktığında yazar tek bir görüşe bağlı kalmadan daha zengin bir değerlendirme zemini kazanır.",
  cards: [
    {
      title: "Bağımsızlık ve çıkar çatışması",
      body: [
        "Editör, tarafsız değerlendirmeyi etkileyebilecek kişisel, mesleki veya mali ilişkiyi görevden önce ya da öğrendiği anda bildirir. Bu, editör hakkında olumsuz hüküm değil; raporun güvenilirliğini koruyan mesleki bir ilkedir.",
        "Uygun durumda görev başka bir editöre bırakılabilir. Böylece yazar, değerlendirme sonucunun görünmeyen bir ilişki tarafından şekillendirilmediğini bilir.",
      ],
    },
    {
      title: "İki editörlü inceleme nasıl korunur?",
      body: [
        "Birinci editör raporunu tamamladıktan sonra eser bağımsız ikinci değerlendirmeye geçebilir. İkinci editör aynı kişi olamaz ve kendi raporunu hazırlarken birinci raporu görmez.",
        "Bu yapı, ikinci görüşün ilk raporu tekrar etmesi yerine esere gerçekten yeni bir bakış eklemesini amaçlar. İki rapor aynı sonuca ulaşmak zorunda değildir; farklı ama gerekçeli görüşler yazar için ayrı değer üretir.",
      ],
      night: true,
    },
  ],
};

export const guardrails: readonly Statement[] = [
  {
    role: "publisher",
    title: "Profesyonel güven ve eser gizliliği",
    body: [
      "Yayımlanmamış eser metni, özel sürümler, yazarın kamuya açık olmayan bilgileri, editör notları ve süreç kayıtları yalnız görev amacıyla kullanılır. İnceleme erişimi editöre eser üzerinde yayınlama, çoğaltma veya başka bir kullanım hakkı vermez.",
      "Yayımlanmamış eser veya kullanıcı verisi, İlkOku tarafından açıkça yetkilendirilmemiş üçüncü taraf servislerine taşınmamalıdır. Bu sınır, yazarın profesyonel değerlendirme isterken çalışma alanını güvenle kullanabilmesi için korunur.",
    ],
    night: true,
  },
  {
    role: "writer",
    title: "Yazarın özgün sesi merkezde kalır",
    body: [
      "Editör raporu yazara seçenek ve profesyonel bakış sunar. Yazar öneriyi uygulayabilir, başka çözüm geliştirebilir veya bilinçli yaratıcı tercihini koruyabilir.",
      "İyi editörlük, yazarın sesini editörün sesiyle değiştirmek değil; yazarın kendi eserini daha net görmesine yardımcı olmaktır.",
    ],
  },
];

export const boundary: Statement = {
  title: "Editoryal görüşün sınırı",
  body: [
    "Editör raporu belirli bir metin sürümüne dayanan profesyonel görüştür. Yayın, basım, satış, hukuki uygunluk veya yayınevi kabulü gibi bağımsız kararların yerine geçmez.",
    "Bu sınır değerlendirmeyi değersizleştirmez; tersine raporun ne için kullanılacağını netleştirir: metni geliştirmek ve yazarın daha bilinçli yaratıcı karar vermesine yardımcı olmak.",
  ],
};

export const feedback: ActionPanel = {
  role: "editor",
  label: "Kaliteyi birlikte koru",
  title: "Editoryal kaliteyle ilgili somut geri bildirim yolu açık.",
  body: [
    "Yazar veya süreçte yetkili bir katılımcı; kişisel saldırı, çıkar çatışmasının gizlenmesi, eser içeriğinin yetkisiz paylaşılması veya rapor kalitesiyle ilgili somut bir sorun görürse İlkOku İletişim kanalı üzerinden bildirim yapabilir.",
    "Eser adı, inceleme aşaması, yaklaşık tarih ve sorunu anlamaya yetecek bilgi yeterlidir. Amaç editoryal süreci cezalandırıcı hâle getirmek değil, profesyonel standardı ve güveni kayıt üzerinden korumaktır.",
  ],
  primary: { label: "Geri bildirim gönder", href: "/iletisim" },
};

export const related = {
  eyebrow: "İlkOku içinde devam et",
  title: "Profesyonel değerlendirmeyi gerçek eser yolculuğunda keşfet.",
  items: [
    {
      href: "/editorler-icin",
      title: "Editörler İçin",
      text: "Yeni eserlerde profesyonel iz bırakma akışını incele.",
    },
    {
      href: "/yazarlar-icin",
      title: "Yazarlar İçin",
      text: "İki editör görüşünün yazarın gelişim yolculuğuna nasıl katıldığını gör.",
    },
    {
      href: "/nasil-calisir",
      title: "Nasıl Çalışır?",
      text: "Eserin okur, editör ve yayınevi keşfine uzanan yolculuğunu incele.",
    },
    {
      href: "/editorler",
      title: "Editörleri keşfet",
      text: "Editör profillerini ve uzmanlık alanlarını gör.",
    },
  ],
} as const;
