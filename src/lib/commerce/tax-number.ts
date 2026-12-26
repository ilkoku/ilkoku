const digitsOf = (value: string) => [...value].map(Number);
const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);

function isIdentityNumber(value: string) {
  const digits = digitsOf(value);
  const odd = sum(digits.slice(0, 9).filter((_, index) => index % 2 === 0));
  const even = sum(digits.slice(0, 9).filter((_, index) => index % 2 === 1));
  // Fark eksi çıkabilir; 40 eklemek son rakamı değiştirmez.
  return digits[0] !== 0 && (odd * 7 - even + 40) % 10 === digits[9] && sum(digits.slice(0, 10)) % 10 === digits[10];
}

function isCompanyNumber(value: string) {
  const digits = digitsOf(value);
  const total = sum(
    digits.slice(0, 9).map((digit, index) => {
      const shifted = (digit + 9 - index) % 10;
      return shifted === 0 ? 0 : (shifted * 2 ** (9 - index)) % 9 || 9;
    }),
  );
  return (10 - (total % 10)) % 10 === digits[9];
}

/** T.C. kimlik (11 rakam) ya da vergi (10 rakam) numarasının son rakamları kendi içinde tutuyor mu? */
export const isTaxNumber = (value: string) =>
  /^\d{11}$/.test(value) ? isIdentityNumber(value) : /^\d{10}$/.test(value) && isCompanyNumber(value);
