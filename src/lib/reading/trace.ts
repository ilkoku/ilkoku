import { moodOf } from "@/lib/writer/atmosphere/mood-of";

/** Türün okuma ekranındaki tek izi: yazarın yazarken kâğıdında gördüğü vurgu rengi. */
export const traceOf = (genre: string | null) => moodOf(genre).colors.paperAccent;
