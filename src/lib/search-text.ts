/** Aramada büyük-küçük harf ve aksan farkını kaldırır: "İŞ", "iş" ve "is" aynı sayılır. */
export const searchText = (text: string) =>
  text
    .toLocaleLowerCase("tr-TR")
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .replaceAll("ı", "i")
    .trim();

export const containsText = (search: string | undefined, ...fields: (string | undefined)[]) => {
  const wanted = searchText(search ?? "");
  return !wanted || searchText(fields.filter(Boolean).join(" ")).includes(wanted);
};

export const byName = (a: string, b: string) => a.localeCompare(b, "tr");
