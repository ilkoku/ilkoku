/** Kaynak taslakların kullanım yeri; anahtar, şablonun kodudur. */
export const sourceDraftUses: Record<string, { reason: string; trigger: string }> = {
  SOFT_GENERAL_NDA: {
    reason:
      "Eser, dosya, editoryal not veya yayın görüşmesi sırasında paylaşılan kamuya açık olmayan bilgileri korumak için.",
    trigger: "Özel dosya veya yayınlanmamış eser içeriği kullanıcıyla paylaşılmadan önce.",
  },
  SOFT_WRITER_PLATFORM_LICENSE: {
    reason:
      "Yazarın eserin hak sahibi olduğunu beyan etmesi ve İlkOku üzerinde gösterim için sınırlı platform izninin çerçevesini belirlemek için.",
    trigger: "Eserin platformda yayınlanması veya görünür hale getirilmesi öncesinde.",
  },
  SOFT_WRITER_EDITOR_REVIEW: {
    reason:
      "Eserin bağımsız editörlerce okunması, notlanması ve değerlendirme sonucunun yazara iletilmesi sürecini netleştirmek için.",
    trigger: "Yazar editör incelemesi talep ettiğinde.",
  },
  SOFT_EDITOR_REVIEW_ETHICS: {
    reason:
      "Editörün eriştiği yayınlanmamış eserleri koruması, çıkar çatışmasını bildirmesi ve bağımsız değerlendirme yapması için.",
    trigger: "Editör ilk kez inceleme havuzuna veya yayınevi editör talebine erişmeden önce.",
  },
  SOFT_EDITOR_CANDIDATE_NDA: {
    reason:
      "Henüz tam editör rolü verilmemiş aday veya davetli kişinin sınırlı erişim sırasında gördüğü eser ve kullanıcı bilgisini korumak için.",
    trigger: "Editör adayı veya dış editör daveti üzerinden içerik erişimi verilmeden önce.",
  },
  SOFT_PUBLISHER_DISCOVERY_NDA: {
    reason:
      "Yayınevinin keşif, paylaşım ve başvuru akışlarında gördüğü eser ve yazar bilgisini yalnız değerlendirme amacıyla kullanmasını çerçevelemek için.",
    trigger: "Yayınevine yayınlanmamış veya sınırlı erişimli eser/dosya gösterilmeden önce.",
  },
  SOFT_PUBLISHER_TEAM_CONFIDENTIALITY: {
    reason:
      "Yayınevi ekip üyelerinin kişi bazlı yetkileri, dosya erişimi ve kurum içi paylaşım sorumluluğunu görünür hale getirmek için.",
    trigger: "Yayınevi ekip üyesine eser, dosya, editör talebi veya sözleşme verisi erişimi verildiğinde.",
  },
  SOFT_PUBLICATION_INTENT_WRITER: {
    reason:
      "Bir yayınevi ile somut yayın sürecine geçmeden önce kapsam, takvim ve müzakere başlıklarını bağlayıcı nihai telif devri oluşturmadan kayda almak için.",
    trigger: "Yayınevi eseri değerlendirdikten sonra yayın planı konuşulmaya başlandığında.",
  },
  SOFT_PUBLICATION_INTENT_PUBLISHER: {
    reason:
      "Yayınevinin yayın niyetini, planlama sorumluluklarını ve nihai sözleşmeden önce açık kalan ticari/hukuki başlıkları kayıt altına almak için.",
    trigger: "Yayın planı oluşturulmadan veya üretim aşamasına geçilmeden önce.",
  },
};

export type TemplateReview = { summary: string; legal: string[]; decisions: string[] };

/** Çalışma şablonlarının inceleme notları: hukukçuya sorulacaklar ve verilmiş ürün kararları. */
export const templateReviews: Record<string, TemplateReview> = {
  LIB_GENERAL_NDA: {
    summary:
      "Genel gizlilik, sınırlı kullanım, yetkisiz kopyalama/paylaşım ve veri güvenliği sınırları operasyon akışıyla uyumlu.",
    legal: [
      "Gizlilik kategorileri ve sürelerinin sözleşme hukuku bakımından son kontrolü yapılmalı.",
      "İhlal, zorunlu açıklama ve uyuşmazlık hükümleri hukukçu tarafından sonlandırılmalı.",
    ],
    decisions: [
      "Ticari sır, yayımlanmamış eser ve erişim/güvenlik bilgileri sır niteliğini koruduğu sürece süresiz korunur; diğer gizli bilgiler ilişki bitiminden itibaren 5 yıl korunur.",
    ],
  },
  LIB_WRITER_PLATFORM_LICENSE: {
    summary:
      "Platformun eseri saklama, iletme ve görünürlük akışında gösterme yetkisi dar hizmet amacıyla tanımlı; yayıncılık hak devri iddiası yok.",
    legal: [
      "Platform lisansının FSEK bakımından kapsamı ve kullanılan mali hak terminolojisi son hukuki kontrolden geçmeli.",
      "Kaldırma, arşiv, yedek ve saklama etkileri Kullanım Koşulları/KVKK metinleriyle çapraz kontrol edilmeli.",
    ],
    decisions: [],
  },
  LIB_WRITER_EDITOR_REVIEW: {
    summary:
      "Birinci ve ikinci editörlü inceleme, dış editör daveti ve yayınevi paylaşımından ayrılık mevcut ürün akışıyla uyumlu.",
    legal: [
      "Editör incelemesinin hizmet/sonuç garantisi oluşturmadığı dil hukukçu tarafından doğrulanmalı.",
      "Gizlilik ve eser bütünlüğü hükümleri editör tarafındaki metinlerle karşılıklı tutarlılık açısından kontrol edilmeli.",
    ],
    decisions: [
      "Birinci editör, bağımsızlık korunması için ikinci editör değerlendirmesi tamamlandıktan sonra ikinci raporu görebilir.",
      "Yazar editör inceleme talebini ikinci editör incelemesi başlamadan önce geri çekebilir; tamamlanmış inceleme ve işlem kayıtları silinmez.",
    ],
  },
  LIB_EDITOR_REVIEW_ETHICS: {
    summary:
      "Gizlilik, tarafsızlık, çıkar çatışması, bağımsız değerlendirme ve yetkisiz dış araç kullanımı sınırları editör akışıyla uyumlu.",
    legal: [
      "Etik yükümlülüklerin yaptırım ve sözleşmesel sonuçları hukukçu tarafından sonlandırılmalı.",
      "Editör ilişkisinin işçi/vekil/hizmet sağlayıcı statüsü doğurmadığı veya doğurduğu durumlar gerçek iş modeline göre kontrol edilmeli.",
    ],
    decisions: [],
  },
  LIB_EDITOR_CANDIDATE_NDA: {
    summary: "Aday/dış editör erişimi geçici, kişiye bağlı ve görev amacıyla sınırlı; eser üzerinde hak doğurmadığı açık.",
    legal: [
      "Davet süresi, erişimin sona ermesi ve elde tutulan kopyaların akıbeti gerçek teknik davet politikasıyla eşleştirilmeli.",
      "Adaylık sürecinde kişisel veri ve gizlilik yükümlülükleri KVKK belgeleriyle çapraz kontrol edilmeli.",
    ],
    decisions: [],
  },
  LIB_PUBLISHER_DISCOVERY_NDA: {
    summary:
      "Eser pasaportu, yetkili içerik, dosya ve paylaşım izinlerini birbirinden ayırıyor; keşif erişimini yayın hakkı devri olarak yorumlamıyor.",
    legal: [
      "Yayınevinin eriştiği eser ve veri kapsamına ilişkin gizlilik süresi ve ihlal sonuçları hukukçu tarafından kesinleştirilmeli.",
      "Kurumsal kullanıcı ile bağlı ekip üyelerinin sorumluluğu yayınevi ekip metniyle birlikte kontrol edilmeli.",
    ],
    decisions: [],
  },
  LIB_PUBLISHER_TEAM_CONFIDENTIALITY: {
    summary:
      "Kişi bazlı yetki, gerektiği kadar yetki, hesap paylaşmama, ekipten ayrılma ve korunan sözleşme/yayın planı izinlerini gerçek ekip modeline bağlıyor.",
    legal: [
      "Yönetici arşivinde kalan kurumsal kopyanın saklama amacı, erişim yetkisi ve KVKK/veri saklama etkisi hukukçu tarafından kontrol edilmeli.",
      "Şirket ile ekip üyesi arasındaki temsil ve sorumluluk sınırları hukuki olarak kontrol edilmeli.",
    ],
    decisions: [
      "Ekipten ayrılan kişinin kişisel/yerel gizli kopyaları silinir; yayınevi yönetici arşivinde yetki kontrollü kurumsal kopya saklanabilir.",
    ],
  },
  LIB_PUBLICATION_INTENT_WRITER: {
    summary:
      "Yazar tarafındaki yayın niyetini bağlayıcı nihai yayın sözleşmesinden ayırıyor; hak devri ve ticari garanti üretmiyor. Operasyonel kullanım şimdilik pasif tutuluyor.",
    legal: [
      "Belgenin bağlayıcı olmayan niyet metni niteliği ve münhasırlık maddesinin bağlayıcılığı hukukçu tarafından netleştirilmeli.",
      "60 günlük geçerlilik, 30 günlük münhasırlık ve nihai yayın sözleşmesine geçiş etkisi hukuki olarak kontrol edilmeli.",
    ],
    decisions: [
      "Yayın niyeti şablonu şimdilik pasif kalır ve ayrıca ürün sahibi kararı olmadan gönderime açılmaz.",
      "İleride kullanıma alınırsa münhasırlık süresi 30 gündür.",
      "Yayın niyeti belgesinin geçerlilik süresi 60 gündür.",
    ],
  },
  LIB_PUBLICATION_INTENT_PUBLISHER: {
    summary:
      "Yayınevinin yayın ilgisini/niyetini kayıt altına alıyor; keşif erişimi, yayın planı veya niyeti otomatik hak devrine çevirmiyor. Operasyonel kullanım şimdilik pasif tutuluyor.",
    legal: [
      "Yayınevi niyet beyanının bağlayıcı olmayan niteliği ve münhasırlık maddesinin bağlayıcılığı hukukçu tarafından kesinleştirilmeli.",
      "Yazar belgesiyle aynı 60 günlük geçerlilik ve 30 günlük münhasırlık politikasının çift taraflı etkisi kontrol edilmeli.",
    ],
    decisions: [
      "Yayınevinden resmi yayın niyeti belgesi alınır; şablon şimdilik pasif kalır ve ayrıca ürün sahibi kararı olmadan gönderime açılmaz.",
      "Yazar ve yayınevi yayın niyeti belgeleri aynı politikayı kullanır: 60 gün geçerlilik ve 30 gün münhasırlık.",
    ],
  },
};
