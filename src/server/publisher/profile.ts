import "server-only";

import { z } from "zod";

import type { Publisher } from "@/generated/prisma/client";
import { publisherContactFields } from "@/server/account/publisher-application";
import { audit } from "@/server/account/audit";
import { db } from "@/server/db";

import { confirmMember, type Member } from "./access";

/** Yayınevinin kendi değiştirebildiği bilgiler; ad, unvan ve vergi bilgisi onayla değişir. */
export const profileSchema = z.object(publisherContactFields);

export type PublisherProfile = z.output<typeof profileSchema>;

export const getProfile = ({ publisherId }: Member): Promise<Publisher> =>
  db().publisher.findUniqueOrThrow({ where: { id: publisherId } });

export const saveProfile = (member: Member, profile: PublisherProfile) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "manage_members");
    const { publisherId, userId } = member;
    await transaction.publisher.update({ where: { id: publisherId }, data: profile });
    await audit(transaction, {
      action: "publisher_status_changed",
      userId,
      entity: { type: "publisher", id: publisherId },
      details: { source: "publisher_profile_updated", fields: Object.keys(profile) },
    });
  });
