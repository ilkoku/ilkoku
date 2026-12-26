import "server-only";

import { z } from "zod";

import { offerPanel, permissionsPage, requestsPage, sharing, submissionPage, teamPage } from "@/content/publisher";
import { publishersPage } from "@/content/publishers";
import { isIsbn } from "@/lib/isbn";
import { customPermissions, teamRoles } from "@/lib/publisher/permissions";
import type { PublicationPlan } from "@/lib/publisher/types";
import type { Decision } from "@/server/mail/publisher-letters";
import { emailField } from "@/server/editor/input";

const length = (min: number, max: number, message: string) => z.string().trim().min(min, message).max(max, message);
const optional = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);

const { decision, note, plan } = submissionPage;
const notNeeded = optional(10_000, decision.noteTooLong);

export const decisionField = z.enum(["reviewing", "accepted", "rejected"] satisfies Decision[]);
/** Kabul ve ret gerekçesiz olmaz; incelemeye almak için not istenmez. */
export const decisionNoteField = (chosen: Decision) =>
  chosen === "reviewing" ? notNeeded : z.string().trim().min(10, decision.noteNeeded).max(10_000, decision.noteTooLong);
export const internalNoteField = length(3, 3000, note.invalid);

const keysOf = <Key extends string>(labels: Record<Key, string>) => Object.keys(labels) as Key[];
const taskField = z.enum(keysOf(publishersPage.task), plan.invalid);
export const planSchema: z.ZodType<PublicationPlan> = z.object({
  status: z.enum(keysOf(publishersPage.plan), plan.invalid),
  coverStatus: taskField,
  layoutStatus: taskField,
  isbn: optional(32, plan.invalidIsbn).refine((value) => value === null || isIsbn(value), plan.invalidIsbn),
  notes: optional(5000, plan.invalid),
  printRun: z
    .string()
    .trim()
    .regex(/^\d*$/, plan.invalidPrintRun)
    .transform((value) => (value ? Number(value) : null))
    .refine((value) => value === null || (value > 0 && value <= 2_147_483_647), plan.invalidPrintRun),
  targetPublicationDate: z.union([z.literal("").transform(() => null), z.iso.date(plan.invalid).transform((day) => new Date(day))]),
});

export const offerField = length(20, 4000, offerPanel.invalid);
export const requestNoteField = length(10, 1000, requestsPage.form.invalid);
export const shareNoteField = length(3, 1000, sharing.errors.note);
export const shareEmailField = emailField(sharing.errors.email);
export const memberEmailField = emailField(teamPage.invite.invalidEmail);
export const permissionField = z.enum(customPermissions, permissionsPage.messages.invalid);
export const permissionNoteField = optional(500, permissionsPage.messages.noteTooLong);

export const seatSchema = z.object({
  role: z.enum(teamRoles, teamPage.fields.invalid),
  permissions: z.array(z.enum(customPermissions, teamPage.fields.invalid)).min(1, teamPage.fields.invalid),
});
