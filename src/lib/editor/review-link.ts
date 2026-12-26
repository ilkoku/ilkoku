import { textParam, type SearchParams } from "@/lib/catalog/query";

/** İnceleme ekranı ayrı bir sayfa değildir; okuma ekranı bu işaretle inceleme görünümünde açılır. */
export const reviewLink = (path: string) => `${path}?inceleme=1`;

export const isReviewLink = (query: SearchParams) => textParam(query.inceleme) === "1";
