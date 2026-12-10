"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import {
  sendPublisherOfferAction,
  withdrawPublisherOfferAction,
  type PublisherOfferActionState,
} from "../actions";

const initialState: PublisherOfferActionState = { message: "", status: "idle" };

const statusLabel: Record<string, string> = {
  accepted: "Yazar teklifinizi kabul etti",
  pending: "Teklifiniz yazarın yanıtını bekliyor",
  rejected: "Yazar teklifinizi reddetti",
  reviewing: "Süreç devam ediyor",
  withdrawn: "Teklifinizi geri çektiniz",
};

export function PublisherOfferPanel({
  latestOffer,
  workId,
  workTitle,
}: {
  latestOffer: { id: string; status: string } | null;
  workId: string;
  workTitle: string;
}) {
  const [sendState, sendAction, sending] = useActionState(
    sendPublisherOfferAction,
    initialState,
  );
  const [withdrawState, withdrawAction, withdrawing] = useActionState(
    withdrawPublisherOfferAction,
    initialState,
  );

  const canSend =
    !latestOffer ||
    latestOffer.status === "rejected" ||
    latestOffer.status === "withdrawn";

  return (
    <section
      aria-label="Yayın teklifi"
      className="publisher-passport-access"
      id="yayin-teklifi"
    >
      <div>
        <span>Yayın teklifi</span>
        <strong>
          {latestOffer ? statusLabel[latestOffer.status] ?? latestOffer.status : `“${workTitle}” için yazara teklif gönder`}
        </strong>
      </div>

      {latestOffer?.status === "accepted" ? (
        <p>
          Sözleşme taslağı ve yayın planı adımlarına{" "}
          <a href={`/yayinevi/basvurular/${latestOffer.id}`}>süreç sayfasından</a>{" "}
          geçebilirsiniz.
        </p>
      ) : null}

      {latestOffer?.status === "pending" ? (
        <form action={withdrawAction}>
          <input name="submissionId" type="hidden" value={latestOffer.id} />
          <input name="workId" type="hidden" value={workId} />
          <Button loading={withdrawing} type="submit" variant="ghost">
            Teklifi Geri Çek
          </Button>
        </form>
      ) : null}

      {canSend && sendState.status !== "success" ? (
        <form action={sendAction}>
          <input name="workId" type="hidden" value={workId} />
          <Field
            control="textarea"
            label="Teklif mesajı"
            maxLength={4000}
            minLength={20}
            name="message"
            placeholder="Eserle neden ilgilendiğinizi ve önerdiğiniz yayın sürecini kısaca anlatın."
            required
            rows={5}
          />
          <small>
            Yazar teklifi kabul ederse sözleşme ve yayın planı adımları açılır.
            Kabul etmeden önce yazarın iletişim bilgileri paylaşılmaz.
          </small>
          <Button loading={sending} type="submit">
            Teklif Gönder
          </Button>
        </form>
      ) : null}

      {[sendState, withdrawState]
        .filter((state) => state.message)
        .map((state) => (
          <p
            key={`${state.status}-${state.message}`}
            role={state.status === "error" ? "alert" : "status"}
          >
            {state.message}
          </p>
        ))}
    </section>
  );
}
