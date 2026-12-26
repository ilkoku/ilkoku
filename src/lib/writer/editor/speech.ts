import { TextSelection, type EditorState } from "prosemirror-state";
import type { EditorView } from "prosemirror-view";

import { enter, insertText } from "./commands";

/** Seçili metin, seçim yoksa imlecin paragrafından sona kadar; `first` ilk paragrafın sırasıdır. */
export function textFromCaret({ doc, selection }: EditorState): { paragraphs: string[]; first: number | null } {
  const { from, to, empty, $head } = selection;
  if (!empty) return { paragraphs: doc.textBetween(from, to, "\n").split("\n"), first: null };
  const first = $head.index(0);
  return { paragraphs: Array.from({ length: doc.childCount - first }, (_, index) => doc.child(first + index).textContent), first };
}

/** Okunan paragrafa geçer: imleç başına konur, sayfa onunla ilerler. */
export function selectParagraph(view: EditorView, index: number) {
  const { doc, tr } = view.state;
  if (index >= doc.childCount) return;
  let position = 1;
  for (let place = 0; place < index; place += 1) position += doc.child(place).nodeSize;
  view.dispatch(tr.setSelection(TextSelection.create(doc, position)).scrollIntoView());
}

/** Söylenen metni imlece yazar; satır sonları yeni paragraf açar. */
export function writeAtCaret(view: EditorView, compose: (before: string) => string) {
  const { $from } = view.state.selection;
  const lines = compose($from.parent.textBetween(0, $from.parentOffset)).split("\n");
  for (const [index, line] of lines.entries()) {
    if (index > 0) enter(view.state, view.dispatch, view);
    if (line) insertText(line)(view.state, view.dispatch, view);
  }
}
