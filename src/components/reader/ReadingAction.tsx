import Link from "next/link";

import type { MemberWork } from "@/lib/reader/types";
import { withReturnPath } from "@/lib/return-path";
import { restartReadingAction } from "@/server/reader/actions";

const shortLabels = { start: "Oku", resume: "Devam Et", again: "Yeniden Oku" };

type ReadingActionProps = { work: MemberWork; returnPath: string; className: string; labels?: typeof shortLabels };

/** Eserin asıl düğmesi: oku, kaldığın yerden sür, yeniden oku ya da satın alma sayfasını aç. */
export function ReadingAction({ work, returnPath, className, labels = shortLabels }: ReadingActionProps) {
  const { reading, readingPath } = work;

  if (readingPath && reading?.completed) {
    return (
      <form action={restartReadingAction}>
        <input type="hidden" name="work" value={work.id} />
        <input type="hidden" name="from" value={returnPath} />
        <button type="submit" className={className}>
          {labels.again}
        </button>
      </form>
    );
  }
  if (readingPath) {
    return (
      <Link className={className} href={withReturnPath(readingPath, returnPath)} prefetch={false}>
        {reading ? labels.resume : labels.start}
      </Link>
    );
  }
  return work.locked ? (
    <Link className={className} href={withReturnPath(`/satinal/${work.slug}`, returnPath)} prefetch={false}>
      {work.sale.isFree ? "0 TL ile Edin" : "Satın Al"}
    </Link>
  ) : null;
}
