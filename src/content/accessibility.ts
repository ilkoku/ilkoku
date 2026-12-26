/** Erişilebilirlik ayarlarının ve sesli araçların metinleri. */
export const accessibility = {
  title: "Erişilebilirlik",
  note: "Ayarların hesabında saklanır. Yayınladığın kitabı değiştirmez.",
  reset: "Hepsini kapat",
  groups: [
    {
      title: "Görme",
      options: {
        largeText: { label: "Büyük yazı", hint: "Araçlar ve sayfa büyür." },
        highContrast: { label: "Yüksek karşıtlık", hint: "Siyah yazı, beyaz ve sade zemin." },
      },
    },
    {
      title: "Okuma güçlüğü",
      options: {
        readableFont: { label: "Okunaklı yazı", hint: "OpenDyslexic harfleri, geniş harf ve satır arası." },
        lineGuide: { label: "Satırı vurgula", hint: "Yazdığın satırın arkası renklenir." },
      },
    },
    {
      title: "Hareket",
      options: {
        bigButtons: { label: "Büyük düğmeler", hint: "Her düğme rahat basılacak boya gelir." },
        stickyShift: { label: "Büyük harf tuşu basılı kalsın", hint: "Bir kez bas, sıradaki harf büyür. İki kez bas, kilitlenir." },
      },
    },
    {
      title: "İşitme",
      options: {
        visibleSignals: { label: "Sesleri göster", hint: "Satır sonu zili ekranda da görünür." },
      },
    },
    {
      title: "Dikkat ve hareket hassasiyeti",
      options: {
        stillness: { label: "Hareketi durdur", hint: "Sahne, kâğıt ve geçişler kıpırdamaz." },
      },
    },
  ],
  speech: {
    title: "Dinle ve söyle",
    read: "Metni sesli oku",
    stopReading: "Okumayı durdur",
    readNote: "İmlecin olduğu yerden okur; yazı seçiliyse yalnız onu.",
    remoteVoice: "Bu cihazdaki Türkçe ses internetten çalışıyor: okunan metin tarayıcının ses hizmetine gider.",
    noVoice: "Bu cihazda Türkçe okuma sesi bulunamadı. Cihazının ayarlarından Türkçe ses eklersen burada açılır.",
    dictate: "Söyleyerek yaz",
    stopDictating: "Dinlemeyi durdur",
    dictateNote: "“Nokta”, “virgül”, “soru işareti”, “ünlem” ve “yeni paragraf” dersen işareti koyar.",
    onDevice: "Sesin bu cihazda yazıya çevrilir, dışarı çıkmaz.",
    remoteDictation: "Sesin yazıya çevrilmek için tarayıcının ses hizmetine (Google, Apple ya da Microsoft) gider. İlkOku sesini almaz, saklamaz.",
    noDictation: "Bu tarayıcı söyleyerek yazmayı desteklemiyor. Chrome, Edge ya da Safari’de dene.",
    listening: "Dinliyorum…",
    blocked: "Mikrofona izin verilmedi. Adres çubuğundaki izinlerden mikrofonu açıp yeniden dene.",
    failed: "Ses hizmetine ulaşılamadı. Bağlantını kontrol edip yeniden dene.",
  },
};
