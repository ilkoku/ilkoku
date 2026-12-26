import { z } from "zod";

import type { AuthorPage } from "./book";

const size = z.number().positive().max(3000);
const box = z.object({ left: z.number().min(0), top: z.number().min(0), width: size, height: size });

/** Yazarın yayınladığı sayfa düzeni: kâğıdın ölçüsü, yazısı ve her sayfanın bittiği harf. */
export const layoutSchema = z.object({
  version: z.literal(1),
  contentLength: z.int(),
  pageEnds: z.array(z.int()).min(1).max(1000),
  page: z.object({ width: size, height: size, firstBody: box, continuationBody: box }),
  typography: z.object({
    font: z.enum(["typewriter", "serif", "sans"]),
    fontSize: z.number().min(10).max(40),
    lineHeight: z.number().min(10).max(100),
    letterSpacing: z.number().min(-2).max(10),
  }),
});

export type Layout = z.infer<typeof layoutSchema>;

/** Düzen bu metin için mi ölçülmüş? Sayfa sonları artarak gitmeli ve metnin sonunda bitmeli. */
export const fitsContent = ({ contentLength, pageEnds }: Layout, content: string) =>
  contentLength === content.length &&
  pageEnds.at(-1) === content.length &&
  pageEnds.every((end, index) => index === 0 || end > pageEnds[index - 1]);

/** Yayınlanan bölüm sürümünün açıklamasında, bu ön ekten sonra düzen durur. */
export const layoutPrefix = "@ilkoku:publication-layout:v1:";

export const toAuthorPage = ({ page, typography }: Layout): AuthorPage => ({
  width: page.width,
  height: page.height,
  first: page.firstBody,
  next: page.continuationBody,
  ...typography,
});
