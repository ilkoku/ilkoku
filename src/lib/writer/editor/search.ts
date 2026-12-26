import type { Node } from "prosemirror-model";
import { Plugin, PluginKey, TextSelection, type EditorState } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";

export type Match = { from: number; to: number };
type Search = { text: string; matches: Match[]; highlights: DecorationSet };

const key = new PluginKey<Search>("arama");
const none: Search = { text: "", matches: [], highlights: DecorationSet.empty };

/** Türkçede küçültme harf sayısını değiştirmez; yerler bu yüzden kaymaz. */
const lower = (text: string) => text.toLocaleLowerCase("tr-TR");

function find(document: Node, text: string): Search {
  if (!text) return none;
  const wanted = lower(text);
  const matches: Match[] = [];
  document.forEach((paragraph, offset) => {
    const line = lower(paragraph.textContent);
    for (let at = line.indexOf(wanted); at >= 0; at = line.indexOf(wanted, at + wanted.length)) {
      matches.push({ from: offset + 1 + at, to: offset + 1 + at + wanted.length });
    }
  });
  const highlights = matches.map(({ from, to }) => Decoration.inline(from, to, { "data-match": "" }));
  return { text, matches, highlights: DecorationSet.create(document, highlights) };
}

export const searchPlugin = new Plugin<Search>({
  key,
  state: {
    init: () => none,
    apply: (transaction, search) => {
      const text = transaction.getMeta(key) as string | undefined;
      if (text === undefined && !transaction.docChanged) return search;
      return find(transaction.doc, text ?? search.text);
    },
  },
  props: { decorations: (state) => key.getState(state)?.highlights },
});

export const matchesIn = (state: EditorState) => key.getState(state)?.matches ?? [];
export const search = (state: EditorState, text: string) => state.tr.setMeta(key, text);

/** Seçili eşleşmenin sırası; seçim bir eşleşme değilse -1. */
export const matchIndex = (state: EditorState) =>
  matchesIn(state).findIndex(({ from, to }) => from === state.selection.from && to === state.selection.to);

export function selectMatch(state: EditorState, step: 1 | -1) {
  const matches = matchesIn(state);
  if (matches.length === 0) return null;
  const { from, to } = state.selection;
  const next =
    step === 1
      ? (matches.find((match) => match.from >= to) ?? matches[0])
      : (matches.findLast((match) => match.to <= from) ?? matches[matches.length - 1]);
  return state.tr.setSelection(TextSelection.create(state.doc, next.from, next.to)).scrollIntoView();
}

/** Seçili eşleşmeyi ya da hepsini değiştirir; harflerin biçimi korunur. */
export function replaceMatches(state: EditorState, replacement: string, scope: "selected" | "all") {
  const matches = scope === "all" ? matchesIn(state) : matchesIn(state).slice(matchIndex(state)).slice(0, 1);
  if (matches.length === 0 || (scope === "selected" && matchIndex(state) < 0)) return null;
  const transaction = state.tr;
  for (const { from, to } of matches.toReversed()) transaction.insertText(replacement, from, to);
  return transaction;
}
