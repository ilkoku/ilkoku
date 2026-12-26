/** Arşivden geri alınabilen kayıt türleri. */
export const archivedKinds = ["user", "work", "publisher", "comment"] as const;
export type ArchivedKind = (typeof archivedKinds)[number];

/** Silme merkezinin bölümleri; adreste `bolum` değeri olarak görünür. */
export const removableKinds = ["yazar", "eser", "yayinevi", "editor"] as const;
export type RemovableKind = (typeof removableKinds)[number];

export const removalWord = "SİL";
