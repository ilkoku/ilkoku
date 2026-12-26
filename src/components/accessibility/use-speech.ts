"use client";

import type { EditorView } from "prosemirror-view";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { startDictation, writeDown, type DictationPlace, type DictationProblem } from "@/lib/accessibility/dictation";
import { readAloud, subscribeToVoices, turkishVoice } from "@/lib/accessibility/read-aloud";
import { selectParagraph, textFromCaret, writeAtCaret } from "@/lib/writer/editor/speech";

const noVoice = () => null;

/** Metni sesli okuma ve söyleyerek yazma. İkisi aynı anda çalışmaz: mikrofon okunan sesi duymasın. */
export function useSpeech(view: EditorView | null) {
  const voice = useSyncExternalStore(subscribeToVoices, turkishVoice, noVoice);
  const [mode, setMode] = useState<"idle" | "reading" | "listening">("idle");
  const [guess, setGuess] = useState("");
  const [problem, setProblem] = useState<DictationProblem | null>(null);
  const halt = useRef<(() => void) | null>(null);

  const stop = useCallback(() => {
    halt.current?.();
    halt.current = null;
    setMode("idle");
    setGuess("");
  }, []);
  useEffect(() => () => halt.current?.(), [view]);

  const read = useCallback(() => {
    if (!view || !voice) return;
    stop();
    setProblem(null);
    const { paragraphs, first } = textFromCaret(view.state);
    setMode("reading");
    halt.current = readAloud(
      paragraphs,
      voice,
      (index) => first !== null && selectParagraph(view, first + index),
      stop,
    );
  }, [stop, view, voice]);

  const listen = useCallback(
    (place: DictationPlace) => {
      if (!view?.editable) return;
      stop();
      setProblem(null);
      setMode("listening");
      view.focus();
      halt.current = startDictation({
        place,
        onHeard: (text) => writeAtCaret(view, (before) => writeDown(text, before)),
        onGuess: setGuess,
        onEnd: (ended) => {
          halt.current = null;
          setMode("idle");
          setGuess("");
          setProblem(ended);
        },
      });
    },
    [stop, view],
  );

  return { voice, mode, guess, problem, read, listen, stop };
}

export type Speech = ReturnType<typeof useSpeech>;
