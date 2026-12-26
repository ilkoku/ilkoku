import site from "@/components/ui/site.module.css";
import type { Body } from "@/lib/audience";

/** Paragrafları ve madde listelerini çizer; ölçüleri içinde durduğu kart belirler. */
export function BodyText({ body }: { body: Body }) {
  return body.map((block) =>
    typeof block === "string" ? (
      <p key={block}>{block}</p>
    ) : (
      <ul className={site.bullets} key={block[0]}>
        {block.map((item) => <li key={item}>{item}</li>)}
      </ul>
    ),
  );
}
