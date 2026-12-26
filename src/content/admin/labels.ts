import type { Tone } from "@/components/admin/Panel";
import { workStatus } from "@/content/writer";
import type {
  AuditAction,
  ChapterStatus,
  CommentStatus,
  EditorAssignmentStatus,
  EditorReviewStage,
  PublisherApplicationStatus,
  PublisherSubmissionStatus,
  ReadingAccessRisk,
  ReadingDeviceClass,
  UserStatus,
  WorkStatus,
  WorkVisibility,
} from "@/generated/prisma/client";
import type { ReviewStatus } from "@/lib/reader/types";
import type { RequestState } from "@/lib/role-request";

export type State = { label: string; tone: Tone };

export const userStatus: Record<UserStatus, State> = {
  active: { label: "Aktif", tone: "good" },
  suspended: { label: "Askıda", tone: "wait" },
  disabled: { label: "Kapalı", tone: "bad" },
};

export const workTone: Record<WorkStatus, Tone> = { draft: "plain", in_review: "wait", published: "good", archived: "bad" };

export const visibility: Record<WorkVisibility, string> = {
  private: "Özel",
  unlisted: "Bağlantıyla açık",
  public: "Herkese açık",
};

export const reviewStatus: Record<ReviewStatus, string> = {
  not_requested: "Talep edilmedi",
  requested: "Editör bekleniyor",
  in_progress: "İncelemede",
  awaiting_second_editor: "İkinci editör bekleniyor",
  second_in_progress: "İkinci inceleme sürüyor",
  completed: "Tamamlandı",
};

export const assignmentStatus: Record<EditorAssignmentStatus, string> = {
  waiting: "Bekliyor",
  assigned: "Atandı",
  in_progress: "Devam ediyor",
  completed: "Tamamlandı",
  cancelled: "Kapandı",
  expired: "Süresi doldu",
};

export const chapterStatus: Record<ChapterStatus, string> = {
  draft: "Taslak",
  published: "Yayımlandı",
  archived: "Arşivlendi",
};

export const commentStatus: Record<CommentStatus, State> = {
  visible: { label: "Görünür", tone: "good" },
  reported: { label: "Bildirildi", tone: "wait" },
  hidden: { label: "Gizli", tone: "bad" },
};

export const labelsOf = <Key extends string>(states: Record<Key, State>) =>
  Object.fromEntries(Object.entries<State>(states).map(([key, { label }]) => [key, label])) as Record<Key, string>;

export const workStatusOptions: Record<WorkStatus, string> = workStatus;

export const auditActions: Record<AuditAction, string> = {
  login: "Oturum açıldı",
  logout: "Oturum kapatıldı",
  register: "Kullanıcı kaydoldu",
  email_verified: "E-posta doğrulandı",
  password_changed: "Şifre değiştirildi",
  password_reset_requested: "Şifre sıfırlama istendi",
  profile_updated: "Profil güncellendi",
  user_status_changed: "Kullanıcı durumu değiştirildi",
  role_requested: "Rol başvurusu oluşturuldu",
  role_request_reviewed: "Rol başvurusu sonuçlandırıldı",
  work_created: "Eser oluşturuldu",
  work_published: "Eser yayımlandı",
  work_status_changed: "Eser durumu değiştirildi",
  ownership_stamp_created: "Eser sahiplik kaydı oluşturuldu",
  comment_status_changed: "Yorum durumu değiştirildi",
  reading_access_flagged: "Olağandışı okuma erişimi işaretlendi",
  publisher_status_changed: "Yayınevi durumu değiştirildi",
  publisher_permission_requested: "Yayınevi yetkisi istendi",
  publisher_permission_reviewed: "Yayınevi yetki isteği sonuçlandırıldı",
  publisher_work_liked: "Yayınevi eseri beğendi",
  publisher_author_liked: "Yayınevi yazarı beğendi",
  publisher_work_favorited: "Yayınevi eseri favoriledi",
  publisher_author_favorited: "Yayınevi yazarı favoriledi",
  publisher_author_followed: "Yayınevi yazarı takip etti",
  publisher_discovery_shared: "Yayınevi keşif kaydını paylaştı",
  email_test_sent: "Yönetici deneme e-postası gönderdi",
  admin_role_view_changed: "Yönetici rol görünümünü değiştirdi",
};

/** Aynı işlem türünü ayrıntılandıran kaynaklar; kayıtta varsa işlem adının yerine geçer. */
export const auditSources: Record<string, string> = {
  member_report: "Üye bir yorumu bildirdi",
  publishing_contract: "Yayın sözleşmesi ilerledi",
  publisher_submission_file_uploaded: "Yayınevi sürece dosya ekledi",
  publisher_submission_file_removed: "Yayınevi süreçten dosya kaldırdı",
  admin_email_retry: "Yönetici, ulaşmayan bildirimi yeniden haber verdi",
  admin_archive_center: "Yönetici kaydı arşivden geri aldı",
  admin_deletion_center: "Yönetici kaydı sildi ya da arşivledi",
  work_archived_cleanup: "Arşivlenen eserin açık işleri kapatıldı",
  admin_review_assigned_editor: "Yönetici eseri editöre atadı",
  admin_review_returned_to_pool: "Yönetici inceleme görevini havuza döndürdü",
  admin_user_role_changed: "Yönetici kullanıcı rolünü değiştirdi",
  member_closed_account: "Üye kendi hesabını kapattı",
  admin_order_cancelled: "Yönetici siparişi iptal etti",
  admin_order_refunded: "Yönetici siparişi iade etti",
  admin_order_rejected: "Yönetici iade talebini reddetti",
  member_own_comment: "Üye kendi yorumunu sildi",
  admin_user_status_changed: "Yönetici kullanıcı durumunu değiştirdi",
  commerce_seller_draft_created: "Satıcı kaydı taslağı açıldı",
  commerce_seller_identity_verified: "Satıcının kimliği doğrulandı",
  commerce_seller_identity_rejected: "Satıcı kaydı reddedildi",
  commerce_sales_authorization_rejected: "Satış yetkisi reddedildi",
  admin_template_deleted: "Yönetici taslak şablonu sildi",
  content_notice_saved: "Duyuru kaydedildi",
  content_notice_archived: "Duyuru kaldırıldı",
  content_notice_deleted: "Duyuru silindi",
  content_redirect_saved: "Yönlendirme kaydedildi",
  content_redirect_removed: "Yönlendirme kaldırıldı",
  content_access_granted: "Üyeye içerik yetkisi verildi",
  content_access_revoked: "Üyenin içerik yetkisi kaldırıldı",
  content_settings_saved: "Çerez ve ölçüm ayarları değişti",
  content_text_published: "Site metni yayınlandı",
  content_page_unpublished: "Ek sayfa yayından kaldırıldı",
  content_page_deleted: "Ek sayfa silindi",
  self_declared_birth_date: "Üye doğum tarihini bildirdi",
  commerce_sales_rights_draft_created: "Eser için satış yetkisi taslağı açıldı",
  commerce_sales_authorization_approved: "Satış yetkisi onaylandı",
  commerce_seller_assignment_revoked: "Satıcı yetkisi kaldırıldı",
  editor_first_review_claimed: "Editör ilk incelemeyi aldı",
  editor_first_review_completed: "Editör ilk incelemeyi tamamladı",
  editor_first_review_completed_for_second: "İlk inceleme bitti, ikinci editör istendi",
  editor_first_review_released: "Editör ilk incelemeyi havuza bıraktı",
  editor_second_review_assigned_specific: "İkinci inceleme belirli bir editöre verildi",
  editor_second_review_claimed: "Editör ikinci incelemeyi aldı",
  editor_second_review_completed: "Editör ikinci incelemeyi tamamladı",
  editor_second_review_opened_pool: "İkinci inceleme havuza açıldı",
  editor_second_review_released: "Editör ikinci incelemeyi havuza bıraktı",
  external_second_editor_invited: "İkinci inceleme için dışarıdan editör davet edildi",
  external_second_editor_invite_accepted: "Davetli ikinci editör görevi kabul etti",
  publisher_contract_created: "Yayın sözleşmesi oluşturuldu",
  publisher_contract_sent: "Yayın sözleşmesi yazara gönderildi",
  publisher_contract_updated: "Yayın sözleşmesi yeni sürüme taşındı",
  publisher_editor_request_auto_cancelled_ineligible: "Yayınevi editör talebi kendiliğinden kapandı",
  publisher_editor_request_cancelled: "Yayınevi editör talebini iptal etti",
  publisher_editor_request_claimed: "Yayınevinin editör görevi alındı",
  publisher_editor_request_completed: "Yayınevi için editör incelemesi tamamlandı",
  publisher_editor_request_created: "Yayınevi editör talebi açtı",
  publisher_invitation_cancelled: "Yayınevi ekip davetini iptal etti",
  publisher_invitation_created: "Yayınevi ekip daveti gönderdi",
  publisher_member_updated: "Yayınevi ekip üyesini güncelledi",
  publisher_publication_plan_created: "Yayın planı oluşturuldu",
  publisher_publication_plan_updated: "Yayın planı güncellendi",
  publisher_submission_created: "Yayınevine eser gönderildi",
  publisher_submission_decision_updated: "Yayınevi başvuru kararını güncelledi",
  publisher_submission_file_downloaded: "Yayınevi başvuru dosyasını indirdi",
  publisher_submission_internal_note_added: "Yayınevi iç not ekledi",
  publisher_submission_withdrawn: "Yayınevi başvurusu geri çekildi",
  writer_commerce_sale_document_chosen: "Yazar satış belgesini seçti",
  publisher_application_resubmitted: "Yayınevi adayı kurumsal bilgilerini yeniden gönderdi",
  self_service_role_changed: "Üye rolünü değiştirdi",
  writer_commerce_publication_confirmed: "Yazar yayın modelini son onayla yürürlüğe aldı",
  writer_commerce_sale_model_saved: "Yazar yayın modelini değiştirdi",
  writer_invoice_status_self_declaration: "Yazar fatura durumunu bildirdi",
  writer_editor_request_withdrawn: "Yazar inceleme talebini geri çekti",
};

export const requestTone = {
  pending: "wait",
  correction: "calm",
  approved: "good",
  rejected: "bad",
  cancelled: "plain",
} as const satisfies Record<RequestState, Tone>;

export const submissionTone: Record<PublisherSubmissionStatus, Tone> = {
  pending: "wait",
  reviewing: "wait",
  accepted: "good",
  rejected: "bad",
  withdrawn: "plain",
};

export const applicationStatus: Record<PublisherApplicationStatus, State> = {
  draft: { label: "Taslak", tone: "plain" },
  submitted: { label: "Doğrulama bekliyor", tone: "wait" },
  changes_requested: { label: "Düzeltme istendi", tone: "wait" },
  approved: { label: "Doğrulandı", tone: "good" },
  rejected: { label: "Reddedildi", tone: "bad" },
};

export const accessRisk: Record<ReadingAccessRisk, State> = {
  normal: { label: "Normal", tone: "good" },
  watch: { label: "İncelenecek", tone: "wait" },
};

export const deviceClass: Record<ReadingDeviceClass, string> = {
  desktop: "Masaüstü",
  mobile: "Mobil",
  tablet: "Tablet",
  bot: "Otomasyon",
  unknown: "Bilinmiyor",
};

export const reviewStage: Record<EditorReviewStage, string> = { first: "Birinci inceleme", second: "İkinci inceleme" };
