"use client";

import { useEffect, useState } from "react";

import { readingPage } from "@/content/reader";
import { isPointMark, isTextMark, type Mark, type MarkType, type Range } from "@/lib/reading/marks";
import { hasSelection, offsetAt, selectedRange } from "@/lib/reading/text-point";
import type { Outcome } from "@/lib/writer/types";
import { addMarkAction, clearMarksAction, editNoteAction, removeMarkAction } from "@/server/reading/mark-actions";

export type MarkTool = MarkType | "eraser";

/** Yazılmakta olan not: ya yeni seçilen metne ya da var olan bir işarete ait. */
export type NoteDraft = { text: string; note: string } & ({ place: Range } | { id: string });

const { marks: texts } = readingPage;

/** Okurun bu bölümdeki kişisel işaretleri ve elindeki araç. */
export function useMarks(slug: string, marksId: string, saved: Mark[]) {
  const [marks, setMarks] = useState(saved);
  const [tool, setTool] = useState<MarkTool | null>(null);
  const [draft, setDraft] = useState<NoteDraft | null>(null);
  const [selection, setSelection] = useState<Range | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const isSelecting = tool !== null && isTextMark(tool);

  const reset = (next: MarkTool | null = null) => {
    setTool(next);
    setDraft(null);
    setSelection(null);
    setMessage(null);
  };

  useEffect(() => {
    if (!isSelecting) return;
    // Dokunmatik ekranda seçim tutamaçlarla değişir; son hâli kutudaki düğmeyle kullanılır.
    const onSelection = () => {
      if (hasSelection()) setSelection(selectedRange());
    };
    document.addEventListener("selectionchange", onSelection);
    return () => document.removeEventListener("selectionchange", onSelection);
  }, [isSelecting]);

  useEffect(() => {
    if (!tool && !draft) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") reset();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tool, draft]);

  async function run<Value>(action: () => Promise<Outcome<Value>>, onDone: (value: Value) => void) {
    if (isBusy) return;
    setIsBusy(true);
    try {
      const result = await action();
      if (result.ok) onDone(result.value);
      else setMessage(result.message);
    } catch {
      setMessage(texts.unavailable);
    } finally {
      setIsBusy(false);
    }
  }

  const add = (type: MarkType, { start, end }: Range, note: string | null = null) =>
    run(
      () => addMarkAction(slug, marksId, { type, start, end, note }),
      (mark) => {
        setMarks((current) => [...current.filter((other) => type !== "reading_position" || other.type !== type), mark]);
        window.getSelection()?.removeAllRanges();
        reset();
        setMessage(texts.saved);
      },
    );

  const remove = (id: string) =>
    run(
      () => removeMarkAction(id),
      () => {
        setMarks((current) => current.filter((mark) => mark.id !== id));
        setDraft(null);
        setMessage(texts.removed);
      },
    );

  /** Seçili metne eldeki aracı uygular; notta önce yazı kutusunu açar. */
  const applySelection = (range: Range | null) => {
    if (!tool || !isTextMark(tool)) return;
    if (!range) setMessage(texts.outside);
    else if (tool === "note") setDraft({ place: range, text: window.getSelection()?.toString() ?? "", note: "" });
    else void add(tool, range);
  };

  return {
    marks,
    tool,
    draft,
    selection,
    message,
    isBusy,
    pick: (next: MarkTool) => reset(next === tool ? null : next),
    close: () => reset(),
    remove,
    applySelection,
    openNote: ({ id, text, note }: Mark) => setDraft({ id, text, note: note ?? "" }),
    saveNote: (note: string) => {
      if (!draft) return;
      if ("place" in draft) return void add("note", draft.place, note);
      const { id } = draft;
      void run(
        () => editNoteAction(id, note),
        () => {
          setMarks((current) => current.map((mark) => (mark.id === id ? { ...mark, note } : mark)));
          setDraft(null);
          setMessage(texts.saved);
        },
      );
    },
    clear: () =>
      run(
        () => clearMarksAction(marksId),
        () => {
          setMarks([]);
          reset();
          setMessage(texts.cleared);
        },
      ),
    markPoint: (at: number) => {
      if (tool && isPointMark(tool)) void add(tool, { start: at, end: at });
    },
    /** Sayfaya dokunuldu: iğne koyar, silgiyle işareti siler ya da notu açar. */
    touch: (element: Element, x: number, y: number) => {
      if (tool && isPointMark(tool)) {
        const at = offsetAt(x, y);
        if (at === null) setMessage(texts.outside);
        else void add(tool, { start: at, end: at });
        return;
      }
      const ids = element.closest<HTMLElement>("[data-marks]")?.dataset.marks?.split(" ") ?? [];
      const touched = marks.filter(({ id }) => ids.includes(id));
      if (tool === "eraser" && touched.length > 0) void remove(touched[touched.length - 1].id);
      const note = touched.find(({ type }) => type === "note");
      if (!tool && note) setDraft({ id: note.id, text: note.text, note: note.note ?? "" });
    },
  };
}

export type Marks = ReturnType<typeof useMarks>;
