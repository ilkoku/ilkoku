import "server-only";

import { unstable_rethrow } from "next/navigation";
import { z } from "zod";

import { messages } from "@/content/account";
import type { Outcome } from "@/lib/writer/types";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";

export const idField = z.uuid();
export const text = (form: FormData, name: string) => String(form.get(name) ?? "");

export const emptyToNull = (value: unknown) => (value === "" ? null : value);

/** Boş bırakılabilen gün alanı; gün, İstanbul saatine göre verilen saatte başlar ya da biter. */
export const dayField = (time: "00:00:00" | "23:59:59", message: string) =>
  z.preprocess(
    emptyToNull,
    z.iso
      .date(message)
      .transform((day) => new Date(`${day}T${time}+03:00`))
      .nullable(),
  );

/** Değeri denetler; hatayı ilgili alanın adıyla birlikte bildirir. Tek değerde alanın adı ayrıca verilir. */
export function check<Output>(schema: z.ZodType<Output>, value: unknown, field?: string): Output {
  const result = schema.safeParse(value);
  if (result.success) return result.data;

  const [{ message, path }] = result.error.issues;
  throw new AccountError(message, field ?? (typeof path[0] === "string" ? path[0] : undefined));
}

/** Formdaki onay kutusu işaretlenmediyse işlem yapılmaz. */
export function requireConfirmation(form: FormData, message: string) {
  if (form.get("confirmation") !== "confirmed") throw new AccountError(message);
}

/** İşlemi yürütür; üyeye söylenebilecek hatayı sonuç olarak döndürür, diğerlerini kaydeder. */
export async function attempt<Value>(run: () => Promise<Value>): Promise<Outcome<Value>> {
  try {
    return { ok: true, value: await run() };
  } catch (error) {
    // Başka sayfaya yönlendirme hata değildir.
    unstable_rethrow(error);
    if (error instanceof AccountError) return { ok: false, message: error.message, field: error.field };
    console.error("Üye işlemi tamamlanamadı:", error);
    return { ok: false, message: messages.failed };
  }
}

type Success = Omit<NonNullable<FormState>, "status">;

/** Formu işler; sonucu ya da üyeye söylenebilecek hatayı formun altında gösterir. */
export async function submit(message: string, run: () => Promise<Partial<Success> | void>): Promise<FormState> {
  const result = await attempt(run);
  return result.ok
    ? { message, ...result.value, status: "success" }
    : { status: "error", message: result.message, field: result.field };
}
