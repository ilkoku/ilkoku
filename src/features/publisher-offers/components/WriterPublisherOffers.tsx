import "../publisher-offers.css";
import { respondToPublisherOfferAction } from "../actions";
import { listWriterPublisherOffers } from "../offer-state";

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeZone: "Europe/Istanbul",
});

const closedLabel: Record<string, string> = {
  rejected: "Reddettin",
  withdrawn: "Yayınevi geri çekti",
};

/** Yazarın /yayinevleri sayfasındaki yayınevi teklifleri. */
export async function WriterPublisherOffers({ authorId }: { authorId: string }) {
  const offers = await listWriterPublisherOffers(authorId);

  if (offers.length === 0) return null;

  return (
    <section aria-label="Yayınevi teklifleri" className="card writer-publisher-offers" id="teklifler">
      <h2>Yayınevi teklifleri</h2>
      <p>
        Yayınevleri eserlerini keşif alanında bulup teklif gönderebilir. Kabul
        edersen süreç aşağıdaki yayınevi süreçlerine taşınır.
      </p>
      <ul>
        {offers.map((offer) => (
          <li id={`teklif-${offer.id}`} key={offer.id}>
            <strong>
              {offer.publisher.companyName} · “{offer.work.title}”
            </strong>
            <small>{dateFormat.format(offer.submittedAt)}</small>
            <p>{offer.coverLetter}</p>
            {offer.status === "pending" ? (
              <div className="writer-publisher-offers__actions">
                <form action={respondToPublisherOfferAction}>
                  <input name="submissionId" type="hidden" value={offer.id} />
                  <input name="decision" type="hidden" value="accepted" />
                  <button className="button button--primary" type="submit">
                    Kabul Et
                  </button>
                </form>
                <form action={respondToPublisherOfferAction}>
                  <input name="submissionId" type="hidden" value={offer.id} />
                  <input name="decision" type="hidden" value="rejected" />
                  <button className="button button--outline" type="submit">
                    Reddet
                  </button>
                </form>
              </div>
            ) : (
              <span>{closedLabel[offer.status] ?? offer.status}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
