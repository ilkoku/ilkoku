import "server-only";

import { orderPath } from "@/lib/commerce/paths";
import { dateTime } from "@/lib/format";

import { appUrl, sendLetter, type Letter, type Recipient } from "./letter";

const linkWith = (path: string, token: string) => `${appUrl}${path}?token=${encodeURIComponent(token)}`;

const secureAccount = { label: "Hesabımı güvene al", url: `${appUrl}/sifremi-unuttum` };

export const sendVerificationMail = (to: Recipient, token: string) =>
  sendLetter(to, {
    template: "email_verification",
    subject: "İlkOku e-posta doğrulaması",
    title: "E-posta adresinizi doğrulayın",
    paragraphs: ["İlkOku hesabınızı doğrulamak için aşağıdaki bağlantıyı kullanın."],
    action: { label: "E-posta adresimi doğrula", url: linkWith("/auth/confirm", token) },
    closing: "Bu bağlantı 24 saat geçerlidir.",
  });

export const sendPasswordResetMail = (to: Recipient, token: string) =>
  sendLetter(to, {
    template: "password_reset",
    subject: "İlkOku şifre yenileme bağlantısı",
    title: "Şifrenizi yenileyin",
    paragraphs: ["İlkOku şifrenizi yenilemek için aşağıdaki bağlantıyı kullanın."],
    action: { label: "Şifremi yenile", url: linkWith("/sifre-yenile", token) },
    closing: "Bu bağlantı 1 saat geçerlidir.",
  });

export const sendPasswordChangedMail = (to: Recipient, at: Date) =>
  sendLetter(to, {
    template: "password_changed",
    subject: "Güvenlik bildirimi: İlkOku şifreniz değiştirildi",
    title: "İlkOku şifreniz değiştirildi",
    paragraphs: [
      `Hesap şifreniz ${dateTime(at)} tarihinde değiştirildi. Diğer açık oturumlar güvenlik amacıyla kapatıldı.`,
      "Bu işlemi siz yaptıysanız başka bir şey yapmanız gerekmez. Siz yapmadıysanız hemen yeni bir şifre oluşturun:",
    ],
    action: secureAccount,
  });

export const sendAccountClosedMail = (to: Recipient, at: Date) =>
  sendLetter(to, {
    template: "account_closed",
    subject: "İlkOku hesabınız kapatıldı",
    title: "Hesabınız kapatıldı",
    paragraphs: [
      `Hesabınız isteğinizle ${dateTime(at)} tarihinde kapatıldı ve bütün oturumları sonlandırıldı.`,
      "Bu işlemi siz yapmadıysanız ya da hesabınızı yeniden açtırmak istiyorsanız destek@ilkoku.com adresine yazın.",
    ],
    action: { label: "Bize ulaşın", url: `${appUrl}/iletisim` },
  });

/** Hesabı yönetici kapattığında ya da askıya aldığında. */
export const accountStoppedLetter = (isClosed: boolean): Letter => {
  const title = isClosed ? "Hesabınız kapatıldı" : "Hesabınız askıya alındı";
  return {
    template: isClosed ? "account_closed_by_admin" : "account_suspended",
    subject: `İlkOku ${title.toLocaleLowerCase("tr-TR")}`,
    title,
    paragraphs: [
      `${title.replace("Hesabınız", "İlkOku hesabınız yönetim tarafından")}. Açık oturumlarınız sonlandırıldı; giriş yapamazsınız.`,
      "Nedenini öğrenmek ya da itiraz etmek için destek@ilkoku.com adresine yazın.",
    ],
    action: { label: "Bize ulaşın", url: `${appUrl}/iletisim` },
  };
};

/** Kapalı ya da askıdaki hesap yönetici tarafından yeniden açıldığında. */
export const accountReopenedLetter: Letter = {
  template: "account_reopened",
  subject: "İlkOku hesabınız yeniden açıldı",
  title: "Hesabınız yeniden açıldı",
  paragraphs: ["İlkOku hesabınız yeniden açıldı. E-posta adresiniz ve şifrenizle giriş yapabilirsiniz."],
  action: { label: "Giriş yap", url: `${appUrl}/giris` },
};

export const sendNewDeviceMail = (to: Recipient, login: { at: Date; device: string; ip: string | null }) =>
  sendLetter(to, {
    template: "new_device_login",
    subject: "Güvenlik bildirimi: Yeni bir cihazdan giriş yapıldı",
    title: "Yeni bir cihazdan giriş yapıldı",
    paragraphs: [
      "İlkOku hesabınıza yeni veya daha önce tanınmayan bir cihazdan giriş yapıldı.",
      `Cihaz: ${login.device}`,
      `İşlem zamanı: ${dateTime(login.at)}`,
      `IP adresi: ${login.ip ?? "Belirlenemedi"}`,
      "Bu giriş size aitse bir şey yapmanız gerekmez. Size ait değilse hemen şifrenizi değiştirin:",
    ],
    action: secureAccount,
  });

export const sendNewCommentMail = (to: Recipient, workTitle: string) =>
  sendLetter(to, {
    template: "writer_new_reader_comment",
    subject: `Eserinize yeni okur yorumu: ${workTitle}`,
    title: "Eserinize yeni okur yorumu",
    paragraphs: [`${workTitle} eserine yeni bir okur yorumu geldi.`],
    action: { label: "Yorumları görüntüle ve yanıtla", url: `${appUrl}/yorumlarim` },
  });

/** Okurun yorumuna yanıt geldiğinde; yanıtı yazar ya da başka bir okur yazmıştır. */
export function sendReplyMail(to: Recipient, reply: { workTitle: string; path: string; from: "author" | "reader" }) {
  const title = reply.from === "author" ? "Yazar yorumunuza yanıt verdi" : "Bir okur yorumunuza yanıt verdi";
  return sendLetter(to, {
    template: "reader_comment_reply",
    subject: `${title}: ${reply.workTitle}`,
    title,
    paragraphs: [`${reply.workTitle} eserindeki yorumunuza ${reply.from === "author" ? "yazar" : "bir okur"} yanıt verdi.`],
    action: { label: "Yanıtı oku", url: appUrl + reply.path },
  });
}

export const sendOrderMail = (to: Recipient, order: { orderNo: string; work: string; total: string; at: Date }) =>
  sendLetter(to, {
    template: "reader_order_completed",
    subject: `Siparişiniz tamamlandı: ${order.work}`,
    title: "Eser kütüphanenize eklendi",
    paragraphs: [
      `${order.work} eserinin bütün bölümlerini okuyabilirsiniz.`,
      `Sipariş no: ${order.orderNo}`,
      `Tutar: ${order.total}`,
      `Tarih: ${dateTime(order.at)}`,
    ],
    action: { label: "Siparişi görüntüle", url: `${appUrl}${orderPath(order.orderNo)}` },
    closing: "Bu e-posta fatura değildir.",
  });

export const sendReviewRequestMail = (to: Recipient, workTitle: string) =>
  sendLetter(to, {
    template: "author_editor_request_received",
    subject: `Editör inceleme talebi alındı: ${workTitle}`,
    title: "Editör inceleme talebiniz alındı",
    paragraphs: [
      `${workTitle} için profesyonel editör inceleme talebiniz genel editör havuzuna alındı.`,
      "Bir editör görevi aldığında ayrıca bilgilendirileceksiniz.",
    ],
    action: { label: "Eserlerimi aç", url: `${appUrl}/eserlerim` },
  });

export const sendNewChapterMail = (to: Recipient, chapter: { workTitle: string; title: string; path: string }) =>
  sendLetter(to, {
    template: "reader_favorite_work_new_chapter",
    subject: `Yeni bölüm: ${chapter.workTitle}`,
    title: "Favorinizdeki esere yeni bölüm eklendi",
    paragraphs: [`${chapter.workTitle} favori eserinizin ${chapter.title} bölümü yayımlandı.`],
    action: { label: "Yeni bölümü oku", url: appUrl + chapter.path },
  });

export const sendNewWorkMail = (to: Recipient, work: { authorName: string; title: string; path: string }) =>
  sendLetter(to, {
    template: "publisher_followed_author_published",
    subject: `Yeni eser: ${work.title}`,
    title: "Favori yazarınız yeni eser yayımladı",
    paragraphs: [`${work.authorName}, ${work.title} adlı yeni eserini yayımladı.`],
    action: { label: "Eseri görüntüle", url: appUrl + work.path },
  });

/** Yazar yayın sözleşmesini yanıtlayınca teklifi gönderen kişiye. */
export const sendContractAnswerMail = (to: Recipient, contract: { id: string; workTitle: string; isAccepted: boolean }) =>
  sendLetter(to, {
    template: contract.isAccepted ? "publishing_contract_accepted" : "publishing_contract_rejected",
    subject: `Sözleşme koşulları ${contract.isAccepted ? "kabul edildi" : "reddedildi"}: ${contract.workTitle}`,
    title: contract.isAccepted ? "Yazar sözleşme koşullarını kabul etti" : "Yazar sözleşme koşullarını reddetti",
    paragraphs: [
      contract.isAccepted
        ? `"${contract.workTitle}" eserinin yazarı sözleşme koşullarını kabul etti. Yayın planı adımına geçebilirsiniz.`
        : `"${contract.workTitle}" eserinin yazarı sözleşme koşullarını reddetti. Gerekçesini eserin sürecinde okuyabilirsiniz.`,
    ],
    action: { label: "Süreci görüntüle", url: `${appUrl}/yayinevi/basvurular/${contract.id}` },
  });

export const sendOfferDecisionMail = (to: Recipient, offer: { id: string; workTitle: string; isAccepted: boolean }) =>
  sendLetter(to, {
    template: offer.isAccepted ? "publisher_offer_accepted" : "publisher_offer_rejected",
    subject: `Teklifiniz ${offer.isAccepted ? "kabul edildi" : "reddedildi"}: ${offer.workTitle}`,
    title: offer.isAccepted ? "Teklifiniz kabul edildi" : "Teklifiniz reddedildi",
    paragraphs: [
      offer.isAccepted
        ? `"${offer.workTitle}" eserinin yazarı teklifinizi kabul etti. Sözleşme ve yayın planı adımlarına geçebilirsiniz.`
        : `"${offer.workTitle}" eserinin yazarı teklifinizi reddetti.`,
    ],
    action: { label: "Teklifi görüntüle", url: `${appUrl}/yayinevi/basvurular/${offer.id}` },
  });
