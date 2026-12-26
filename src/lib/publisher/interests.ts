/** Yayınevinin eser ve yazarlarla ilişkisi. Kayıt üyenin değil, yayınevinin adınadır. */
export const interestKinds = ["work-like", "work-favorite", "author-like", "author-favorite", "author-follow"] as const;
export type InterestKind = (typeof interestKinds)[number];

export const kindsOf = (entity: "work" | "author") => interestKinds.filter((kind) => kind.startsWith(entity));
