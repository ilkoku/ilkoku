import "server-only";

import { z } from "zod";

import { messages } from "@/content/account";
import { Prisma, type User } from "@/generated/prisma/client";
import { readJsonList } from "@/lib/json-list";
import { isKnownGenre } from "@/lib/writer/genres";
import { db } from "@/server/db";
import { check, text } from "@/server/form";

import { audit } from "./audit";
import { AccountError } from "./error";

/** Boş bırakılabilen web adresi. */
const linkField = (message: string) =>
  z
    .union([z.literal(""), z.url({ protocol: /^https?$/, error: message }).max(500, message)], message)
    .transform((value) => value || null);

const profileSchema = z
  .object({
    firstName: z.string().trim().min(2, messages.firstNameShort),
    lastName: z.string().trim().min(2, messages.lastNameShort),
    username: z
      .string()
      .trim()
      .transform((value) => value.replace(/^@/, ""))
      .pipe(z.string().regex(/^[\p{L}\p{N}._-]{3,30}$/u, messages.invalidUsername)),
    bio: z.string().trim().max(600, messages.bioLong),
    website: linkField(messages.invalidWebsite),
    avatarUrl: linkField(messages.invalidPhoto),
  })
  .transform(({ firstName, lastName, ...profile }) => ({ ...profile, fullName: `${firstName} ${lastName}` }))
  .refine(({ fullName }) => fullName.length <= 160, messages.fullNameLong);

/** Okurun okuduğu, editörün uzmanlaştığı türler elle seçilir; yazarınki keşfe açık eserlerinden çıkar. */
export const choosesGenres = ({ role }: Pick<User, "role">) => role === "reader" || role === "editor";

async function getGenres(user: Pick<User, "id" | "role">, saved: string | null | undefined): Promise<string[]> {
  if (choosesGenres(user)) return readJsonList(saved).filter(isKnownGenre);
  if (user.role !== "writer") return [];

  const works = await db().work.findMany({
    where: { authorId: user.id, status: "published", visibility: "public", archivedAt: null, genre: { not: null } },
    select: { genre: true },
    distinct: ["genre"],
    orderBy: { genre: "asc" },
  });
  return works.flatMap(({ genre }) => genre ?? []);
}

export async function getProfile(user: User) {
  const profile = await db().profile.findUnique({
    where: { userId: user.id },
    select: { website: true, writingGenres: true },
  });
  const [firstName, ...lastName] = user.fullName.trim().split(/\s+/);

  return {
    firstName,
    lastName: lastName.join(" "),
    website: profile?.website ?? "",
    genres: await getGenres(user, profile?.writingGenres),
  };
}

export type Profile = Awaited<ReturnType<typeof getProfile>>;

export async function saveProfile(user: Pick<User, "id" | "role">, form: FormData) {
  const fields = ["firstName", "lastName", "username", "bio", "website", "avatarUrl"] as const;
  const { website, bio, username, ...names } = check(
    profileSchema,
    Object.fromEntries(fields.map((name) => [name, text(form, name).trim()])),
  );
  const genres = form.getAll("genres").map(String);
  const profile = {
    website,
    completionPercentage: 100,
    ...(choosesGenres(user) && { writingGenres: JSON.stringify(genres.filter(isKnownGenre)) }),
  };

  try {
    await db().$transaction(async (transaction) => {
      await transaction.user.update({
        where: { id: user.id },
        // Rumuz, üyenin sitede görünen adıdır.
        data: { ...names, username, displayName: username, bio: bio || null },
      });
      await transaction.profile.upsert({
        where: { userId: user.id },
        create: { userId: user.id, ...profile },
        update: profile,
      });
      await audit(transaction, { action: "profile_updated", userId: user.id, details: { fields } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AccountError(messages.usernameTaken, "username");
    }
    throw error;
  }
}
