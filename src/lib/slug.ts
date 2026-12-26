const turkishLetters: Record<string, string> = { â: "a", ç: "c", ğ: "g", ı: "i", î: "i", ö: "o", ş: "s", ü: "u", û: "u" };

export const slugify = (text: string) =>
  text
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/[âçğıîöşüû]/g, (letter) => turkishLetters[letter])
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
