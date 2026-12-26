import "server-only";

import { headers } from "next/headers";
import { isIP } from "node:net";

const browsers = [
  [/Edg\//, "Microsoft Edge"],
  [/OPR\//, "Opera"],
  [/(CriOS|Chrome)\//, "Chrome"],
  [/(FxiOS|Firefox)\//, "Firefox"],
  [/Safari\//, "Safari"],
] as const;

const platforms = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Mac OS X/, "macOS"],
  [/Windows/, "Windows"],
  [/Linux/, "Linux"],
] as const;

const nameOf = (list: readonly (readonly [RegExp, string])[], userAgent: string, unknown: string) =>
  list.find(([pattern]) => pattern.test(userAgent))?.[1] ?? unknown;

/** İsteği yapanın adresi ve cihazı; deneme sınırı, güvenlik kaydı ve e-postalar için. */
export async function getVisitor() {
  const list = await headers();
  const address = list.get("cf-connecting-ip") ?? list.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const userAgent = (list.get("user-agent") ?? "").slice(0, 500);

  return {
    ip: isIP(address) ? address : null,
    userAgent: userAgent || null,
    device: `${nameOf(browsers, userAgent, "Bilinmeyen tarayıcı")} · ${nameOf(platforms, userAgent, "Bilinmeyen cihaz")}`,
  };
}
