import bcrypt from "bcrypt";

const rounds = 12;

/** Kayıtlı olmayan e-postada da aynı süre harcanır; yanıt süresinden hesabın varlığı anlaşılmaz. */
const unusableHash = bcrypt.hashSync("kayitli-olmayan-hesap", rounds);

export const hashPassword = (password: string) => bcrypt.hash(password, rounds);

export const checkPassword = (password: string, hash: string | undefined) => bcrypt.compare(password, hash ?? unusableHash);
