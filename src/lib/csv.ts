const isNumber = (value: string) => /^-?\d+(,\d+)?$/.test(value);

/** Tablo programı `=`, `+`, `-` ya da `@` ile başlayan hücreyi formül sayar; sayı değilse başına kesme işareti konur. */
const plainText = (value: string) => (/^\s*[=+\-@]/.test(value) && !isNumber(value) ? `'${value}` : value);

const cell = (value: string) => `"${plainText(value.replaceAll("\0", "")).replaceAll('"', '""')}"`;

/**
 * Excel'in Türkçe harfleri doğru okuması için dosya UTF-8 imiyle başlar. Türkçe Excel
 * sütunları noktalı virgülle ayırır.
 */
export const toCsv = (rows: readonly (readonly string[])[], ) =>
  `\uFEFF${rows.map((row) => `${row.map(cell).join(";")}\r\n`).join("")}`;
