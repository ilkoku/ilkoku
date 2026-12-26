"use client";

import type { Command, EditorState } from "prosemirror-state";
import type { EditorView } from "prosemirror-view";
import { useCallback, useEffect, useRef, useState } from "react";

import { wantsStillness } from "@/lib/accessibility/stillness";
import { enter, eraseBefore, indentBackward, indentForward, insertText } from "@/lib/writer/editor/commands";
import { createKeySound, type KeySound } from "@/lib/writer/typewriter/sound";

import { command } from "./keyboard";
import { depthOf, type MachineHandle } from "./Machine";
import { useShift } from "./use-shift";

type TypewriterOptions = {
  isOn: boolean;
  hasMotion: boolean;
  hasSound: boolean;
  /** Araçlar çekildi, yazar yazıyor. */
  isTyping: boolean;
  /** Dikkat Modu: yazmasa da, metnin ortasında da daktilonun başında kalır. */
  isConstant: boolean;
  /** Sekme tuşu yalnız biçim alan parçalarda satır başını içeri alır. */
  canFormat: boolean;
  hasStickyShift: boolean;
};

/**
 * Yazılan satırın ekrandaki yeri, görünen yüksekliğe oranı. Geniş ekranda daktilo pencerenin altına
 * oturacak kadar aşağı iner; telefonda klavyenin üstünde kâğıda yer kalsın diye sabittir.
 */
const strikeLine = { narrow: 0.57, highest: 0.43, lowest: 0.72 };
/** Satır boyunca kâğıdın sola kayması, piksel. Gerçeğinde satır kadardır; o kadarı göz yorar. */
const drift = 56;
const bellPlace = 0.86;

/** Yazının sonunda mı? Ortasına ekleme yaparken alttaki satırlar görünsün diye daktilo çekilir. */
const isAtEnd = ({ doc, selection }: EditorState) =>
  doc.textBetween(selection.head, doc.content.size, "\n").trim() === "";

/** Vuruş çizgisine gelecek satırın altı; boş bölümde davetin son satırı da görünür. */
function bottomOf(editor: EditorView) {
  const { bottom } = editor.coordsAtPos(editor.state.selection.head);
  const invitation = editor.dom.querySelector<HTMLElement>("[data-placeholder]");
  if (!invitation) return bottom;
  const { top, height } = invitation.getBoundingClientRect();
  return Math.max(bottom, top + (invitation.scrollHeight * height) / invitation.offsetHeight);
}

/**
 * Daktilo: yazılan satır ekranda hep aynı yükseklikte kalır, kâğıt onun altından kayar. Kâğıdın
 * kendisi değil yalnız ekrandaki yeri değiştiği için sayfa sonlarına dokunmaz.
 */
export function useTypewriter(options: TypewriterOptions) {
  const { isOn, hasMotion, hasSound, isTyping, isConstant, canFormat, hasStickyShift } = options;
  const { shift: letterCase, advance, lock, applyTo, letterOf } = useShift({ isSticky: hasStickyShift });
  const [isMidText, setIsMidText] = useState(false);
  const paper = useRef<HTMLDivElement>(null);
  const machine = useRef<MachineHandle>(null);
  const shift = useRef({ x: 0, y: 0 });
  const line = useRef({ top: 0, length: 0, hasRung: false });
  const view = useRef<EditorView>(null);
  const sound = useRef<KeySound>(null);
  const strike = useRef({ line: 0, isSelecting: false });

  const move = useCallback(
    (x: number, y: number, duration: number) => {
      shift.current = { x, y };
      const sheet = paper.current;
      if (!sheet) return;
      sheet.style.transition = duration === 0 || wantsStillness() ? "none" : `transform ${duration}ms cubic-bezier(0.3, 0.9, 0.4, 1)`;
      sheet.style.transform = x === 0 && y === 0 ? "" : `translate(${x}px, ${y}px)`;
    },
    [],
  );

  /** İmlecin satırını vuruş çizgisine getirir. */
  const align = useCallback(
    (duration: number) => {
      const sheet = paper.current;
      const editor = view.current;
      if (!sheet?.parentElement || !editor) return null;
      const box = sheet.getBoundingClientRect();
      const caret = editor.coordsAtPos(editor.state.selection.head);
      const text = editor.dom.getBoundingClientRect();
      const screen = window.visualViewport;
      const screenTop = screen?.offsetTop ?? 0;
      const height = screen?.height ?? window.innerHeight;
      const isWide = window.innerWidth > 768;
      const page = sheet.firstElementChild?.getBoundingClientRect().width ?? box.width;
      const { narrow, highest, lowest } = strikeLine;
      const target =
        screenTop +
        (isWide ? Math.min(height * lowest, Math.max(height * highest, height - depthOf(page))) : height * narrow);
      // Kâğıdın kaymadan önceki yeri; süren kayma ölçüyü bozmasın diye üst öğesinden hesaplanır.
      const rest = sheet.parentElement.getBoundingClientRect().top + sheet.offsetTop;
      const place = Math.min(1, Math.max(0, (caret.left - text.left) / text.width));
      const x = hasMotion && isWide && !wantsStillness() ? (0.5 - place) * drift : 0;
      move(x, target - (rest + bottomOf(editor) - box.top), duration);
      strike.current.line = target;
      machine.current?.place({
        line: target,
        paper: page,
        middle: sheet.parentElement.getBoundingClientRect().left + sheet.offsetLeft + box.width / 2,
        drift: x,
        duration,
      });
      return place;
    },
    [hasMotion, move],
  );

  /** Araçlar dönünce kâğıt sayfadaki yerine iner; okunan satır ekranda olabildiğince yerinde kalır. */
  const release = useCallback(() => {
    const { x, y } = shift.current;
    if (x === 0 && y === 0) return;
    const before = window.scrollY;
    window.scrollBy({ top: -y, behavior: "instant" });
    move(x, y + (window.scrollY - before), 0);
    void paper.current?.offsetHeight;
    move(0, 0, 500);
  }, [move]);

  const isActive = isOn && (isTyping || isConstant);
  useEffect(() => {
    if (!isActive) return release();
    align(700);
  }, [isActive, align, release]);

  useEffect(() => {
    if (!isActive) return;
    const onResize = () => align(200);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => window.visualViewport?.removeEventListener("resize", onResize);
  }, [isActive, align]);

  // Fareyle seçim yaparken kâğıt elin altından kaymaz, bırakınca satır yerine gelir.
  // Tekerlek kâğıdı döndürür: yazar önceki satırlara bakıp yazmaya kaldığı yerden devam eder.
  useEffect(() => {
    if (!isActive || !isConstant) return;
    const state = strike.current;
    const onDown = () => {
      state.isSelecting = true;
    };
    const onUp = ({ target }: PointerEvent) => {
      state.isSelecting = false;
      if (target instanceof Node && paper.current?.contains(target)) align(260);
    };
    const onWheel = (event: WheelEvent) => {
      const sheet = paper.current?.getBoundingClientRect();
      if (!sheet || event.ctrlKey || (event.target instanceof Element && event.target.closest("[data-tools]"))) return;
      event.preventDefault();
      const { line: target } = state;
      const step = Math.min(Math.max(-event.deltaY, target - sheet.bottom), target - sheet.top);
      move(shift.current.x, shift.current.y + step, 0);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      state.isSelecting = false;
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("wheel", onWheel);
    };
  }, [isActive, isConstant, align, move]);

  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Tab") machine.current?.press(command.tab);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isActive]);

  useEffect(() => {
    if (!isOn || !hasSound) return;
    sound.current = createKeySound();
    return () => {
      sound.current?.close();
      sound.current = null;
    };
  }, [isOn, hasSound]);

  /** Yazı alanı kurulunca ve her değişiklikte. */
  const onChange = useCallback(
    (editor: EditorView, isEdited: boolean) => {
      view.current = editor;
      const { head } = editor.state.selection;
      const length = editor.state.doc.content.size;
      setIsMidText(!isAtEnd(editor.state));
      if (!isEdited) {
        line.current.length = length;
        if (isActive && isConstant && !strike.current.isSelecting) align(200);
        return;
      }
      const added = length - line.current.length;
      const character = added === 1 ? editor.state.doc.textBetween(head - 1, head) : "";
      const top = editor.coordsAtPos(head).top - editor.dom.getBoundingClientRect().top;
      const isNewLine = added > 0 && top - line.current.top > 4;

      if (added > 0 && added < 3) {
        machine.current?.press(character || command.enter);
        if (isNewLine) sound.current?.comeBack();
        else sound.current?.strike(character === " ");
      } else if (added < 0) {
        machine.current?.press(command.erase);
        sound.current?.strike(true);
      }

      const place = isActive ? align(isNewLine ? 240 : 90) : null;
      const hasRung = !isNewLine && line.current.hasRung;
      const rings = place !== null && place > bellPlace && !hasRung && !isNewLine;
      if (rings) {
        sound.current?.bell();
        machine.current?.ring();
      }
      line.current = { top, length, hasRung: hasRung || rings };
    },
    [align, isActive, isConstant],
  );

  /** Resimdeki tuşa basılınca. */
  const onKey = useCallback(
    (sign: string) => {
      const editor = view.current;
      if (sign === command.shift || sign === command.lock) {
        machine.current?.press(sign);
        return sign === command.shift ? advance() : lock();
      }
      if (!editor?.editable) return;
      const run = (action: Command) => action(editor.state, editor.dispatch, editor);
      if (sign === command.tab) {
        machine.current?.press(sign);
        if (canFormat) run(letterCase.isHeld || letterCase.latch !== "off" ? indentBackward : indentForward);
      } else if (sign === command.enter) run(enter);
      else if (sign === command.erase) run(eraseBefore);
      else run(insertText(sign === command.space ? sign : letterOf(sign)));
      if (!editor.hasFocus()) editor.focus();
    },
    [advance, canFormat, letterCase, letterOf, lock],
  );

  const held = [
    ...(letterCase.isHeld || letterCase.latch === "once" ? [command.shift] : []),
    ...(letterCase.hasCaps || letterCase.latch === "locked" ? [command.lock] : []),
  ];

  return { paper, machine, held, isShown: isActive && (isConstant || !isMidText), onChange, onKey, onText: applyTo };
}
