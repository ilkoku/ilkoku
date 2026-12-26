"use client";

import type { EditorState, Transaction } from "prosemirror-state";
import type { EditorView } from "prosemirror-view";
import { useEffect, useState } from "react";

import { matchesIn, matchIndex, replaceMatches, search, selectMatch } from "@/lib/writer/editor/search";

import styles from "./toolbar.module.css";

type FindPanelProps = { view: EditorView; state: EditorState; onClose: () => void };

export function FindPanel({ view, state, onClose }: FindPanelProps) {
  const [text, setText] = useState("");
  const [replacement, setReplacement] = useState("");
  const matches = matchesIn(state).length;
  const index = matchIndex(state);

  // Panel kapanınca ya da başka parçaya geçince vurgular silinir.
  useEffect(
    () => () => {
      if (!view.isDestroyed) view.dispatch(search(view.state, ""));
    },
    [view],
  );

  const dispatch = (transaction: Transaction | null) => transaction && view.dispatch(transaction);
  const find = (wanted: string) => {
    setText(wanted);
    dispatch(search(view.state, wanted));
  };
  const go = (step: 1 | -1) => dispatch(selectMatch(view.state, step));
  const replace = () => {
    dispatch(replaceMatches(view.state, replacement, "selected"));
    go(1);
  };

  return (
    <search className={styles.find}>
      <input
        type="search"
        value={text}
        placeholder="Bul"
        aria-label="Aranacak metin"
        autoFocus
        onChange={(event) => find(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") go(event.shiftKey ? -1 : 1);
          if (event.key === "Escape") onClose();
        }}
      />
      <output>{text ? `${index + 1} / ${matches}` : "—"}</output>
      <button type="button" aria-label="Önceki eşleşme" disabled={matches === 0} onClick={() => go(-1)}>
        ↑
      </button>
      <button type="button" aria-label="Sonraki eşleşme" disabled={matches === 0} onClick={() => go(1)}>
        ↓
      </button>
      <input
        value={replacement}
        placeholder="Yerine yaz"
        aria-label="Yerine yazılacak metin"
        onChange={(event) => setReplacement(event.target.value)}
      />
      <button type="button" disabled={!view.editable || index < 0} onClick={replace}>
        Değiştir
      </button>
      <button
        type="button"
        disabled={!view.editable || matches === 0}
        onClick={() => dispatch(replaceMatches(view.state, replacement, "all"))}
      >
        Tümünü değiştir
      </button>
      <button type="button" aria-label="Aramayı kapat" onClick={onClose}>
        ×
      </button>
    </search>
  );
}
