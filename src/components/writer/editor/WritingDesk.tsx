"use client";

import type { EditorState } from "prosemirror-state";
import type { EditorView } from "prosemirror-view";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useTransition, type PointerEvent } from "react";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { AccessibilityControls } from "@/components/accessibility/AccessibilityControls";
import { SpeechStatus } from "@/components/accessibility/SpeechStatus";
import { usePageAccessibility } from "@/components/accessibility/use-page-accessibility";
import { useSpeech } from "@/components/accessibility/use-speech";
import { accessibility as accessibilityTexts } from "@/content/accessibility";
import { messages } from "@/content/account";
import { classification as classificationTexts, dailyGoal, hasTemplateText, writingDesk as texts } from "@/content/writer";
import { countWords } from "@/lib/words";
import { prepareBackground, type Background, type PreparedBackground } from "@/lib/writer/atmosphere/background";
import { calmMood, highContrast, moodStyle, type Mood } from "@/lib/writer/atmosphere/moods";
import type { DeskSettings } from "@/lib/writer/desk-settings";
import { fromDocument, textOf, toDocument } from "@/lib/writer/editor/document";
import { geometryOf, measureLayout } from "@/lib/writer/editor/paging";
import { widths } from "@/lib/writer/editor/preferences";
import { readPlayer } from "@/lib/writer/music";
import type { Classification, ItemText, Outcome, Outline } from "@/lib/writer/types";
import {
  addChapterAction,
  addSectionAction,
  emptyTrashAction,
  openItemAction,
  prepareBookAction,
  publishBookAction,
  reopenItemAction,
  reorderItemsAction,
  restoreItemAction,
  saveClassificationAction,
  saveItemAction,
  trashItemAction,
} from "@/server/writer/book-actions";
import { removeBackgroundAction, saveBackgroundAction } from "@/server/writer/desk-actions";

import { Arrival } from "../atmosphere/Arrival";
import { AtmosphereControls } from "../atmosphere/AtmosphereControls";
import { moodFonts } from "../atmosphere/fonts";
import { OwnBackground } from "../atmosphere/OwnBackground";
import { Scene } from "../atmosphere/Scene";
import { MusicDock } from "../music/MusicDock";
import { Machine } from "../typewriter/Machine";
import { useTypewriter } from "../typewriter/use-typewriter";
import styles from "./desk.module.css";
import { DeskMenu } from "./DeskMenu";
import { FocusMenu } from "./FocusMenu";
import { Manuscript } from "./Manuscript";
import manuscript from "./manuscript.module.css";
import { OutlinePanel } from "./OutlinePanel";
import { PublishPreview, type MeasuredItem } from "./PublishPreview";
import { Statistics } from "./Statistics";
import { Toolbar } from "./Toolbar";
import { StaleNotice } from "./StaleNotice";
import { useAnswers } from "./use-answers";
import { useAutosave } from "./use-autosave";
import { useDeskSettings } from "./use-desk-settings";
import { useMediaQuery } from "./use-media-query";
import { useQuiet } from "./use-quiet";

type WritingDeskProps = {
  work: {
    id: string;
    slug: string;
    title: string;
    genre: string | null;
    guideHref: string | null;
    coverUrl: string | null;
    classification: Classification;
    isPublished: boolean;
    /** Pasif eser yayında olsa da okurlara görünmez. */
    isActive: boolean;
    /** Kilitli bölümleri yalnız eseri edinen okurlar açar. */
    isPaid: boolean;
  };
  /** Türün ortamı ve sözleri. */
  genreMood: Mood;
  outline: Outline;
  item: ItemText;
  /** İmleç açılan parçanın sonunda bekler; kaldığı yerden devam eden yazar için. */
  startsAtEnd: boolean;
  /** Bu ekran açılırken bugün yazılmış kelime ve yazma günü sayısı. */
  wordsToday: number;
  writingDays: number;
  /** Yazarın hesabındaki ekran ayarları ve kendi arka planı. */
  settings: DeskSettings | null;
  background: Background | null;
};

/** Tarayıcıda küçültülen görsel, kaydedilecek haliyle. */
function formOf({ image, focus, isSmall }: PreparedBackground) {
  const form = new FormData();
  form.set("image", image);
  form.set("x", String(focus.x));
  form.set("y", String(focus.y));
  form.set("isSmall", String(isSmall));
  return form;
}

const titleOf = ({ items }: Outline, itemId: string) => items.find(({ id }) => id === itemId)?.title ?? "";
const sumWords = ({ items }: Pick<Outline, "items">) => items.reduce((total, { words }) => total + words, 0);
/** Kitabın öteki sayfalarda da yazan kelime sayısı: yalnız bölümler. */
const chapterWords = ({ items }: Outline) => sumWords({ items: items.filter(({ kind }) => kind === "chapter") });

function missingIn({ rating, warnings, confirmed }: Classification, { items }: Outline): string[] {
  const { missing } = classificationTexts;
  return [
    ...(rating === "unrated" ? [missing.rating] : []),
    ...(rating !== "all_ages" && rating !== "unrated" && warnings.length === 0 ? [missing.warnings] : []),
    ...(confirmed ? [] : [missing.confirmed]),
    ...items.filter(({ kind, words }) => kind === "chapter" && words === 0).map(({ title }) => `“${title}” metni`),
    ...items.filter(({ hasTemplate }) => hasTemplate).map(({ title }) => missing.template(title)),
  ];
}

const icons = {
  accessibility: (
    <>
      <circle cx="12" cy="4.5" r="1.8" />
      <path d="M4.5 8.5 12 10l7.5-1.5M12 10v4.5m0 0-3 6m3-6 3 6" />
    </>
  ),
  atmosphere: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5ZM17 3v4m-2-2h4" />,
};

/** Kâğıdın yanına YouTube kutusunun sığması için iki yanda gereken yer, piksel. */
const playerRoom = 236;
const largeText = 1.25;

/** Yazı ekranı: kitabın yapısı, kâğıt, araçlar, kaydetme ve yayınlama. */
export function WritingDesk(props: WritingDeskProps) {
  const { work, genreMood, outline: opened, item: openedItem, wordsToday, writingDays } = props;
  const router = useRouter();
  const [outline, setOutline] = useState(opened);
  const [item, setItem] = useState(openedItem);
  const [title, setTitle] = useState(openedItem.title);
  const [editor, setEditor] = useState<{ view: EditorView; state: EditorState } | null>(null);
  const [classification, setClassification] = useState(work.classification);
  const [{ paper, atmosphere, accessibility }, changeSettings] = useDeskSettings(props.settings);
  usePageAccessibility(accessibility);
  const chosenMood = atmosphere.level === "off" ? calmMood : genreMood;
  const mood = accessibility.highContrast ? highContrast(chosenMood) : chosenMood;
  const hasMotion = atmosphere.hasMotion && !accessibility.stillness;
  const [hasArrived, setHasArrived] = useState(false);
  const onArrived = useCallback(() => setHasArrived(true), []);
  const isArriving = !hasArrived && mood.arrival !== "";
  const [background, setBackground] = useState(props.background);
  const [isMusicOpen, setIsMusicOpen] = useState(false);
  const player = isMusicOpen ? readPlayer(atmosphere.music) : null;
  const { isQuiet, onType, awaken } = useQuiet();
  const [hasFocusMode, setHasFocusMode] = useState(false);
  // YouTube çalarken görünür kalmak zorunda: kâğıdın yanına sığmıyorsa üstünde durur ve daktilo çekilir.
  const paperWidth = (widths[paper.width].width * paper.zoom * (accessibility.largeText ? largeText : 1)) / 100;
  const hasPlayerRoom = useMediaQuery(hasFocusMode ? `(min-width: ${paperWidth + playerRoom * 2}px)` : "(min-width: 80rem)");
  const typewriter = useTypewriter({
    isOn: atmosphere.hasTypewriter && (hasPlayerRoom || !player?.staysVisible),
    hasMotion,
    hasSound: atmosphere.hasKeySound,
    isTyping: isQuiet,
    isConstant: hasFocusMode,
    canFormat: item.kind === "chapter",
    hasStickyShift: accessibility.stickyShift,
  });
  const speech = useSpeech(editor?.view ?? null);
  const [isReadinessOpen, setIsReadinessOpen] = useState(false);
  const [preview, setPreview] = useState<{ items: MeasuredItem[]; isPublished: boolean } | null>(null);
  const [problem, setProblem] = useState("");
  /** Son işlemin sonucu; ekran okuyucuya söylenir, `isShown` ise ekranda da yazar. */
  const [notice, setNotice] = useState({ text: "", isShown: false });
  const [isPublished, setIsPublished] = useState(work.isPublished);
  const [isActive, setIsActive] = useState(work.isActive);
  /** İmleci ekran açılır açılmaz metnin sonunda duran parça. */
  const [enteredId, setEnteredId] = useState(props.startsAtEnd ? openedItem.id : "");
  /** Yazarın yazmadığı, hazır sayfayla gelen ya da çöpe giden kelimeler günün hedefine sayılmaz. */
  const [uncounted, setUncounted] = useState(0);
  const [isBusy, startTransition] = useTransition();
  // Düğmeler iş sürerken kapatılmaz, yoksa klavyenin odağı kaybolur; ikinci basış burada yok sayılır.
  const startWork = (task: () => Promise<void>) => {
    if (!isBusy) startTransition(task);
  };

  // Kaydedilecek olan ekrandaki son haldir; kayıt işlevi her tuşta yeniden kurulmasın diye burada durur.
  const draft = useRef({ item: openedItem, title: openedItem.title, version: openedItem.version, state: null as EditorState | null });
  const send = useCallback(async (overwrite: boolean) => {
    const { item: current, title: currentTitle, version, state } = draft.current;
    const text = state ? fromDocument(state.doc) : current;
    const result = await saveItemAction(work.id, current.id, {
      title: currentTitle,
      content: text.content,
      formatting: current.kind === "chapter" ? text.formatting : null,
      seen: overwrite ? null : version,
    });
    if (result.ok && !result.value.isStale) draft.current.version = result.value.version;
    return result;
  }, [work.id]);
  const { status, savedAt, error: saveError, markEdited, save, discard } = useAutosave(send, openedItem.updatedAt);

  const text = useMemo(() => (editor ? textOf(editor.state.doc) : openedItem.content), [editor, openedItem]);
  const measuredText = useDeferredValue(text);
  const words = useMemo(() => countWords(measuredText), [measuredText]);

  const live: Outline = {
    ...outline,
    items: outline.items.map((entry) =>
      entry.id === item.id && !entry.isAutomatic
        ? { ...entry, title, words, hasTemplate: hasTemplateText(entry.kind, measuredText) }
        : entry,
    ),
  };
  const missing = missingIn(classification, live);

  /** Önce yazılanı kaydeder, sonra işlemi yapar; ikisi de yarım kalırsa ekran olduğu gibi durur. */
  const perform = <Value,>(action: () => Promise<Outcome<Value>>, onDone: (value: Value) => void | Promise<void>) =>
    startWork(async () => {
      setProblem("");
      setNotice({ text: "", isShown: false });
      if (!(await save())) return;
      try {
        const result = await action();
        if (result.ok) await onDone(result.value);
        else setProblem(result.message);
      } catch {
        setProblem(messages.failed);
      }
    });

  /** Kapanan parçanın yazılmış hali listede kalır; yoksa liste ekran açılırkenki haline dönerdi. */
  const keepWritten = () => {
    const { item: left, title: leftTitle, state } = draft.current;
    const written = state ? textOf(state.doc) : left.content;
    setOutline((current) => ({
      ...current,
      items: current.items.map((entry) =>
        entry.id === left.id && !entry.isAutomatic
          ? { ...entry, title: leftTitle, words: countWords(written), hasTemplate: hasTemplateText(entry.kind, written) }
          : entry,
      ),
    }));
  };
  const show = (next: ItemText) => {
    keepWritten();
    draft.current = { item: next, title: next.title, version: next.version, state: null };
    setEditor(null);
    setItem(next);
    setTitle(next.title);
    window.history.replaceState(null, "", `?parca=${next.id}`);
  };
  const load = async (itemId: string) => {
    const result = await openItemAction(work.id, itemId);
    if (result.ok) show(result.value);
    else setProblem(result.message);
  };
  /** Yapı değişince: kitabın kelimesi yazılmadan değiştiyse fark hedefe yansımaz. */
  const replaceOutline = (next: Outline) => {
    setUncounted((words) => words + sumWords(next) - sumWords(live));
    setOutline(next);
  };
  const update = ({ outline: next }: { outline: Outline }) => {
    replaceOutline(next);
    if (next.items.some(({ id }) => id === item.id)) return;
    // Açık olan parça kitaptan çıktı; onun yerine gelen açılır.
    const place = outline.items.findIndex(({ id }) => id === item.id);
    return load(next.items[Math.min(place, next.items.length - 1)].id);
  };
  const updateAndOpen = ({ outline: next, itemId }: { outline: Outline; itemId: string }) => {
    replaceOutline(next);
    setEnteredId(itemId);
    setNotice({ text: texts.outline.opened(titleOf(next, itemId)), isShown: false });
    return load(itemId);
  };
  /** Silinen ya da geri gelen öğe yayındaki kitabı okurlara kapatır; yazar bunu ekranda görür. */
  const announceChange = (text: string) => {
    setNotice({ text: isPublished ? `${text} ${texts.outline.closed}` : text, isShown: isPublished });
    setIsPublished(false);
  };

  const onEditorChange = (view: EditorView, state: EditorState, isEdited: boolean) => {
    draft.current.state = state;
    setEditor({ view, state });
    typewriter.onChange(view, isEdited);
    if (!isEdited) return;
    markEdited();
    onType();
  };
  /** Görsel hemen görünür, sonra hesaba kaydedilir; kaydedilemezse nedeni panelde söylenir. */
  const onBackground = async (file: File | null) => {
    const prepared = file ? await prepareBackground(file) : null;
    if (file && !prepared) return texts.atmosphere.unreadable;
    if (background?.url.startsWith("blob:")) URL.revokeObjectURL(background.url);
    setBackground(prepared && { ...prepared, url: URL.createObjectURL(prepared.image) });
    if (prepared && atmosphere.level === "off") changeSettings({ atmosphere: { ...atmosphere, level: "full" } });
    const result = await (prepared ? saveBackgroundAction(formOf(prepared)) : removeBackgroundAction()).catch(
      () => ({ ok: false, message: messages.failed }) as const,
    );
    return result.ok ? "" : result.message;
  };
  const onTitle = (next: string) => {
    draft.current.title = next;
    setTitle(next);
    markEdited();
  };

  const onClassification = (next: Classification) => {
    setClassification(next);
    if (!next.confirmed) return;
    startTransition(async () => {
      const result = await saveClassificationAction(work.id, next).catch(() => ({ ok: false, message: messages.failed }) as const);
      setProblem(result.ok ? "" : result.message);
      if (!result.ok) setClassification({ ...next, confirmed: false });
    });
  };

  const openPreview = () =>
    perform(
      () => prepareBookAction(work.id),
      async ({ outline: next, items }) => {
        setOutline(next);
        const refreshed = items.find(({ id }) => id === item.id);
        if (item.isAutomatic && refreshed) show(refreshed);
        await document.fonts.ready;
        const geometry = geometryOf(paper);
        const measured = items.map((entry) => ({
          ...entry,
          layout: measureLayout(toDocument(entry.content, entry.formatting), geometry, manuscript.text),
        }));
        // Önizleme geçmişte kendi adımıdır; tarayıcının geri düğmesi yazı ekranından çıkarmaz, metne döndürür.
        window.history.pushState(null, "", window.location.href);
        setPreview({ items: measured, isPublished: false });
      },
    );
  const publish = () => {
    if (!preview) return;
    const measured = preview.items.map(({ id, updatedAt, layout }) => ({ id, updatedAt, layout }));
    perform(
      () => publishBookAction(work.id, measured),
      () => {
        setPreview({ ...preview, isPublished: true });
        setIsPublished(true);
        setIsActive(true);
      },
    );
  };
  const isPreviewing = preview !== null;
  useEffect(() => {
    if (!isPreviewing) return;
    const onBack = () => setPreview(null);
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [isPreviewing]);
  const startPublishing = () => {
    if (missing.length === 0) return openPreview();
    setHasFocusMode(false);
    setIsReadinessOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "s") return;
      event.preventDefault();
      void save();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [save]);

  const leave = (path: string) =>
    startWork(async () => {
      if (await save()) router.push(path);
    });
  const openSaved = () =>
    startWork(async () => {
      const result = await reopenItemAction(work.id, item.id).catch(() => ({ ok: false, message: messages.failed }) as const);
      if (!result.ok) return setProblem(result.message);
      discard();
      setOutline(result.value.outline);
      show(result.value.item);
    });
  const statusText = isPublished && status === "saved" ? texts.savedPublished : texts.status[status];
  const message = saveError && status === "failed" ? saveError : problem;

  const today = Math.max(0, wordsToday + sumWords(live) - sumWords(opened) - uncounted);
  const answers = useAnswers({ text, isTyping: status !== "saved", hasReachedGoal: today >= dailyGoal, itemId: item.id });
  const focusEditor = useCallback(() => editor?.view.focus(), [editor]);
  const enterFocus = () => {
    setHasFocusMode(true);
    editor?.view.focus();
  };
  const closeMusic = () => {
    setIsMusicOpen(false);
    focusEditor();
  };
  const leaveFocus = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    setHasFocusMode(false);
    focusEditor();
  };
  // Fare kâğıdın ya da daktilonun üstünde oynarken araçlar geri gelmez.
  const onPointerMove = ({ target }: PointerEvent) => {
    if (!(target instanceof Element && target.closest("[data-writing]"))) awaken();
  };

  const notes = [
    ...(isActive ? [] : [texts.publication.inactive]),
    ...(work.coverUrl ? [] : [texts.publication.noCover]),
    ...(work.isPaid ? [texts.publication.paid] : []),
  ];

  const accessibilityControls = (
    <AccessibilityControls
      preferences={accessibility}
      onPreferences={(next) => changeSettings({ accessibility: next })}
      speech={speech}
    />
  );
  const atmosphereControls = (
    <AtmosphereControls
      genre={work.genre}
      guideHref={work.guideHref}
      mood={mood}
      preferences={atmosphere}
      onPreferences={(next) => changeSettings({ atmosphere: next })}
      background={background}
      onBackground={onBackground}
      isMusicOpen={player !== null}
      onMusic={setIsMusicOpen}
    />
  );
  const toolbar = (
    <Toolbar
      view={editor?.view ?? null}
      state={editor?.state ?? null}
      canFormat={item.kind === "chapter"}
      preferences={paper}
      onPreferences={(next) => changeSettings({ paper: next })}
      isInMenu={hasFocusMode}
      onFocusMode={enterFocus}
    />
  );

  return (
    <div
      className={`${styles.desk} ${moodFonts}`}
      style={moodStyle(accessibility.readableFont ? { ...mood, display: calmMood.display } : mood)}
      data-focus={hasFocusMode}
      data-player={player?.staysVisible ? (hasPlayerRoom ? "beside" : "above") : undefined}
      data-quiet={isQuiet && !hasFocusMode}
      data-arriving={isArriving}
      onPointerMove={onPointerMove}
      onPointerDown={awaken}
      onWheel={awaken}
      onFocus={awaken}
    >
      <a
        href="#metin"
        className={styles.toText}
        onClick={(event) => {
          event.preventDefault();
          focusEditor();
        }}
      >
        {texts.toText}
      </a>
      {accessibility.highContrast ? null : background && atmosphere.level !== "off" ? (
        <OwnBackground background={background} isSoft={atmosphere.level === "soft"} />
      ) : mood.scene ? (
        <Scene
          name={mood.scene}
          isSoft={atmosphere.level === "soft"}
          hasMotion={hasMotion}
          answers={atmosphere.hasAnswers ? answers : 0}
        />
      ) : null}
      {isArriving ? <Arrival sentence={mood.arrival} onDone={onArrived} /> : null}
      {hasFocusMode ? (
        <FocusMenu
          summary={
            <>
              <p role="status">{statusText}</p>
              <p>{texts.focusMenu.words(words.toLocaleString("tr-TR"), today.toLocaleString("tr-TR"))}</p>
            </>
          }
          isSaving={status === "saving"}
          onSave={() => void save()}
          onLeave={leaveFocus}
          onReturn={focusEditor}
          sections={[
            { title: accessibilityTexts.title, content: accessibilityControls },
            { title: texts.tools.label, content: toolbar },
            { title: texts.atmosphere.title, content: atmosphereControls },
          ]}
        />
      ) : (
        <header className={styles.header}>
          <Link
            href="/"
            aria-label="İlkOku ana sayfası"
            onNavigate={(event) => {
              event.preventDefault();
              leave("/");
            }}
          >
            <Image src={logo} alt="" sizes="44px" priority />
          </Link>
          <div>
            <h1>{work.title}</h1>
            <p>{[title, work.genre].filter(Boolean).join(" · ")}</p>
          </div>
          <p className={styles.status} data-status={status} role="status">
            <span>{statusText}</span>
            <strong>🔥 {writingDays} gün</strong>
          </p>
          <div className={styles.menus}>
            <DeskMenu title={accessibilityTexts.title} icon={icons.accessibility}>
              {accessibilityControls}
            </DeskMenu>
            <DeskMenu title={texts.atmosphere.title} icon={icons.atmosphere}>
              {atmosphereControls}
            </DeskMenu>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.quiet} aria-disabled={isBusy} onClick={() => leave("/yazmaya-devam")}>
              ← {texts.back}
            </button>
            <button type="button" className={styles.outline} aria-disabled={isBusy || status === "saving"} onClick={() => void save()}>
              {texts.save}
            </button>
            <button type="button" className={styles.outline} aria-disabled={isBusy} onClick={openPreview}>
              {texts.preview}
            </button>
            <button type="button" aria-disabled={isBusy} onClick={startPublishing}>
              {isPublished ? texts.republish : texts.publish}
            </button>
          </div>
        </header>
      )}
      <SpeechStatus speech={speech} />
      {message ? (
        <p className={styles.problem} role="alert">
          {message}
        </p>
      ) : null}
      <p className={notice.isShown ? styles.notice : styles.spoken} role="status">
        {notice.text}
      </p>
      {status === "stale" ? (
        <StaleNotice isBusy={isBusy} onKeep={() => void save(true)} onOpenSaved={openSaved} />
      ) : null}

      {hasFocusMode ? null : toolbar}

      <main className={styles.layout}>
        <OutlinePanel
          outline={live}
          totalWords={chapterWords(live)}
          currentId={item.id}
          savedAt={savedAt}
          isBusy={isBusy}
          isPublished={isPublished}
          actions={{
            open: (itemId) => perform(() => openItemAction(work.id, itemId), show),
            addChapter: () => perform(() => addChapterAction(work.id), updateAndOpen),
            addSection: (kind) => perform(() => addSectionAction(work.id, kind), updateAndOpen),
            reorder: (ids, movedId) =>
              perform(
                () => reorderItemsAction(work.id, ids),
                (result) => {
                  setNotice({ text: texts.outline.moved(titleOf(live, movedId), ids.indexOf(movedId) + 1), isShown: false });
                  return update(result);
                },
              ),
            remove: (itemId) =>
              perform(
                () => trashItemAction(work.id, itemId),
                async (result) => {
                  await update(result);
                  announceChange(texts.outline.removed(titleOf(live, itemId)));
                },
              ),
            restore: (trashId) =>
              perform(
                () => restoreItemAction(work.id, trashId),
                async (result) => {
                  await updateAndOpen(result);
                  announceChange(texts.outline.restored(titleOf(result.outline, result.itemId)));
                },
              ),
            emptyTrash: () =>
              perform(
                () => emptyTrashAction(work.id),
                (result) => {
                  setNotice({ text: texts.outline.emptied, isShown: false });
                  return update(result);
                },
              ),
          }}
        />
        <Manuscript
          key={`${item.id}:${item.updatedAt}`}
          frame={typewriter.paper}
          item={item}
          workTitle={work.title}
          title={title}
          opening={mood.opening}
          startsAtEnd={item.id === enteredId}
          preferences={accessibility.largeText ? { ...paper, zoom: paper.zoom * largeText } : paper}
          isReadable={accessibility.readableFont}
          hasLineGuide={accessibility.lineGuide}
          onTitle={onTitle}
          onChange={onEditorChange}
          onText={typewriter.onText}
        />
        {player ? <MusicDock key={player.src} player={player} onClose={closeMusic} /> : null}
        <Machine
          isShown={typewriter.isShown}
          held={typewriter.held}
          hasVisibleBell={accessibility.visibleSignals}
          onKey={typewriter.onKey}
          handle={typewriter.machine}
        />
      </main>

      <footer className={styles.footer}>
        <Statistics
          words={words}
          characters={measuredText.length}
          totalWords={chapterWords(live)}
          wordsToday={today}
          classification={classification}
          onClassification={onClassification}
          missing={missing}
          isPublished={isPublished}
          isOpen={isReadinessOpen}
          onOpen={setIsReadinessOpen}
        />
      </footer>

      {preview ? (
        <PublishPreview
          work={work}
          items={preview.items}
          obstacle={missing.length > 0 ? `Yayınlamadan önce tamamla: ${missing.join(", ")}` : ""}
          error={problem}
          isPublishing={isBusy}
          notes={notes}
          isUpdate={isPublished}
          isPublished={preview.isPublished}
          onConfirm={publish}
          onClose={() => {
            if (preview) window.history.back();
          }}
        />
      ) : null}
    </div>
  );
}
