/** Kullanıcıya olduğu gibi gösterilebilecek hata. Diğer hatalar yalnız sunucu kaydına yazılır. */
export class AccountError extends Error {
  constructor(
    message: string,
    /** İletinin ilgili olduğu form alanının adı. */
    readonly field?: string,
  ) {
    super(message);
  }
}
