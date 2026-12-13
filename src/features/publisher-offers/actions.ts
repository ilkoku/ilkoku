"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import {
  emailPublisherAboutOfferDecision,
  emailWriterAboutPublisherOffer,
  OFFER_MESSAGE_MAX,
  OFFER_MESSAGE_MIN,
  respondToPublisherOffer,
  sendPublisherOffer,
  withdrawPublisherOffer,
} from "./offer-state";

export type PublisherOfferActionState = {
  message: string;
  status: "idle" | "error" | "success";
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function fail(message: string): PublisherOfferActionState {
  return { message, status: "error" };
}

function refresh(workId?: string) {
  revalidatePath("/yayinevleri");
  revalidatePath("/yazar");
  revalidatePath("/yayinevi");
  if (workId) revalidatePath(`/yayinevi/kesfet/eserler/${workId}/pasaport`);
}

export async function sendPublisherOfferAction(
  _state: PublisherOfferActionState,
  formData: FormData,
): Promise<PublisherOfferActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("Bu işlem için giriş yapmalısınız.");

  const workId = text(formData, "workId");
  if (!uuidPattern.test(workId)) return fail("Eser bulunamadı.");

  const result = await sendPublisherOffer({
    message: text(formData, "message"),
    userId: user.id,
    workId,
  });

  switch (result.status) {
    case "sent":
      await emailWriterAboutPublisherOffer(result.submissionId);
      refresh(workId);
      return { message: "Teklifiniz yazara gönderildi.", status: "success" };
    case "invalid_message":
      return fail(`Teklif mesajı ${OFFER_MESSAGE_MIN}–${OFFER_MESSAGE_MAX} karakter olmalı.`);
    case "already_open":
      return fail("Bu eser için yayınevinizin açık bir teklifi veya süreci zaten var.");
    case "work_not_found":
      return fail("Bu esere teklif gönderilemiyor: eser yayında değil ya da yazarı aktif değil.");
    default:
      return fail("Teklif göndermek için yayınevinde karar yetkiniz olmalı.");
  }
}

export async function withdrawPublisherOfferAction(
  _state: PublisherOfferActionState,
  formData: FormData,
): Promise<PublisherOfferActionState> {
  const user = await getCurrentUser();
  if (!user) return fail("Bu işlem için giriş yapmalısınız.");

  const submissionId = text(formData, "submissionId");
  if (!uuidPattern.test(submissionId)) return fail("Teklif bulunamadı.");

  const result = await withdrawPublisherOffer({ submissionId, userId: user.id });

  if (result.status !== "withdrawn") {
    return fail(
      result.status === "forbidden"
        ? "Teklifi geri çekmek için yayınevinde karar yetkiniz olmalı."
        : "Teklif artık beklemede değil; yazar yanıt vermiş olabilir.",
    );
  }

  refresh(text(formData, "workId") || undefined);
  return { message: "Teklif geri çekildi.", status: "success" };
}

/** Yazarın teklif yanıtı; sonucu /yayinevleri sayfasında mesaj olarak gösterilir. */
export async function respondToPublisherOfferAction(formData: FormData) {
  const user = await getCurrentUser();

  if (!user || user.role !== "writer") {
    redirect("/giris?sonraki=/yayinevleri");
  }

  const submissionId = text(formData, "submissionId");
  const decision = text(formData, "decision");

  if (!uuidPattern.test(submissionId) || (decision !== "accepted" && decision !== "rejected")) {
    redirect("/yayinevleri?teklif=gecersiz#teklifler");
  }

  const result = await respondToPublisherOffer({ authorId: user.id, decision, submissionId });
  if (result.status === decision) {
    await emailPublisherAboutOfferDecision({ decision, submissionId });
  }
  refresh();

  const outcome =
    result.status === "accepted"
      ? "kabul-edildi"
      : result.status === "rejected"
        ? "reddedildi"
        : "beklemede-degil";

  redirect(`/yayinevleri?teklif=${outcome}#teklifler`);
}
