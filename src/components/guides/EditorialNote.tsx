import Link from "next/link";

import type { GuideSource } from "@/lib/writing-school";

import styles from "./panels.module.css";

const copy = {
  writing: {
    summary:
      "Bu rehber, tür mantığını, özgün örnekleri ve uygulanabilir yazım adımlarını birbirinden ayırarak hazırlanır.",
    method:
      "Önce türün okura verdiği söz ve temel teknik kararlar tanımlanır; ardından örnek proje, uygulama adımları, revizyon ve yayın öncesi kontrol birbirinden ayrı katmanlarda ele alınır.",
    practice:
      "Öğrenilen kararlar, İlkOku’daki yazar alanında taslak oluşturma, bölüm geliştirme ve editoryal geri bildirim akışına uygulanabilecek şekilde yapılandırılır.",
  },
  reading: {
    summary:
      "Bu eğitim, okuma becerisini, örnek çözümlemeyi ve uygulanabilir alıştırmaları birbirinden ayırarak hazırlanır.",
    method:
      "Öğrenme hedefi önce açıklanır; kavramlar örnek çözümleme ile görünür hâle getirilir, ardından okurun kendi metin üzerinde uygulayabileceği pratik adımlar verilir.",
    practice:
      "Eğitim çıktıları, İlkOku’daki okuma ve yorumlama deneyiminde metne dayalı, gerekçeli ve yapıcı geri bildirim üretmeye bağlanır.",
  },
  editing: {
    summary:
      "Bu eğitim, metinden kanıt göstermeyi, kapsam sınırını ve uygulanabilir editoryal geri bildirimi birlikte ele alır.",
    method:
      "Editoryal kararlar kapsam tanımı, ilk okuma, sorun sınıflandırma, metinden kanıt, seçenek üretme ve yazarın karar hakkını koruma sırasıyla ele alınır.",
    practice:
      "Yaklaşım, İlkOku’daki eser sürümü, görev kapsamı, bağımsız değerlendirme ve kayıtlı editör raporu mantığıyla uyumludur.",
  },
};

const review =
  "Kapsam, kavram tutarlılığı, örneklerin eğitim amacına uygunluğu, profesyonel sınırlar ve kullanıcıya uygulanabilirlik İlkOku’nun yayımlanmış editoryal standartlarıyla birlikte değerlendirilir.";

const sourcing =
  "Dışarıdan doğrulanabilir bir bilgiye dayanılması gerektiğinde kaynak ile yorum birbirinden ayrılmalı; güncel, birincil veya alan açısından yetkin kaynak tercih edilmeli ve belirsizlik açıkça belirtilmelidir.";

const dateFormat = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

type EditorialNoteProps = {
  school?: keyof typeof copy;
  updatedAt?: string;
  sources?: readonly GuideSource[];
  expertTopic?: boolean;
};

/** Rehberin kim tarafından, hangi yöntemle hazırlandığını açıklayan not. */
export function EditorialNote({ school = "writing", updatedAt, sources = [], expertTopic = false }: EditorialNoteProps) {
  const { summary, method, practice } = copy[school];
  const principles = [
    { title: "İçerik yöntemi", text: method },
    { title: "Editoryal kontrol", text: review },
    { title: "Kaynak yaklaşımı", text: sourcing },
    { title: "İlkOku’ya özgü uygulama", text: practice },
  ];

  return (
    <aside className={styles.panel} aria-label="İçerik ve editoryal şeffaflık">
      <p className={styles.eyebrow}>İçerik ve editoryal şeffaflık</p>
      <h2>Hazırlayan: İlkOku</h2>
      <p className={styles.note}>
        {summary} İçerik eğitim amaçlıdır; yayınevi kabul garantisi vermez.
      </p>
      {updatedAt ? (
        <p className={styles.date}>
          Editoryal kontrol: İlkOku Editoryal Ekibi · Son içerik güncellemesi:{" "}
          <time dateTime={updatedAt}>{dateFormat.format(new Date(updatedAt))}</time>
        </p>
      ) : null}

      <div className={styles.principles}>
        {principles.map((principle) => (
          <section key={principle.title}>
            <h3>{principle.title}</h3>
            <p className={styles.note}>{principle.text}</p>
          </section>
        ))}
      </div>

      {sources.length > 0 ? (
        <section className={styles.sources}>
          <h3>Yetkili ve birincil kaynaklar</h3>
          <p>Olgusal bilgiler yayımlanmadan önce aşağıdaki güncel resmî kaynaklarla karşılaştırılmalıdır.</p>
          <ul>
            {sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a>
                <small>{source.publisher}</small>
                <p>{source.purpose}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {expertTopic ? (
        <section className={styles.expert}>
          <h3>Uzmanlık gerektiren konu</h3>
          <p>
            Bu sayfa bir yazarlık eğitimi olarak konuya yaklaşır. Hukuk, sağlık, psikoloji veya finans alanında olgusal
            iddia, yönlendirme ya da profesyonel karar içeren bölümler uzman görüşünün ve güncel yetkili kaynakların
            yerine geçmez.
          </p>
        </section>
      ) : null}

      <p className={styles.links}>
        <Link href="/editoryal-standartlar">Editoryal standartlar</Link>
        <Link href="/hakkimizda">İlkOku hakkında</Link>
      </p>
    </aside>
  );
}
