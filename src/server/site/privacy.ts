import "server-only";

import type { z } from "zod";

import {
  consentSchema,
  defaultPrivacy,
  measurementSchema,
  type MeasurementSettings,
  type PrivacySettings,
} from "@/lib/privacy";
import { hasDatabase } from "@/server/database-address";
import { db } from "@/server/db";

/** Sitenin Tag Manager kimliği; ayarda kimlik yazmıyorsa ölçüm bununla sürer. */
const siteTagId = "GTM-W6NVSMNV";
const isLiveSite = process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_NOINDEX !== "1";

const withSiteTag = (measurement: MeasurementSettings): MeasurementSettings =>
  measurement.gtmId || !isLiveSite
    ? measurement
    : { ...measurement, enabled: true, gtmEnabled: true, gtmId: siteTagId };

const namespaces = { consent: "site_consent", measurement: "site_analytics" };

/** Bozuk ya da eksik ayar, kapalı ayar sayılır. */
function readJson<Output>(schema: z.ZodType<Output>, json: string | undefined, fallback: Output) {
  try {
    return schema.safeParse(JSON.parse(json ?? "null")).data ?? fallback;
  } catch {
    return fallback;
  }
}

export async function getPrivacySettings(): Promise<PrivacySettings> {
  if (!hasDatabase()) return defaultPrivacy;
  const rows = await db().siteContent.findMany({
    where: { namespace: { in: Object.values(namespaces) }, contentKey: "global" },
    select: { namespace: true, valueJson: true },
  });
  const json = (namespace: string) => rows.find((row) => row.namespace === namespace)?.valueJson;
  return {
    consent: readJson(consentSchema, json(namespaces.consent), defaultPrivacy.consent),
    measurement: withSiteTag(
      readJson(measurementSchema, json(namespaces.measurement), defaultPrivacy.measurement),
    ),
  };
}

export async function savePrivacySettings({ consent, measurement }: PrivacySettings, userId: string) {
  const values = { [namespaces.consent]: consent, [namespaces.measurement]: measurement };
  await db().$transaction(
    Object.entries(values).map(([namespace, value]) => {
      const data = {
        valueJson: JSON.stringify(value),
        status: "published",
        publishedAt: new Date(),
        updatedById: userId,
      } as const;
      return db().siteContent.upsert({
        where: { namespace_contentKey: { namespace, contentKey: "global" } },
        create: { namespace, contentKey: "global", ...data },
        update: data,
      });
    }),
  );
}
