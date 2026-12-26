import "server-only";

import { redirectMessages as messages } from "@/content/cms/pages";
import { isSitePath } from "@/lib/content/address";
import { AccountError } from "@/server/account/error";
import { hasDatabase } from "@/server/database-address";
import { db } from "@/server/db";

import { customPageId } from "./text-list";
import { pageKeyOf } from "./texts";

const namespace = "redirect";

const readTarget = (valueJson: string) => (JSON.parse(valueJson) as { target: string }).target;

export async function getRedirects() {
  const rows = await db().siteContent.findMany({
    where: { namespace, status: "published" },
    orderBy: { contentKey: "asc" },
    select: { id: true, contentKey: true, valueJson: true, updatedAt: true, updatedBy: { select: { fullName: true } } },
  });
  return rows.map(({ contentKey, valueJson, updatedBy, ...row }) => ({
    ...row,
    source: contentKey,
    target: readTarget(valueJson),
    by: updatedBy?.fullName ?? null,
  }));
}

/** Eski adresin götürdüğü yeni adres. */
export async function findRedirect(source: string): Promise<string | null> {
  if (!hasDatabase() || source.length > 150) return null;
  const row = await db().siteContent.findUnique({
    where: { namespace_contentKey: { namespace, contentKey: source } },
    select: { status: true, valueJson: true },
  });
  return row?.status === "published" ? readTarget(row.valueJson) : null;
}

const cleanPath = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);
const isPath = (path: string) => path.length <= 150 && /^\/(?!\/)[^\s?#\\]*$/.test(path);

const getCustomPage = (path: string) =>
  db().contentPage.findUnique({ where: { contentKey: pageKeyOf(customPageId(path.slice(1))) }, select: { status: true } });

/** Adres sitede açılıyor mu: kodda bulunan sayfa, yayındaki ek sayfa ya da yönlendirme. */
export const isOpenPath = async (path: string) =>
  isSitePath(path) || (await getCustomPage(path))?.status === "published" || (await findRedirect(path)) !== null;

/** Sonuç, eski adresin daha önce götürdüğü yer; ilk kez kaydediliyorsa boştur. */
export async function saveRedirect(from: string, to: string, userId: string) {
  const source = cleanPath(from.trim());
  const target = cleanPath(to.trim());
  if (!isPath(source) || !isPath(target)) throw new AccountError(messages.path);
  if (source === target) throw new AccountError(messages.same);
  if (isSitePath(source)) throw new AccountError(messages.taken);
  const page = await getCustomPage(source);
  if (page?.status === "published") throw new AccountError(messages.page);

  if (!(await isOpenPath(target))) throw new AccountError(messages.missingTarget);

  const targets = new Map((await getRedirects()).map((row) => [row.source, row.target]));
  for (let next: string | undefined = target; next; next = targets.get(next)) {
    if (next === source) throw new AccountError(messages.cycle);
    if (!targets.has(next)) break;
  }

  const data = {
    valueJson: JSON.stringify({ source, target, code: 308 }),
    status: "published",
    publishedAt: new Date(),
    updatedById: userId,
  } as const;
  await db().siteContent.upsert({
    where: { namespace_contentKey: { namespace, contentKey: source } },
    create: { namespace, contentKey: source, ...data },
    update: data,
  });
  return targets.get(source) ?? null;
}

export const removeRedirect = (id: string, userId: string) =>
  db().siteContent.updateMany({ where: { id, namespace }, data: { status: "archived", updatedById: userId } });
