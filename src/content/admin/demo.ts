export const demoPage = {
  seoTitle: "Demo verileri | Yönetim",
  eyebrow: "Sunum ve deneme",
  title: "Demo verileri",
  text: "Siteyi birine gösterirken bütün roller dolu görünsün diye örnek hesaplar ve eserler kur, işin bitince kaldır.",
  metrics: { accounts: "Demo hesap", works: "Demo eser", submissions: "Yayınevi başvurusu" },
  notice: {
    title: "Demo kayıtları nerede görünür?",
    text: "Demo eserler, giriş yapmış üyelerin Keşfet sayfalarında gerçek eserlerin yanında görünür; herkese açık listelere ve site haritasına girmez.",
  },
  build: {
    title: "Demoyu kur",
    again: "Demoyu baştan kur",
    text: "Seçtiğin parola bütün demo hesaplarında geçerli olur ve hiçbir yerde gösterilmez. Kurulu bir demo varsa silinip yeniden kurulur; gerçek üyelere dokunulmaz.",
    password: "Demo parolası",
    hint: "En az 12 karakter, harf ve rakam",
    submit: "Demoyu kur",
    done: "Demo kuruldu. Aşağıdaki hesaplarla giriş yapabilirsin.",
  },
  remove: {
    title: "Demoyu kaldır",
    text: "Demo hesapları, eserleri ve yayınevi, onlara yazılan yorumlarla birlikte kalıcı olarak silinir.",
    confirm: "Demo kayıtlarının kalıcı olarak silineceğini biliyorum",
    submit: "Demoyu kaldır",
    done: "Demo kayıtları silindi.",
  },
  accounts: { title: "Demo hesapları", empty: "Demo hesabı yok." },
  errors: {
    password: "Parola en az 12 karakter olmalı, harf ve rakam içermeli.",
    unconfirmed: "Silmeden önce onay kutusunu işaretle.",
    shared: "Demo hesapları gerçek bir üyenin kaydına bağlanmış; hiçbir şey silinmedi. Önce o kaydı kapat.",
  },
  /** Kurulan kayıtların metinleri. */
  scene: {
    subtitle: "Demo eser",
    description: (title: string) => `${title}, İlkOku'nun özelliklerini göstermek için hazırlanmış demo eserdir.`,
    publisher: {
      companyName: "İlkOku Demo Yayınları",
      legalCompanyName: "İlkOku Demo Yayınları",
      companyType: "Demo yayıncılık hesabı",
      city: "İstanbul",
      district: "Kadıköy",
      description: "Yayınevi çalışma alanını göstermek için kullanılan demo yayınevi.",
    },
    report: {
      first: {
        title: "Birinci editör raporu",
        category: "Kurgu ve anlatı",
        content: "Demo raporu: açılış, karakterlerin nedenleri ve bölümlerin ritmi değerlendirildi.",
      },
      second: {
        title: "İkinci editör raporu",
        category: "Bağımsız ikinci görüş",
        content: "Demo raporu: ilk rapordan bağımsız okumada yapı, dil ve yayına hazırlık değerlendirildi.",
      },
    },
    comment: {
      question: "Gerilim çok iyi ilerliyor. Karakterin iskeleye neden döndüğünü biraz daha açar mısınız?",
      answer: "Teşekkür ederim. Bunu ikinci bölümün başında daha görünür hâle getirdim.",
    },
    share: "Bu eseri birlikte değerlendirelim.",
    note: "Beğendiğim eserleri ekiple paylaşabilmek istiyorum.",
    letter: "Bu demo başvurusudur. Eserimi yayın programınız için değerlendirmenizi isterim.",
    editorRequest: "Yayın programımıza uygunluğu için kısa bir editör görüşü rica ediyoruz.",
    editorReview: {
      title: "Yayınevi için değerlendirme",
      category: "Yayına uygunluk",
      content: "Demo değerlendirmesi: eser hedef okuruna uygun, yayın programına alınabilir.",
    },
    notices: {
      reply: { title: "Yazar yorumuna yanıt verdi", message: "Nehir Demir, Karanlık İskele'deki yorumunu yanıtladı." },
      liked: { title: "Bir yayınevi eserini beğendi", message: "İlkOku Demo Yayınları, Rüzgârın Defteri'ni beğendi." },
      recommended: { title: "Editör önerisi aldınız", message: "Demo Editör A, Haritadaki Boşluk'u size önerdi." },
      shared: { title: "Ekip paylaşımı aldınız", message: "Yayınevi sahibi sizinle bir eser paylaştı." },
    },
  },
};
