import Link from "next/link";

import { AccountForm } from "@/components/account/AccountForm";
import { TextArea } from "@/components/account/Field";
import night from "@/components/account/night.module.css";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { offerPanel as texts, publisherPaths } from "@/content/publisher";
import { sendOfferAction, withdrawOfferAction } from "@/server/publisher/actions";
import type { LatestOffer } from "@/server/publisher/offers";

import styles from "./publisher.module.css";

type OfferPanelProps = { workId: string; title: string; offer: LatestOffer | null };

/** Yazara yayın teklifi gönderir; açık teklif varken durumunu gösterir. */
export function OfferPanel({ workId, title, offer }: OfferPanelProps) {
  const isClosed = !offer || offer.status === "rejected" || offer.status === "withdrawn";

  return (
    <section id="teklif" className={styles.notice}>
      <div>
        <p className={night.eyebrow}>{texts.eyebrow}</p>
        <h2>{texts.title(title)}</h2>
        {offer ? <p>{texts.states[offer.status]}</p> : null}
      </div>
      <div>
        {isClosed ? (
          <AccountForm action={sendOfferAction.bind(null, workId)} submit={texts.submit}>
            <TextArea
              label={texts.label}
              hint={texts.hint}
              name="message"
              placeholder={texts.placeholder}
              minLength={20}
              maxLength={4000}
              required
            />
          </AccountForm>
        ) : null}
        {offer?.status === "pending" ? (
          <ActionButton
            label={texts.withdraw}
            className={desk.outline}
            question={texts.withdrawQuestion}
            action={withdrawOfferAction.bind(null, offer.id)}
          />
        ) : null}
        {offer && !isClosed ? (
          <Link className={desk.outline} href={`${publisherPaths.submissions}/${offer.id}`}>
            {texts.process}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
