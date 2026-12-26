/* Daktilo fotoğrafındaki tuşlar; ölçüler fotoğrafın kendi pikselidir. */

/** Fotoğrafın ölçüsü, kâğıda vurulan satırın yüksekliği ve merdanenin genişliği. */
export const photo = { width: 1510, height: 1160, strike: 197, roller: 988 };

/** Harf yazmayan tuşların işaretleri. */
export const command = { erase: "⌫", tab: "⇥", lock: "⇪", shift: "⇧", enter: "⏎", space: " " };

export type Key = {
  sign: string;
  /** Değiştirme tuşuyla yazılan işaret; harflerde kendi büyüğüdür. */
  upper?: string;
  /** Tuş yüzeyinin ortası ve yarıçapı. */
  x: number;
  y: number;
  radius: number;
};

const key = (sign: string, x: number, y: number, radius = 31, upper?: string): Key => ({ sign, upper, x, y, radius });
const row = (signs: string[], y: number, start: number, step: number) =>
  signs.map(([sign, upper], index) => key(sign, Math.round(start + index * step), y, 31, upper));

/** Türkçe Q klavye. */
export const keys: Key[] = [
  ...row(["1!", '2"', "3'", "4-", "5%", "6;", "7/", "8(", "9)", "0*", ",?"], 652, 272, 86.6),
  key(command.erase, 1225, 652),
  key(command.tab, 224, 736),
  ...row([..."QWERTYUIOPĞ"], 740, 309, 87.9),
  key("Ü", 1284, 736),
  key(command.lock, 222, 837),
  ...row([..."ASDFGHJKLŞİ"], 826, 324, 88.7),
  key(command.shift, 255, 910, 40),
  ...row([..."ZXCVBNMÖÇ", ".:"], 912, 364, 90),
  key(command.enter, 1274, 908, 40),
];

export const spaceBar = { left: 325, top: 990, width: 861, height: 78 };

/** Satır başı kolu; tutup çekmek yerine basılır. */
export const lever = { left: 10, top: 100, width: 150, height: 320 };

/** Tuşu olmayan kitap işaretleri en yakınına düşer. */
const shared: Record<string, string> = { "’": "3", "‘": "3", "“": "2", "”": "2", "–": "4", "—": "4", "…": "." };

/** Basılacak tuşun sırası; yoksa -1. */
export function keyOf(character: string) {
  const sign = shared[character] ?? character.toLocaleUpperCase("tr-TR");
  return keys.findIndex((entry) => entry.sign === sign || entry.upper === sign);
}

/** Değiştirme tuşu basılıyken yazılacak karakter. */
export const upperOf = (character: string) =>
  keys.find(({ sign }) => sign === character)?.upper ?? character.toLocaleUpperCase("tr-TR");
