import { chainCommands, deleteSelection, joinBackward, selectNodeBackward, splitBlockAs, toggleMark } from "prosemirror-commands";
import type { Node } from "prosemirror-model";
import { TextSelection, type Command, type EditorState } from "prosemirror-state";

import { normalSize, plainParagraph, schema, sizeLimits, type ParagraphFormat, type TextMark } from "./document";

const maxIndent = 6;

const paragraphAt = ({ selection }: EditorState) => selection.$from.parent;
export const formatAt = (state: EditorState) => paragraphAt(state).attrs as ParagraphFormat;

/** Seçimin değdiği bütün paragrafların biçimini değiştirir. */
export const setParagraph =
  (change: (format: ParagraphFormat) => Partial<ParagraphFormat>): Command =>
  (state, dispatch) => {
    const { from, to } = state.selection;
    const transaction = state.tr;
    state.doc.nodesBetween(from, to, (node, position) => {
      if (node.type !== schema.nodes.paragraph) return;
      transaction.setNodeMarkup(position, null, { ...node.attrs, ...change(node.attrs as ParagraphFormat) });
    });
    if (!transaction.docChanged) return false;
    dispatch?.(transaction.scrollIntoView());
    return true;
  };

export const changeIndent = (step: 1 | -1) =>
  setParagraph(({ indent }) => ({ indent: Math.min(maxIndent, Math.max(0, indent + step)) }));

/** Sekme tuşu: önce satır başını içeri alır, sonra bütün paragrafı; listede yalnız girinti artar. */
export const indentForward: Command = (state, dispatch) => {
  const { list, firstLine } = formatAt(state);
  if (list !== "none" || firstLine) return changeIndent(1)(state, dispatch);
  return setParagraph(({ list: own }) => ({ firstLine: own === "none" }))(state, dispatch);
};

export const indentBackward: Command = (state, dispatch) =>
  formatAt(state).indent > 0
    ? changeIndent(-1)(state, dispatch)
    : setParagraph(() => ({ firstLine: false }))(state, dispatch);

export const toggle = (mark: TextMark) => toggleMark(schema.marks[mark]);

/** Yazılacak harflerin biçimi: seçim varsa seçimin başındaki, yoksa imleçteki. */
export function marksAt({ selection, storedMarks, doc }: EditorState) {
  if (selection.empty) return storedMarks ?? selection.$from.marks();
  let marks = selection.$from.marks();
  doc.nodesBetween(selection.from, selection.to, (node) => {
    if (node.isText) marks = node.marks;
    return !node.isText;
  });
  return marks;
}

export const sizeAt = (state: EditorState): number =>
  marksAt(state).find(({ type }) => type === schema.marks.size)?.attrs.size ?? normalSize;

export const changeSize =
  (step: 1 | -1): Command =>
  (state, dispatch) => {
    const { from, to, empty } = state.selection;
    const size = Math.min(sizeLimits.max, Math.max(sizeLimits.min, sizeAt(state) + step));
    const mark = size === normalSize ? null : schema.mark("size", { size });
    const transaction = state.tr;
    if (empty) {
      transaction.removeStoredMark(schema.marks.size);
      if (mark) transaction.addStoredMark(mark);
    } else {
      transaction.removeMark(from, to, schema.marks.size);
      if (mark) transaction.addMark(from, to, mark);
    }
    dispatch?.(transaction);
    return true;
  };

/** Yeni satır biçimi sürdürür; başlığın sonunda ve boş liste satırında düz yazıya döner. */
export const enter: Command = (state, dispatch) => {
  const { list, style } = formatAt(state);
  if (list !== "none" && paragraphAt(state).content.size === 0) {
    return setParagraph(() => ({ list: "none", indent: 0 }))(state, dispatch);
  }
  return splitBlockAs((node: Node, atEnd: boolean) => ({
    type: node.type,
    attrs: atEnd && (style === "heading" || style === "subheading") ? plainParagraph : node.attrs,
  }))(state, dispatch);
};

/** Satır başında silme tuşu önce listeyi, girintiyi ve biçimi kaldırır; sonra satırı birleştirir. */
const clearFormat: Command = (state, dispatch) => {
  const { empty, $from } = state.selection;
  if (!empty || $from.parentOffset > 0) return false;
  const { list, indent, firstLine, style } = formatAt(state);
  if (list !== "none") return setParagraph(() => ({ list: "none" }))(state, dispatch);
  if (indent > 0) return changeIndent(-1)(state, dispatch);
  if (firstLine) return setParagraph(() => ({ firstLine: false }))(state, dispatch);
  return style !== "paragraph" && setParagraph(() => ({ style: "paragraph" }))(state, dispatch);
};

export const backspace = chainCommands(deleteSelection, clearFormat, joinBackward, selectNodeBackward);

const letters = new Intl.Segmenter("tr", { granularity: "grapheme" });

/** Daktilonun silme tuşu: tarayıcının kendi silmesi olmadığı için önceki harfi de burada siler. */
export const eraseBefore = chainCommands(backspace, (state, dispatch) => {
  const { $from } = state.selection;
  const [last] = [...letters.segment($from.parent.textBetween(0, $from.parentOffset))].slice(-1);
  if (!last) return false;
  dispatch?.(state.tr.delete($from.pos - last.segment.length, $from.pos).scrollIntoView());
  return true;
});

/** İmlece yazı koyar; seçili metnin yerine geçer. */
export const insertText =
  (text: string): Command =>
  (state, dispatch) => {
    dispatch?.(state.tr.insertText(text).scrollIntoView());
    return true;
  };

/** İmlecin altına ortalanmış yıldızlar ve devam edilecek boş satır koyar. */
export const insertSceneBreak: Command = (state, dispatch) => {
  const { $to } = state.selection;
  const paragraph = (text: string, attrs: ParagraphFormat = plainParagraph) =>
    schema.node("paragraph", attrs, text ? [schema.text(text)] : []);
  const isEmpty = $to.parent.content.size === 0;
  const nodes = [
    ...(isEmpty ? [] : [paragraph("")]),
    paragraph("* * *", { ...plainParagraph, alignment: "center" }),
    paragraph(""),
    paragraph(""),
  ];
  const position = isEmpty ? $to.before() : $to.after();
  const transaction = state.tr.insert(position, nodes);
  if (isEmpty) transaction.delete(transaction.mapping.map($to.before()), transaction.mapping.map($to.after()));
  const end = position + nodes.reduce((size, node) => size + node.nodeSize, 0) - 1;
  dispatch?.(transaction.setSelection(TextSelection.create(transaction.doc, end)).scrollIntoView());
  return true;
};
