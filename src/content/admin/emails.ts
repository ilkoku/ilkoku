import type { EmailDeliveryMode, EmailDeliveryStatus } from "@/generated/prisma/client";
import type { FilterFields } from "@/lib/admin/filters";

import { labelsOf, type State } from "./labels";
import { adminPaths } from "./navigation";

/** Yöneticilere giden e-posta uyarısının bildirim türü. */
export const mailAlertEntity = "EmailOperationsAlert";

export const deliveryStatus: Record<EmailDeliveryStatus, State> = {
  sent: { label: "Gönderildi", tone: "good" },
  pending: { label: "Bekliyor", tone: "wait" },
  failed: { label: "Gitmedi", tone: "bad" },
};

export const deliveryMode: Record<EmailDeliveryMode, string> = { smtp: "Gerçek gönderim", local: "Deneme klasörü" };

export const emailsPage = {
  seoTitle: "E-postalar | Yönetim",
  eyebrow: "Sistem iletişimi",
  title: "E-postalar",
  text: "Sitenin gönderdiği doğrulama, bildirim ve davet e-postalarını tek yerden izle.",
  operations: "Gitmeyen e-postalar",
  metrics: {
    total: { label: "Toplam kayıt", text: "Tüm zamanlar" },
    sent: { label: "Bugün giden", text: "E-posta sunucusunun kabul ettiği" },
    failed: { label: "Bugün gitmeyen", text: "İncelenmesi gereken" },
    pending: { label: "Bekleyen", text: "Sonucu henüz yazılmamış" },
  },
  settings: {
    title: "Gönderim ayarları",
    mode: "Düzen",
    sender: "Gönderen",
    replyTo: "Yanıt adresi",
    server: "E-posta sunucusu",
    ready: "Bilgileri tanımlı",
    missing: "Bilgileri eksik",
    text: "E-posta sunucusunun şifresi hiçbir ekranda gösterilmez.",
  },
  test: {
    title: "Deneme e-postası",
    text: (email: string) => `Deneme e-postası yalnız kendi adresine gider: ${email}`,
    submit: "Bana deneme e-postası gönder",
    sent: "Deneme e-postası gönderildi. Gelen kutunu kontrol et.",
    kept: "Deneme düzeni açık: e-posta gönderilmedi, .posta klasörüne yazıldı.",
    failed: "Deneme e-postası gönderilemedi. Nedeni aşağıdaki listede yazıyor.",
  },
  list: { title: "Gönderim geçmişi", noun: "e-posta", empty: "Bu süzgece uyan e-posta yok." },
  noReason: "Neden kaydedilmemiş.",
  privacy: {
    title: "Neler saklanır?",
    text: "E-postaların metni, şifre bağlantıları ve davet anahtarları veritabanında tutulmaz; yalnız alıcı, konu ve sonuç saklanır.",
  },
};

export const emailFilters = {
  arama: { type: "search", label: "E-posta ara", placeholder: "Alıcı, konu veya e-posta türü" },
  durum: { type: "choice", label: "Durum", all: "Tümü", options: labelsOf(deliveryStatus) },
  duzen: { type: "choice", label: "Düzen", all: "Tümü", options: deliveryMode },
  baslangic: { type: "date", label: "Başlangıç" },
} as const satisfies FilterFields;

export const operationsPage = {
  seoTitle: "Gitmeyen e-postalar | Yönetim",
  eyebrow: "Teslim güvenliği",
  title: "Gitmeyen e-postalar",
  text: "Gitmeyen ve yarıda kalan e-postaları gör, alıcıya güvenle yeniden haber ver.",
  history: { label: "Gönderim geçmişi", href: adminPaths.emails },
  health: {
    good: { label: "Sağlıklı", tone: "good" },
    watch: { label: "İzleniyor", tone: "wait" },
    act: { label: "Müdahale gerekiyor", tone: "bad" },
  } satisfies Record<string, State>,
  metrics: {
    lastHour: { label: "Son 1 saatte gitmeyen", text: (limit: number) => `${limit} olunca yöneticiler uyarılır` },
    stalled: { label: "Yarıda kalan", text: "10 dakikadır sonucu yazılmamış" },
    unresolved: { label: "Çözülmemiş", text: "Yeniden haber verilmemiş" },
    lastAccepted: {
      label: "Son gerçek gönderim",
      text: "E-posta sunucusunun kabul ettiği an; gelen kutusuna ulaştığını göstermez",
    },
  },
  check: {
    title: "Saatlik kontrol",
    text: "Kontrol, yarıda kalan e-postaları gitmedi diye işaretler; bir saatte üç ya da daha fazla e-posta gitmediyse yöneticilere bildirim yollar.",
    never: "Henüz yapılmadı",
    last: "Son başarılı kontrol",
    attempt: "Son deneme",
    source: "Başlatan",
    sources: { hostinger: "Zamanlayıcı", cloudflare: "Zamanlayıcı", github: "Zamanlayıcı", admin: "Yönetici" } as Record<
      string,
      string
    >,
    late: "Son 90 dakikada kontrol yapılmadı. Zamanlayıcının çalıştığından emin ol ya da kontrolü şimdi başlat.",
    unscheduled: "Zamanlayıcının anahtarı (EMAIL_OPERATIONS_SECRET) tanımlı değil; saatlik kontrol dışarıdan başlatılamaz.",
    submit: "Şimdi kontrol et",
    busy: "Kontrol şu an başka bir yerden yürütülüyor.",
    done: ({ stalled, failed }: { stalled: number; failed: number }) =>
      `Kontrol tamamlandı. Son bir saatte ${failed} e-posta gitmemiş, yarıda kalan ${stalled} e-posta işaretlendi.`,
  },
  alert: {
    title: "E-posta uyarısı",
    text: ({ stalled, failed }: { stalled: number; failed: number }) =>
      `Son bir saatte ${failed} e-posta gitmedi; ${stalled} tanesi yarıda kalmıştı.`,
  },
  list: { title: "Müdahale bekleyenler", noun: "e-posta", empty: "Müdahale gerektiren e-posta yok." },
  stalledReason: "10 dakika içinde sonuçlanmadı.",
  retry: {
    submit: "Yeniden haber ver",
    confirm: "Alıcıya yeni bir e-posta gidecek",
    unconfirmed: "Yeni e-posta göndermeden önce onay kutusunu işaretle.",
    done: "Alıcıya yeniden haber verildi.",
    failed: "Yeniden haber verilemedi. E-posta sunucusunun ayarlarını kontrol et.",
    notAllowed: "Bu e-posta yeniden haber vermeye uygun değil.",
    resolved: "Bu kayıt zaten çözülmüş ya da bulunamadı.",
    fromSource: "Süreli bağlantı ya da güvenlik bilgisi taşıdığı için kendi ekranından yeniden gönderilir.",
  },
  policy: {
    title: "Yeniden haber verince ne gider?",
    text: "Eski e-posta tekrar gönderilmez. Alıcıya, ulaşmayan bildirimin konusu ve Bildirimler sayfasının bağlantısı yazılır.",
  },
};
