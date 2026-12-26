import type { EmailPreference } from "@/content/account";

/**
 * Sitenin gönderdiği e-postalar. `canRetry`: ulaşmayınca "Bildirimlerini aç" diye yeniden haber
 * verilebilir. Tek kullanımlık bağlantı taşıyanlar yalnız kendi ekranlarından yeniden istenir.
 * `preference`: üye bu e-postayı Hesabım'dan kapatabilir.
 */
const templates: Record<string, { label: string; canRetry?: true; preference?: EmailPreference }> = {
  admin_test_email: { label: "Deneme e-postası" },
  email_delivery_recovery_notice: { label: "Yeniden haber verme" },
  email_verification: { label: "E-posta doğrulama" },
  password_reset: { label: "Şifre yenileme" },
  account_closed: { label: "Hesap kapatıldı" },
  account_closed_by_admin: { label: "Hesap yönetimce kapatıldı" },
  account_reopened: { label: "Hesap yeniden açıldı" },
  account_suspended: { label: "Hesap askıya alındı" },
  publishing_contract_sent: { label: "Yayın sözleşmesi geldi", canRetry: true, preference: "publisherWorkflowEmail" },
  seller_approved: { label: "Satıcı onayı verildi", canRetry: true },
  seller_rejected: { label: "Satış yetkisi reddedildi", canRetry: true },
  seller_revoked: { label: "Satıcı yetkisi kaldırıldı", canRetry: true },
  content_access_granted: { label: "İçerik yetkisi verildi", canRetry: true },
  password_changed: { label: "Şifre değişti uyarısı" },
  new_device_login: { label: "Yeni cihaz uyarısı" },
  external_editor_invitation: { label: "Dış editör daveti" },
  publisher_team_invitation: { label: "Yayınevi ekip daveti" },
  publisher_discovery_share_email: { label: "Yayınevi keşif paylaşımı" },
  author_editor_request_received: { label: "İnceleme talebi alındı", canRetry: true, preference: "editorWorkflowEmail" },
  author_editor_claimed: { label: "Editör incelemeyi aldı", canRetry: true, preference: "editorWorkflowEmail" },
  author_editor_first_completed: { label: "İlk inceleme tamamlandı", canRetry: true, preference: "editorWorkflowEmail" },
  author_editor_completed: { label: "İnceleme tamamlandı", canRetry: true, preference: "editorWorkflowEmail" },
  author_second_editor_assigned: { label: "Esere ikinci editör atandı", canRetry: true, preference: "editorWorkflowEmail" },
  author_second_editor_started: {
    label: "İkinci editör incelemeye başladı",
    canRetry: true,
    preference: "editorWorkflowEmail",
  },
  first_editor_second_review_started: {
    label: "İkinci inceleme başladı",
    canRetry: true,
    preference: "editorWorkflowEmail",
  },
  first_editor_second_review_completed: {
    label: "İkinci inceleme tamamlandı",
    canRetry: true,
    preference: "editorWorkflowEmail",
  },
  second_editor_assignment: { label: "İkinci editör ataması", canRetry: true, preference: "editorWorkflowEmail" },
  editor_invitation_accepted: { label: "Editör daveti kabul edildi", canRetry: true, preference: "editorWorkflowEmail" },
  editor_work_recommendation: { label: "Editör önerisi", canRetry: true, preference: "editorWorkflowEmail" },
  author_publisher_work_liked: { label: "Yayınevi eseri beğendi", canRetry: true, preference: "socialEmail" },
  author_publisher_work_favorited: { label: "Yayınevi eseri favoriledi", canRetry: true, preference: "socialEmail" },
  author_publisher_author_liked: { label: "Yayınevi yazarı beğendi", canRetry: true, preference: "socialEmail" },
  author_publisher_author_favorited: { label: "Yayınevi yazarı favoriledi", canRetry: true, preference: "socialEmail" },
  author_publisher_followed: { label: "Yayınevi yazarı takip etti", canRetry: true, preference: "socialEmail" },
  publisher_followed_author_published: {
    label: "Takip edilen yazar yayımladı",
    canRetry: true,
    preference: "followedContentEmail",
  },
  publisher_offer_received: { label: "Yayınevi teklifi", canRetry: true, preference: "publisherWorkflowEmail" },
  publisher_offer_accepted: { label: "Teklif kabul edildi", canRetry: true, preference: "publisherWorkflowEmail" },
  publisher_offer_rejected: { label: "Teklif reddedildi", canRetry: true, preference: "publisherWorkflowEmail" },
  publisher_submission_reviewing: { label: "Başvuru inceleniyor", canRetry: true, preference: "publisherWorkflowEmail" },
  publisher_submission_accepted: { label: "Başvuru kabul edildi", canRetry: true, preference: "publisherWorkflowEmail" },
  publisher_submission_rejected: { label: "Başvuru reddedildi", canRetry: true, preference: "publisherWorkflowEmail" },
  role_request_approved: { label: "Rol başvurusu onaylandı", canRetry: true },
  role_request_rejected: { label: "Rol başvurusu reddedildi", canRetry: true },
  role_request_changes_requested: { label: "Rol başvurusunda düzeltme istendi", canRetry: true },
  publisher_team_invitation_accepted: {
    label: "Ekip daveti kabul edildi",
    canRetry: true,
    preference: "publisherWorkflowEmail",
  },
  reader_comment_reply: { label: "Yoruma yanıt", canRetry: true, preference: "socialEmail" },
  reader_favorite_work_new_chapter: {
    label: "Favori eserde yeni bölüm",
    canRetry: true,
    preference: "followedContentEmail",
  },
  writer_new_reader_comment: { label: "Yeni okur yorumu", canRetry: true, preference: "socialEmail" },
  reader_order_completed: { label: "Sipariş tamamlandı", canRetry: true },
  reader_order_cancelled: { label: "Sipariş iptal edildi", canRetry: true },
  reader_order_refunded: { label: "Sipariş iade edildi", canRetry: true },
  reader_order_rejected: { label: "İade talebi reddedildi", canRetry: true },
  site_contact_notification: { label: "İletişim formu mesajı" },
  writer_daily_summary: { label: "Günlük yazar özeti", preference: "dailySummaryEmail" },
  weekly_discovery_summary: { label: "Haftalık özet", preference: "weeklySummaryEmail" },
  publishing_contract_accepted: { label: "Yayın sözleşmesi kabul edildi", canRetry: true, preference: "publisherWorkflowEmail" },
  publishing_contract_rejected: { label: "Yayın sözleşmesi reddedildi", canRetry: true, preference: "publisherWorkflowEmail" },
  publisher_editor_report_ready: { label: "Yayınevine editör raporu hazır", canRetry: true, preference: "publisherWorkflowEmail" },
  user_contract_sent: { label: "Yeni sözleşme", canRetry: true },
  user_contract_reminder: { label: "Sözleşme hatırlatması", canRetry: true },
};

/** Eski kayıtlardaki, artık gönderilmeyen şablonlar koduyla görünür. */
export const templateLabel = (template: string) => templates[template]?.label ?? template;
export const templatePreference = (template: string) => templates[template]?.preference;
export const canRetryTemplate = (template: string) => templates[template]?.canRetry === true;

/** Adı aranan metni içeren şablonlar; yönetici kodu değil gördüğü adı arar. */
export const templatesNamed = (search: string) => {
  const wanted = search.toLocaleLowerCase("tr");
  return Object.keys(templates).filter((template) => templates[template].label.toLocaleLowerCase("tr").includes(wanted));
};
