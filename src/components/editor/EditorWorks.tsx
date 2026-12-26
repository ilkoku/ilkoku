import Link from "next/link";

import { WorkTable } from "@/components/member/WorkTable";
import { FavoriteButton } from "@/components/reader/FavoriteButton";
import desk from "@/components/writer/desk.module.css";
import { poolPage, workTable } from "@/content/editor";
import type { EditorWork, ReviewStage } from "@/lib/editor/types";
import { stateOf } from "@/lib/editor/work-state";
import { withReturnPath } from "@/lib/return-path";
import { toggleFavoriteAction } from "@/server/editor/work-actions";

import { ClaimButton } from "./ClaimButton";

type EditorWorksProps = {
  works: EditorWork[];
  returnPath: string;
  /** Havuzda: satırdaki eserin alınabileceği görev. */
  claim?: ReviewStage;
  /** 18 yaşından küçük editör 18+ eserin görevini alamaz. */
  isAdult?: boolean;
  /** 18+ içeriği açmamış editöre, görevi almadan önce söylenir. */
  canReadAdult?: boolean;
};

export const EditorWorks = ({ works, returnPath, claim, isAdult = true, canReadAdult = true }: EditorWorksProps) => {
  const canClaim = (rating: EditorWork["rating"]) => isAdult || rating !== "adult_18";

  return (
    <WorkTable
      works={works}
      columns={workTable.columns}
      actions={claim && "wide"}
      stateOf={(work) => ({
        label: stateOf(work).label,
        text: work.review === "completed" ? workTable.completed : workTable.pool,
      })}
      actionsOf={({ id, slug, title, rating, isFavorite }) => (
        <>
          {claim && canClaim(rating) ? (
            <ClaimButton
              workId={id}
              title={title}
              stage={claim}
              note={rating === "adult_18" && !canReadAdult ? poolPage.adultNote : undefined}
            />
          ) : null}
          <Link href={withReturnPath(`/kitap/${slug}`, returnPath)} aria-label={`${title}: eseri aç`}>
            {workTable.open}
          </Link>
          <Link href={withReturnPath(`/kitap/${slug}/pasaport`, returnPath)} aria-label={`${title}: pasaport`}>
            {workTable.passport}
          </Link>
          {!claim ? (
            <form action={toggleFavoriteAction}>
              <input type="hidden" name="work" value={id} />
              <FavoriteButton isFavorite={isFavorite} name={title} className={desk.quiet} />
            </form>
          ) : canClaim(rating) ? null : (
            <small>{poolPage.adultOnly}</small>
          )}
        </>
      )}
    />
  );
};
