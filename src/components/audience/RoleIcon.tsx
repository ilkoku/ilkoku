import Image from "next/image";

import type { RoleName } from "@/lib/audience";

const sources: Record<RoleName, string> = {
  writer: "/icons/roles/writer-embedded.svg",
  reader: "/icons/roles/reader-role-v2.webp",
  editor: "/icons/roles/editor-role-v2.webp",
  publisher: "/icons/roles/publisher-embedded.svg",
};

/** Dört ana rolün süs amaçlı çizimi; anlamı yanındaki metin taşır. */
export function RoleIcon({ role, size }: { role: RoleName; size: number }) {
  return <Image src={sources[role]} alt="" width={size} height={size} unoptimized />;
}
