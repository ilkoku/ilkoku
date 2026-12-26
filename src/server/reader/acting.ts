import "server-only";

import { AccountError } from "@/server/account/error";
import { requireActor } from "@/server/account/session";
import { getAgeAccess } from "@/server/age/access";

import { isReader } from "./access";
import type { Reader } from "./works";

/** Düğme ve form işlemlerinde okur: sayfa kapısından geçmiş olsa da yetki yeniden denetlenir. */
export async function getActingReader(): Promise<Reader> {
  const user = await requireActor();
  if (!isReader(user)) throw new AccountError("Bu işlem okur hesabıyla yapılır.");

  const { canReadAdult } = await getAgeAccess(user);
  return { id: user.id, canReadAdult };
}
