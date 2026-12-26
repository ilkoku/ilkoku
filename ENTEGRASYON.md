# Şifresiz Alan → Şifreli Alan ve Hostinger Bağlantı Rehberi

## 1. Yeni GitHub Deposu ve Hostinger Kurulumu
1. GitHub'da yeni bir depo oluşturun (ör. `ilkoku-public`).
2. Bu klasörün içeriğini depoya push edin.
3. Hostinger'da yeni bir **Node.js Web App** oluşturup **Node 22** seçin ve yeni depoya bağlayın.
4. İlk test aşamasında bir alt alan adı (ör. `yeni.ilkoku.com`) kullanın ve ortam değişkenlerini tanımlayın:
   - `NEXT_PUBLIC_SITE_URL=https://yeni.ilkoku.com`
   - `NEXT_PUBLIC_NOINDEX=1` *(Google'ın mevcut `ilkoku.com` ile çakıştırmaması için)*
   - `DATABASE_URL`, `APP_URL=https://yeni.ilkoku.com` ve e-posta için `EMAIL_DELIVERY_MODE=smtp` ile `SMTP_*`

Bu süreçte mevcut `ilkoku.com` canlı yayını kesintisiz çalışmaya devam eder.

## 2. Canlı Veriye Geçiş
- Eserler, yazarlar, kitap listeleri ve rehber görselleri doğrudan `DATABASE_URL` ile gösterilen veritabanından gelir. Canlı veritabanına bağlanınca hepsi kendiliğinden görünür; kopyalama gerekmez, `db:ornek` orada çalışmaz.
- Zamanlayıcının çağırdığı adresler canlıdakilerden farklıdır; geçişte README'deki "Zamanlanmış işler" tablosuna göre güncellenir.

- Canlının içerik panelinde (`/icerik`) yapılmış metin değişiklikleri yeni düzenleyiciye kendiliğinden geçmez; biçimleri farklıdır. Yeni sitenin özgün metinleri canlının bugünkü metinleridir. Duyurular, yönlendirmeler, görseller, iletişim mesajları, içerik ekibi ve çerez ayarları ise aynı kayıtlardan okunur.

## 3. Şifreli Alan Entegrasyonu
- `src/proxy.ts` oturum çerezi olmayanı girişe yollar.
- Asıl denetim her üye sayfasındaki `requireUser` çağrısıdır (`src/server/account/session.ts`).
- Veritabanı canlının tablo yapısıyla birebir aynıdır; çerez adı, oturum ve şifre özetleri de aynıdır. Geçişte üyelerin şifresi değişmez, oturumları kapanmaz.
- Canlı veritabanında tablolar zaten vardır; geçişte göç çalıştırılmaz, `db:kur` orada hata verir. Tablo yapısı ilk kez değişeceği zaman önce `prisma migrate resolve --applied 20261224000000_baslangic` çalıştırılır.
- Canlı domain geçişinde `NEXT_PUBLIC_NOINDEX=0` ve `NEXT_PUBLIC_SITE_URL=https://ilkoku.com` olarak güncelleyin; `sitemap.xml` ve `robots.txt` otomatik açılır.
