import "server-only";

import { randomUUID } from "node:crypto";
import { link, lstat, readdir, readFile, realpath, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Period } from "@/lib/days";

import { createDayClose } from "./day-close";

/** Dosyalar sitenin klasöründe ya da herkesin okuyabildiği bir yerde durmamalı. */
async function getArchiveFolder(): Promise<string | null> {
  const configured = process.env.DAY_CLOSE_ARCHIVE_DIR?.trim();
  if (!configured) return null;

  const [folder, app] = await Promise.all([realpath(configured), realpath(process.cwd())]);
  const isInApp = !path.relative(app, folder).startsWith("..");
  const stats = await lstat(folder);
  if (isInApp || !stats.isDirectory() || (stats.mode & 0o077) !== 0) {
    throw new Error("Gün sonu arşivi site klasörünün dışında ve yalnız sahibine açık bir klasör olmalı.");
  }
  return folder;
}

/** Arşive en son ne zaman dosya yazıldı? */
export async function getLastDayClose(): Promise<Date | null> {
  const folder = await getArchiveFolder().catch(() => null);
  if (!folder) return null;
  const files = (await readdir(folder)).filter((name) => /^ilkoku-gun-sonu-.*\.zip$/.test(name));
  const times = await Promise.all(files.map(async (name) => (await lstat(path.join(folder, name))).mtimeMs));
  return times.length > 0 ? new Date(Math.max(...times)) : null;
}

export type ArchiveResult = "written" | "unchanged" | "changed" | "too-many-records" | "not-configured";

/** Günün dosyasını arşive bir kez yazar. Arşivlenmiş günün kayıtları sonradan değiştiyse eski dosya korunur. */
export async function archiveDayClose(day: string, period: Period): Promise<ArchiveResult> {
  const folder = await getArchiveFolder();
  if (!folder) return "not-configured";
  const file = await createDayClose(day, period);
  if (!file) return "too-many-records";

  const target = path.join(folder, `ilkoku-gun-sonu-${day}.zip`);
  const draft = path.join(folder, `.${day}-${randomUUID()}.tmp`);
  await writeFile(draft, file, { mode: 0o600, flag: "wx", flush: true });
  try {
    // Yarım kalan yazma arşivde dosya bırakmaz; var olan dosyanın üstüne de yazılmaz.
    await link(draft, target);
    return "written";
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    return file.equals(await readFile(target)) ? "unchanged" : "changed";
  } finally {
    await unlink(draft);
  }
}
