/** Yazı ekranını son bölümün son satırında açan adres. */
export const resumePath = (workId: string) => `/yazmaya-devam/${workId}?yer=son`;
export const isResuming = (place: string | undefined) => place === "son";
