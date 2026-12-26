/** Tire ve boşluklar bir yana, kontrol rakamı tutan ISBN-10 ya da ISBN-13. */
export function isIsbn(value: string) {
  const code = value.replace(/[\s-]/g, "").toUpperCase();
  const digits = [...code].map((digit) => (digit === "X" ? 10 : Number(digit)));
  if (/^97[89]\d{10}$/.test(code)) {
    return digits.reduce((sum, digit, index) => sum + digit * (index % 2 === 0 ? 1 : 3), 0) % 10 === 0;
  }
  return /^\d{9}[\dX]$/.test(code) && digits.reduce((sum, digit, index) => sum + digit * (10 - index), 0) % 11 === 0;
}
