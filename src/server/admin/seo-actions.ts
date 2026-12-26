"use server";

import { z } from "zod";

import { batchSize, type LinkCheck, type SeoPage } from "@/lib/admin/seo";

import { getActingAdmin } from "./access";
import { sitePath } from "./seo-path";
import { checkLink, inspectPage } from "./seo";

const batch = z.array(sitePath).max(batchSize);

export async function inspectPagesAction(paths: string[]): Promise<SeoPage[]> {
  await getActingAdmin();
  return Promise.all(batch.parse(paths).map(inspectPage));
}

export async function checkLinksAction(paths: string[]): Promise<LinkCheck[]> {
  await getActingAdmin();
  return Promise.all(batch.parse(paths).map(checkLink));
}
