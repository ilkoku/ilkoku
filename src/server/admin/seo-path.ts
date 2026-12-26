import "server-only";

import { z } from "zod";

/** Sitenin kendi adresi; başka bir siteye istek atılamaz. */
export const sitePath = z
  .string()
  .trim()
  .max(500)
  .regex(/^\/(?![/\\])[^\s?#\\]*$/);
