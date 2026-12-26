/** Veritabanında JSON metni olarak duran liste; bozuk ya da boş kayıtta liste boştur. */
export function readJsonList(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const list: unknown = JSON.parse(value);
    return Array.isArray(list) ? list.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}
