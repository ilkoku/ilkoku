# İlkOku

Bu proje, `ilkoku/ilkoku` deposundaki sayfaların **Next.js 16 + React 19 + TypeScript + Tailwind v4** ile temiz bir mimaride yeniden yazımıdır.

## Kurulum ve Çalıştırma

- **Node.js:** 22 veya üstü
- Kurulum:
  ```bash
  npm install
  cp .env.example .env   # doldur
  npm run db:kur         # yalnız ilk kurulumda
  npm run dev
  ```
- Tip kontrolü ve build:
  ```bash
  npm run typecheck
  npm run build
  ```

## Hostinger Ayarları

- Sunucu `NODE_ENV=production` ile kurulum yaptığı için derlemede gereken paketler (`tailwindcss`, `prisma`, `typescript`, `@types/*`) `dependencies` altında durur.
- Veritabanı adresi `DB_*` ayarlarından, yoksa `DATABASE_URL` değerinden okunur (`src/server/database-address.ts`).
- `next.config.ts` içinde `experimental: { cpus: 2 }` ayarı Hostinger süreç limiti (`EAGAIN`) için korunmuştur.
- Test alt alan adında (ör. `yeni.ilkoku.com`) çalışırken `.env` içine `NEXT_PUBLIC_NOINDEX=1` ekleyin; böylece Google canlı `ilkoku.com` ile çakıştırmaz.

## Görseller

- Açık sayfaların açılış sahneleri Gemini ile üretildi: `public/home/sana-ayrilan-yer.webp`, `public/how-it-works/journey.webp`, `public/about/about-hero.webp` ve `public/trust-pages/`. Ekranlarda İlkOku'nun kendi sayfaları ve kodu görünür; eser ve yazar adları uydurmadır.
- Bağlantı paylaşılınca görünen görsel `public/og/ilkoku-paylasim.webp`; adresi `src/lib/brand.ts` içindedir.
- Açılış görsellerindeki `focalPoint`, dar ekranda kırpılırken hangi bölümün görünür kalacağını belirler.

## Açık sayfaların görünümü

- Yumuşak paletin renkleri, Figtree yazı tipi ve hareket eğrisi `src/app/globals.css` içinde `--ilk-soft-*`, `--ilk-accent*`, `--ilk-mist`, `--ilk-lilac`, `--ilk-blush` ve `--ilk-font-display` adlarıyla durur.
- Dolu düğmelerin rengi `--ilk-button` ve `--ilk-button-hover`, üst çubuğun yüksekliği `--ilk-header-height` ile aynı dosyadan verilir. Yapışan menüler ve sayfa içi bağlantı boşlukları bu yüksekliğe uyar.
- Bütün açık sayfalar aynı parçaları kullanır: `src/components/ui/site.module.css` başlık, düğme ve kutuları, `form.module.css` alanları ve süzgeç satırını, `tabs.module.css` sekmeleri tutar. Görünüm buradan ve yukarıdaki değişkenlerden tek yerde değişir.
- Hesap formlarının renkleri temadan gelir: giriş ve kayıt sayfaları açık değerleri `src/components/account/account.module.css`, şifreli alanlar koyu değerleri `night.module.css` içinden alır.
- Bölüm sırası `src/app/(site)/page.tsx`, metinler `src/content/home.ts` içindedir. "Şimdi sıra sende" bölümü (`public/home/sira-sende-gece.webp`) doğrudan rol kartlarına bağlanır.
- Ana fotoğraf kaydırdıkça kenardan kenara açılır; desteklemeyen tarayıcıda ve hareketi azaltan ayarda baştan açıktır.
- Üst çubuk 60 pikseldir. Yapışkan menülerin ve sayfa içi bağlantıların payı buna göre 5.5rem'dir.

## Yazarlık Okulu

- Metinler koddan ayrıdır: kategoriler `src/content/writing-school/hubs.json`, rehber listesi `guides.json`, rehberlerin tam metni `guides/<tür>.json`.
- Rehber sayfaları `src/components/guides/`, "Yazarlar İçin" sayfasına özel parçalar `src/components/for-writers/` altındadır.
- `guides.json` içinde `indexed` işareti olmayan rehber açık kalır ama arama motoru dizinine girmez (canlı sitedeki kural).
- Beş rehberin görselleri veritabanındaki medya kitaplığındadır ve `/api/media/<numara>` adresinden gelir. `npm run db:ornek` bunları deneme veritabanına ilkoku.com'dan kopyalar.

## Yazarlar, Editörler ve Yayınevleri İçin

- Üç sayfa aynı parçalardan kurulur: `src/components/audience/`. Nasıl Çalışır sayfasının açılışı da buradan gelir. Metinleri `src/content/for-writers.ts`, `for-editors.ts` ve `for-publishers.ts` dosyalarındadır; veri biçimi `src/lib/audience.ts` içindedir.

## Okurluk ve Editörlük Okulu

- 16 eğitim tek bir sayfa yapısını kullanır: `src/components/lessons/`. Listeler `src/content/lessons/reading.json` ve `editing.json`, eğitimlerin tam metni aynı adlı klasörlerdedir.
- "Okurlar İçin" sayfasının metinleri `src/content/for-readers.ts` dosyasındadır.

## Nasıl Çalışır, Hakkımızda, Yardım ve İletişim

- Metinler `src/content/` altındaki `how-it-works.ts`, `about.ts`, `help.ts` ve `contact.ts` dosyalarındadır; parçalar `src/components/` altında aynı konu adlı klasörlerdedir.
- Yardım Merkezi'ndeki dört yanıt canlı sitede veritabanından gelir; burada `help.ts` içindedir.
- İletişim mesajları `src/server/site/contact.ts` içinden veritabanına yazılır. `.env` içindeki `SITE_CONTACT_NOTIFICATION_EMAIL` doluysa o adrese haber gider.
- Üstteki "Geri" düğmesinin göründüğü sayfalar `src/components/layout/BackButton.tsx` içinde listelenir.

## Eser, yazar, tür ve kitap sayfaları

- Eser, yazar ve tür kayıtları veritabanından gelir: listeler `src/server/catalog/listing.ts`, tek eser ve kitap `books.ts`. Sayfalar `src/lib/catalog` içindeki işlevleri kullanır.
- Editörler sayfası `src/server/catalog/editors.ts` ile gelir: başvurusu onaylı, hesabı etkin ve en az bir uzmanlık türü seçili editörler listelenir.
- Dizin sayfalarının metinleri `src/content/catalog.ts`, parçaları `src/components/catalog/` altındadır.
- Eserler sayfasındaki "Örnek eser vitrini" canlıdaki gibi örnek olduğu yazılı üç karttır; gerçek kayıtlarla karışmaz.
- Kitap sayfası ve Eser Pasaportu `src/app/(book)/` altındadır; sitenin üst çubuğunu ve alt bilgisini kullanmaz. Diğer bütün sayfalar `src/app/(site)/` altındadır. Parantezli klasörler adresi değiştirmez.
- Hikâye görselindeki karekod için `qrcode` paketi kullanılır; yalnız düğmeye basılınca yüklenir.

## Güven sayfaları

- Editoryal Standartlar, İçerik ve Yaş, Topluluk Kuralları ve Telif Bildirimi metinleri `src/content/` altında aynı konu adlı dosyalardadır; parçaları `src/components/trust/` içindedir.

## Kitap Endeksi
- Sayfalar: `en-cok-satanlar` (genel bakış, `turkiye`, `dunya`, dört analiz) ve `yeni-cikanlar`. Metinler `src/content/book-index.ts`, parçalar `src/components/book-index`.
- İzlenen 53 liste, sıklığı ve göründüğü sayfa `src/lib/book-index/lists.ts` içindedir. Her sitenin okuyucusu `src/server/book-index/readers` altında ayrı dosyadır.
- Okuma `collect.ts`, aynı kitabı kanallar arasında birleştirme `match.ts`, sayfaların sorguları `read.ts` içindedir. Okunamayan listenin son başarılı hali sayfada kalır; nedeni Sistem Yönetimi > Kitap Endeksi'nde yazar.
- Bir site sayfasının yapısını değiştirirse yalnız o sitenin okuyucusu düzeltilir.

## Hesap, yasal ve yardımcı sayfalar
- `src/app/(account)`: giriş, kayıt ve şifre sayfaları. Metinler `src/content/account.ts`.
- `src/content/legal.ts` ve `membership-agreement.ts`: yasal metinler; canlıdan aynen taşındı, özetlenmez.
- `src/lib/site-map.ts`: Site Haritası'nın bağlantıları.

## Hesap sistemi
- `src/server/account`: kayıt, giriş, oturum, doğrulama, şifre ve rol işlemleri. Formların çağırdığı işlevler `actions.ts` içindedir.
- `src/server/mail`: hesap e-postaları. Denemede kimseye gitmez, `.posta` klasörüne yazılır.
- İlk kurulum: `.env.example` dosyasını `.env` yapıp doldur, sonra `npm run db:kur` ile tabloları kur (yalnız boş veritabanında).

## Okur alanı
- Sayfalar: `src/app/(member)` (okuma masası, Keşfet, Yazar Keşfet, kütüphane, favoriler, bildirimler), `src/app/(reading)` (kapak, içindekiler, okuma ekranı), `src/app/(gate)` (yaş doğrulama, 18+ onayı, yetkisiz erişim). Metinler `src/content/reader.ts`.
- Sunucu kodu: `src/server/reader` (listeler, favoriler), `src/server/reading` (kitap, ilerleme, yorum), `src/server/age` (yaş ve 18+ onayı), `src/server/commerce/sale.ts` (ücretli bölüm kilidi), `src/server/notifications`.
- Ortak çerçeve `src/components/member/MemberFrame.tsx`; yazar, editör ve yayınevi alanları da bunu kullanacak. Yeni bir rolün ana sayfası `src/server/account/workspace.ts` içine eklenir.
- Okuma ekranı metni sütunlara dizip sayfa sayfa gösterir (`src/components/reading/BookPage.tsx`). Yazı boyutu, tema ve kaldığın yer tarayıcıda; ilerleme yüzdesi hesapta tutulur.
- Kapak, içindekiler ve okuma ekranı `ReadingRoom` içinde durur; tema (Açık, Sepya, Karanlık) bütün ekranı boyar, renkler `room.module.css`'te. Türün izi yalnız kapağın arkasındaki soluk sahne, bölüm adının altındaki çizgi ve ilerleme çizgisidir (`src/lib/reading/trace.ts`).
- Okurken iki çubuk çekilir (`use-quiet-bars.ts`). İşaret araçları kitabın yanındaki boşlukta, boşluk yoksa alt çubuğun yerinde açılır; yazıyı örtmez.
- Okur sayfaları yazar alanıyla aynı açık dizilişi kullanır (`data-layout="open"`); aynı sayfayı açan editör kendi koyu görünümünü görür.
- `npm run db:ornek`: deneme veritabanına üç örnek eser (ikisi editör havuzunda bekler), 24 Aralık 2026 tarihli kitap listeleri ve rehber görselleri kurar. Yeniden çalıştırılınca yalnız örnek eserleri baştan kurar. Canlı veritabanında çalışmayı reddeder.

## Yazar alanı
- Sayfalar: `src/app/(member)` içinde yazar ana sayfası, Eserlerim, Yazmaya Devam Et, eser bilgileri ve Yorumlarım; `src/app/(writing)` içinde yeni eser formu, yazı ekranı ve yorum raporu. Metinler `src/content/writer.ts`.
- Sunucu kodu `src/server/writer`: eserler, kitap yapısı ve çöp kutusu (`book.ts`), yayınlama (`publish.ts`), kapak, arşiv, inceleme talebi, yorumlar. Yazı ekranının çağırdığı işlevler `book-actions.ts`, diğerleri `work-actions.ts` içindedir.
- Yazı ekranı `src/components/writer/editor`; metin belgesi, sayfalara bölme, komutlar ve arama `src/lib/writer/editor` içindedir ve ProseMirror kullanır. Yazılan 15 saniyede bir, ayrıca bölüm değiştirirken ve ekrandan çıkarken kaydedilir.
- Yayınlarken her bölümün sayfaları yazarın ekranında ölçülür ve kitapla birlikte saklanır; okuma ekranı sayfa numaralarını bundan alır.
- Satış & Erişim, Gelirler ve Ödemelerim: metinler `src/content/commerce.ts`, parçalar `src/components/writer/commerce`, sunucu kodu `src/server/commerce`. Tutarlar kuruş olarak tutulur; oranlar `src/lib/commerce/money.ts` içindedir. Ödeme altyapısı bağlanana dek yeni ücretli eserler 0 TL ile hazırlanır, gerçek tahsilat yapılmaz.
- Geri Bildirimler (`src/server/writer/feedback.ts`) editör yorumlarını ve inceleme raporlarını, Yayınevleri (`src/server/writer/publishers.ts`) teklif ve başvuruları gösterir.
- Sayfa Renkleri: seçilen renkler yalnız o tarayıcıda durur. Hangi rengin hangi stil değişkenini değiştirdiği `src/lib/writer/colors.ts` içindedir; yazı ekranı kâğıt renklerinde kalır.

## Editör alanı
- Sayfalar: `src/app/(member)/editor`; dış ikinci editörün davet sayfası `src/app/(gate)/editor-daveti`. Metinler `src/content/editor.ts`, parçalar `src/components/editor`.
- Alan yalnız başvurusu yönetici onayından geçmiş editöre açılır (`src/server/editor/access.ts`).
- İnceleme akışı `src/server/editor/review.ts` (görevi alma, taslak, teslim, bırakma) ve `second-editor.ts` (genel havuz, belirli editör, dış davet) içindedir. Her adım eseri kilitleyerek yürür; aynı görevi iki editör alamaz.
- İnceleme ekranı okuma ekranının `?inceleme=1` görünümüdür: rapor kitabın altında yazılır, ücretli bölümler görevdeki editöre açıktır, okuma ilerlemesi kaydedilmez.
- Yayınevlerinin editör talepleri `src/server/editor/publisher-requests.ts`, e-postalar `src/server/mail/editor-letters.ts` içindedir.
- `npm run db:onayla -- uye@ornek.com`: deneme veritabanındaki bekleyen editör ya da yayınevi başvurusunu yönetici hesabı açmadan onaylar.

## Yayınevi alanı
- Sayfalar: `src/app/(publisher)/yayinevi`; ekip davetinin açıldığı sayfa `src/app/(gate)/yayinevi/davet`. Metinler `src/content/publisher.ts`, parçalar `src/components/publisher`, sunucu kodu `src/server/publisher`.
- Alan, onaylı bir yayınevinde etkin üyeliği olana açılır (`src/server/publisher/access.ts`). Kimin neyi yapabildiği `src/lib/publisher/permissions.ts` içindedir; her işlem sunucuda yeniden denetlenir.
- Başvurunun akışı: karar ve notlar `submissions.ts`, yayın planı `plan.ts`, teklifler `offers.ts`, dosyalar `files.ts`. Ekip, davet ve yetki istekleri `team.ts` ve `permission-requests.ts` içindedir.
- Yayınevinden giden e-postalar `src/server/mail/publisher-letters.ts` içindedir.

## Yönetim alanı
- Sayfalar: `src/app/(admin)/sistem-yonetimi`. Eski `/admin/…` adresleri buraya yönlenir. Metinler ve durum adları `src/content/admin`, parçalar `src/components/admin`, sunucu kodu `src/server/admin`.
- Genel bakışın başındaki bekleyen işler ve menüdeki sayılar aynı yerden gelir: `src/server/admin/queue.ts`, adları ve adresleri `src/content/admin/dashboard.ts`.
- Her sayfa `requireAdmin`, her işlem `asAdmin` (`src/server/admin/access.ts`) içinden geçer. İşlem boyunca etkin yöneticilerin satırları kilitlidir; site yöneticisiz kalamaz.
- Liste sayfaları aynı üç parçadan kurulur: süzgeç tanımı (`src/content/admin`), `FilterForm` ve `DataTable`. Süzgeçler adreste durur.
- Rol başvuruları `role-requests.ts` içinde karara bağlanır. Düzeltme istenen yayınevi adayı bilgilerini Hesabım sayfasından yeniden gönderir.
- Silme merkezi hiçbir satırı silmez: hesabı kapatır, eseri ve yayınevini arşivler. Geri alma Arşiv'dedir (`archive.ts`).
- Okuma güvenliği kayıtlarını `src/server/reading/access-log.ts` tutar; cihaz ve ağ değişimi için `.env` içinde `READING_ACCESS_HASH_SECRET` gerekir.
- `npm run db:yonetici -- uye@ornek.com`: deneme veritabanındaki hesabı yönetici yapar.

### Satış, finans ve sözleşme
- Ödeme sistemi `sistem-yonetimi/odeme-sistemi`, finans `sistem-yonetimi/finans-gelirler`, sözleşmeler `/sozlesme` altındadır; üçü de `src/app/(admin)/layout.tsx` çerçevesini kullanır. Bölüm sekmelerini `SectionTabs`, liste sayfalarını `ListPage` kurar.
- Satıcı her zaman yazardır (`sellers.ts`): kimlik doğrulanır, esere özel satış yetkisi onaylanır. Komisyon ve vergi kararları silinmez, üstüne yeni karar eklenir (`writer-finance.ts`).
- Sipariş mali incelemesi ve gün sonu dosyası yalnız ön hesaptır; finans hareketi, ödeme ya da belge oluşturmaz (`src/lib/commerce/order-review.ts`, `src/server/admin/day-close.ts`).
- Sözleşme şablonu taslak, inceleme, onay ve yürürlük aşamalarından geçer (`src/lib/contracts/templates.ts`). Metni değişen şablonun sürümü artar ve yeniden incelenir. Gönderilen sözleşme metnin o anki kopyasını taşır.
- `ILKOKU_AUTHOR_PUBLICATION_ACCESS` yürürlükteyken yazarlar satışa onay verebilir. `PLATFORM_MEMBERSHIP_CONFIDENTIALITY_V1` yürürlükten kalkarsa yeni üye kaydı durur.
- `COMMERCE_CHECKOUT_ENABLED` canlıda yalnız ödeme kuruluşu bağlanınca `true` yapılır.

### İletişim ve sistem
- E-posta listesi `emails.ts`, gitmeyenlerin takibi `email-operations.ts` içindedir. Kontrol yönetim ekranındaki düğmeyle ya da `/api/internal/email-operations` adresiyle çalışır; adres `EMAIL_OPERATIONS_SECRET` ister, aynı anda yalnız bir kontrol yürür. Yeniden haber verme eski e-postayı tekrar göndermez, alıcıya yeni bir ileti yazar.
- SEO denetimi sitenin kendi adresini tarar ve yalnız okur: kurallar `src/lib/admin/seo.ts`, sayfa okuma `src/server/admin/seo.ts`. Taranan adresler site haritasıyla aynı listedendir (`src/lib/public-paths.ts`).
- Rol görünümü (`src/server/account/role-view.ts`) yöneticiye diğer alanları gezdirir. Yalnız sayfalar açılır; bütün işlemler sunucuda reddedilir.
- Demo Veri Merkezi `src/server/demo` içindeki hesap ve eserleri kurar. Gerçek bir üyenin kaydı demoya bağlanmışsa kaldırma durur.
- Sistem durumu `/sistem-yonetimi/sistem-durumu` adresindedir; zamanlanmış işlerin son çalışmasını da gösterir, sunucu ayarlarının değerini göstermez.
- Sistem haritası `/harita` adresindedir. Eserin yolundaki sayılar `src/server/admin/site-map.ts` içinde sayılır; bölümlerin sayfaları `src/app` klasörlerinden okunur, bölümü kimin gördüğü `src/content/admin/site-map.ts` içinde yazılıdır.

## Satın alma
- Sayfalar: `/satinal/[slug]`, `/hesabim/odeme-gecmisi`. Metinler `src/content/checkout.ts`, parçalar `src/components/checkout`.
- Akış `src/server/commerce` içindedir: teklif ve kilit `offer.ts`, kupon `redemption.ts`, sipariş `orders.ts`, ödeme sonucu `payments.ts`, hepsini birleştiren `purchase.ts`. Fiyat ve koşullar sayfa açıldıktan sonra değiştiyse satın alma reddedilir, okur yeni tutarı görür.
- Ödeme kuruluşu `payment-providers.ts` içine eklenir: ödemeyi başlatan `start` ve gelen bildirimin imzasını doğrulayan `readNotice`. Bildirim adresi `/api/commerce/payments/<kuruluş>/webhook`. Bu dosyadaki deneme kuruluşu canlı sürümde çalışmaz.
- Finans hareketleri artı tutarla yazılır; yönünü türü belirler. Kapanmış siparişe geç gelen ödeme erişim açmaz, ödeme kaydında işaretlenir.

## Hesabım
- Profil `src/server/account/profile.ts`, e-posta tercihleri `preferences.ts` içindedir. Üyenin kapatabildiği e-postalar `src/lib/mail-templates.ts` içinde `preference` ile işaretlidir; `sendMail` göndermeden önce buna bakar.

## Kişisel okuma işaretleri
- Vurgu, alt çizgi, not, iğne ve kaldığım yer: kutu `src/components/reading/MarkTools.tsx`, durum `use-marks.ts`, sunucu `src/server/reading/marks.ts`.
- İşaret ekrandaki yere değil yazarın metnindeki harf sırasına bağlanır; yazı boyutu değişince yerinde kalır. Yazar metni değiştirirse seçilen sözler yeniden aranır.

## Satışın tarafları
- İlkOku aracı ve komisyoncu, yazar satıcı, okur alıcıdır; metinler buna göre yazılır.
- Yazar ücretli eserinde satışın belgesini kendi seçer: faturası varsa İlkOku'ya fatura keser, yoksa İlkOku gider pusulası düzenler. Seçim `src/server/commerce/sale-document.ts` ile denetim kaydında saklanır; tablo yapısı canlıyla aynı kalır.

## Sözleşmeler
- `/sozlesmelerim` her role açıktır: `src/server/contracts`, `src/components/contracts`. Yönetimin gönderdiği sözleşme burada okunur, kabul ya da ret bir kez verilir ve her adım kayda geçer.

## İçerik yönetimi
Adresi `/icerik`. Yönetici her şeyi yapar; `/icerik/yetkiler` sayfasından yetki verilen üye taslak hazırlar, izni varsa yayınlar.

- **Metinler:** Sitedeki yazıların özgün hali `src/content` altındadır. Düzenleyicide yapılan değişiklik yalnız fark olarak veritabanına yazılır (`ContentPage`, `metin:<ad>`); taslak `SiteContent` tablosundadır. Sayfalar metni `siteText("ad")` ya da `editedText("ad", özgün)` ile okur. Yeni bir metni düzenlenebilir yapmak için `src/content/site-texts.ts` listesine eklemek yeter.
- **Koddaki metin değişirse:** İçerik Yönetimi'nde değiştirilmemiş alanlar yeni halini gösterir; değiştirilmiş alanlar değiştirildiği gibi kalır.
- **Ek sayfalar:** Kod yazmadan açılan sayfalar da aynı düzenleyiciyi kullanır. Adresi `src/app/(site)/[...sayfa]` karşılar; yönlendirmeler de oradadır. Siteye yeni bir ana bölüm eklenince adı `src/lib/content/address.ts` listesine yazılır.
- Üyelik sözleşmesi ve satış sözleşmeleri düzenlenemez: onaylanan metin değişmemelidir.

## Zamanlanmış işler
Hepsi `src/app/api/internal/[job]/route.ts` içindedir ve `POST` ile, `Authorization: Bearer <EMAIL_OPERATIONS_SECRET>` başlığıyla çağrılır:

| Adres | Ne zaman | Ne yapar |
| --- | --- | --- |
| `/api/internal/email-operations` | saatte bir | gitmeyen e-postaları denetler |
| `/api/internal/book-index` | saatte iki kez | vakti gelen kitap listelerini okur |
| `/api/internal/writer-daily-summary` | her gün 08:05 | yazarlara günlük özet gönderir |
| `/api/internal/weekly-discovery-summary` | pazartesi 08:20 | okurlara haftalık keşif özeti gönderir |
| `/api/internal/content-schedule` | 5 dakikada bir (isteğe bağlı) | zamanı gelen metin taslaklarını yayınlar; kurulmazsa aynı işi sitede gezen ziyaretçiler tetikler |
| `/api/internal/day-close` | her gün | gün sonu dosyasını `DAY_CLOSE_ARCHIVE_DIR` klasörüne yazar |

Anahtar tanımlı değilse `WRITER_DAILY_SUMMARY_SECRET` geçerlidir. Canlıda e-posta denetimini Hostinger'ın saatlik işi `scripts/email-operations-hostinger.mjs` ile, zamanlanmış yayınları, Kitap Endeksi'ni ve özetleri `.github/workflows/zamanlanmis-isler.yml` çağırır; GitHub bu akışı yalnız `main` dalında zamanında çalıştırır.

Özetler yalnız tercihini açık tutan üyeye gider; iş iki kez çağrılsa da aynı özet yeniden gönderilmez.

## Ziyaret istatistiği ve çerez izni
- Ayar veritabanındadır (`src/server/site/privacy.ts`). Ölçüm yalnız ayar açıkken ve ziyaretçi izin verince yüklenir (`src/components/privacy`).
- Beslemeler `/eserler/rss.xml` ve `/recent-updates.atom`; site haritası ve besleme aynı kaynaktan beslenir (`src/server/site/public-pages.ts`).
