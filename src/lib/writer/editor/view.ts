import { baseKeymap } from "prosemirror-commands";
import { history, redo, undo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { Fragment, Slice, type Node } from "prosemirror-model";
import { EditorState, Plugin, Selection, TextSelection, type Command } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";

import { backspace, changeIndent, enter, indentBackward, indentForward, toggle } from "./commands";
import { schema } from "./document";
import { fillPages, layOutPages, lengthOf, pageAt, type Geometry } from "./paging";
import { readPaste } from "./paste";
import { searchPlugin } from "./search";

export type Pages = { count: number; current: number };

/** İmlecin satırı, yazı alanının üstünden ölçülür. */
export type CaretLine = { top: number; height: number };

type PagingOptions = {
  /** Kâğıdın o andaki ölçüleri ve ekrandaki büyütmesi. */
  sheet: () => { geometry: Geometry; scale: number };
  /** Metin ya da imleç her değiştiğinde. */
  onPages: (pages: Pages, line: CaretLine) => void;
};

/** Metni sayfalara böler ve imlecin hangi sayfada olduğunu bildirir. */
function paging({ sheet, onPages }: PagingOptions) {
  return new Plugin({
    props: {
      decorations: ({ doc }) =>
        DecorationSet.create(doc, [
          Decoration.widget(0, () => document.createElement("div"), { key: "sayfalar", side: -1, ignoreSelection: true }),
        ]),
    },
    view: (view) => {
      let filledFor: Geometry | null = null;
      const update = () => {
        const holder = view.dom.firstElementChild;
        if (!(holder instanceof HTMLElement)) return;
        const { geometry, scale } = sheet();
        if (geometry !== filledFor || holder.childElementCount === 0) fillPages(holder, 2, geometry);
        filledFor = geometry;
        const count = layOutPages(view.dom, holder, geometry, scale);
        view.dom.style.minHeight = `${lengthOf(count, geometry)}px`;
        const caret = view.coordsAtPos(view.state.selection.head);
        const top = (caret.top - view.dom.getBoundingClientRect().top) / scale;
        const height = (caret.bottom - caret.top) / scale;
        onPages({ count, current: Math.min(count - 1, pageAt(top + height / 2, geometry)) }, { top, height });
      };
      update();
      return { update };
    },
  });
}

const placeholder = (text: string) =>
  new Plugin({
    props: {
      decorations: ({ doc }) =>
        doc.childCount === 1 && doc.child(0).content.size === 0
          ? DecorationSet.create(doc, [Decoration.node(0, doc.child(0).nodeSize, { "data-placeholder": text })])
          : null,
    },
  });

/**
 * Başka yerden yapıştırılan metnin yalnız kalın, eğik ve altı çizili harfleri korunur; yazı tipi, renk
 * ve boyut atılır. Bu ekrandan kopyalananın bütün biçimi kalır.
 */
const cleanPaste = (canFormat: boolean) =>
  new Plugin({
    props: {
      clipboardTextSerializer: ({ content }) => content.textBetween(0, content.size, "\n"),
      handlePaste: (view, { clipboardData }) => {
        const html = clipboardData?.getData("text/html") ?? "";
        if (!clipboardData || html.includes("data-pm-slice")) return false;
        const text = clipboardData.getData("text/plain").replace(/\r\n?/g, "\n").replaceAll("\t", " ");
        if (!text) return true;
        const attrs = view.state.selection.$from.parent.attrs;
        const lines = readPaste(text, canFormat ? html : "").map((runs) =>
          schema.node(
            "paragraph",
            attrs,
            runs.map((run) => schema.text(run.text, run.marks.map((mark) => schema.mark(mark)))),
          ),
        );
        view.dispatch(view.state.tr.replaceSelection(new Slice(Fragment.from(lines), 1, 1)).scrollIntoView());
        return true;
      },
    },
  });

/**
 * Metnin başına gider. Chrome bunu kendisi yapamıyor: metnin ilk çocuğu, içine girilemeyen sayfa
 * boşluklarıdır ve imleç orada takılıyor.
 */
const toStart =
  (isSelecting: boolean): Command =>
  ({ doc, selection, tr }, dispatch) => {
    const start = Selection.atStart(doc);
    const next = isSelecting ? TextSelection.create(doc, selection.anchor, start.head) : start;
    dispatch?.(tr.setSelection(next).scrollIntoView());
    return true;
  };

const startKeys = {
  "Ctrl-Home": toStart(false),
  "Shift-Ctrl-Home": toStart(true),
  "Meta-ArrowUp": toStart(false),
  "Shift-Meta-ArrowUp": toStart(true),
};

/**
 * Sekme tuşu satır başını içeri alır. Yalnız klavye kullanan yazar yazı alanında kalmasın diye
 * Escape'ten sonra basılan sekme bir sonraki araca geçer.
 */
function tabKey() {
  let isLeaving = false;
  return new Plugin({
    props: {
      handleKeyDown: (view, event) => {
        const wasLeaving = isLeaving;
        if (event.key !== "Shift") isLeaving = event.key === "Escape";
        if (event.key !== "Tab" || event.metaKey || event.ctrlKey || event.altKey || wasLeaving) return false;
        (event.shiftKey ? indentBackward : indentForward)(view.state, view.dispatch);
        return true;
      },
    },
  });
}

export type ManuscriptOptions = PagingOptions & { document: Node; canFormat: boolean; placeholder: string };

export function createState({ document, canFormat, placeholder: text, ...options }: ManuscriptOptions) {
  const formatting = {
    "Mod-b": toggle("bold"),
    "Mod-i": toggle("italic"),
    "Mod-u": toggle("underline"),
    "Mod-]": changeIndent(1),
    "Mod-[": changeIndent(-1),
  };
  return EditorState.create({
    doc: document,
    plugins: [
      keymap(startKeys),
      keymap({ "Mod-z": undo, "Mod-Shift-z": redo, "Mod-y": redo, Enter: enter, Backspace: backspace }),
      ...(canFormat ? [keymap(formatting), tabKey()] : []),
      keymap(baseKeymap),
      history(),
      searchPlugin,
      placeholder(text),
      cleanPaste(canFormat),
      paging(options),
    ],
  });
}
