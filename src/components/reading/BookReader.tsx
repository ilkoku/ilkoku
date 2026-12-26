"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
} from "react";

import { readingPage } from "@/content/reader";
import type { BookItem, Manuscript } from "@/lib/reading/book";
import { isTextMark, type Mark } from "@/lib/reading/marks";
import {
  defaultPreferences,
  displayKey,
  displaySchema,
  positionKey,
  positionSchema,
  preferencesKey,
  preferencesSchema,
} from "@/lib/reading/preferences";
import { fitsSpread, layOutSheet } from "@/lib/reading/sheet";
import { firstOffsetFrom, hasSelection, selectedRange } from "@/lib/reading/text-point";
import { useStored } from "@/lib/use-stored";

import { BookPage, columnGap } from "./BookPage";
import { MarkTools } from "./MarkTools";
import { ReadingSettings } from "./ReadingSettings";
import styles from "./reader.module.css";
import { ToolIcon } from "./ToolIcon";
import topbar from "./topbar.module.css";
import { useMarks } from "./use-marks";
import { useQuietBars } from "./use-quiet-bars";
import { useReadingProgress } from "./use-reading-progress";

type Neighbour = { path: string; page: Manuscript | null };

type BookReaderProps = {
  slug: string;
  bookTitle: string;
  totalPages: number | null;
  manuscript: Manuscript;
  previous: Neighbour | null;
  next: Neighbour | null;
  bookPath: string;
  /** Üst çubuğun sunucuda hazırlanan parçaları. */
  bar: { exits: ReactNode; chapters: ReactNode; menu: ReactNode };
  /** Kitabın üstündeki satır: başlık ve editörün inceleme uyarısı. */
  intro: ReactNode;
  /** Kitabın altı: inceleme paneli ve yorumlar. */
  children: ReactNode;
  readerId: string;
  savedMarks: Mark[];
  /** Adresle istenen sayfa: 0 bölümün ilk sayfası, -1 son sayfası. Boşsa kaldığı yer açılır. */
  requestedPage: number | null;
  /** Hesapta kayıtlı ilerleme; okuma takibi olmayan üyelerde boş. */
  tracking: { percent: number | null; position: number; isLastChapter: boolean } | null;
};

/** Kitabın sığacağı alan ve bütün pencerenin genişliği. */
type Space = { width: number; height: number; window: number };

/** Metnin sayfalara dağılımı: kaç sayfa sürdüğü ve yazarın sayfalarının ilk hangisinin başında geçtiği. */
type Pagination = { count: number; authorPages: Map<number, number> };

const swipeDistance = 50;
/** Dokunuştan sonra gelen tıklamanın o dokunuşa ait sayıldığı süre. */
const tapTime = 1000;
/** Araç kutusunun, kitabı örtmeden durabildiği kenar boşluğu. */
const toolMargin = 184;

const withPage = (path: string, page: string) => `${path}${path.includes("?") ? "&" : "?"}sayfa=${page}`;

/** Bölümün `page` sırasındaki sayfası sağda mı? Kitapta tek sayılar sağda, çift sayılar soldadır. */
const isOnRight = (item: BookItem | undefined, page: number) => ((item?.startPage ?? 1) + page) % 2 === 1;

export function BookReader(props: BookReaderProps) {
  const { slug, bookTitle, totalPages, manuscript, previous, next, readerId, requestedPage, tracking } = props;
  const { item } = manuscript;
  const marks = useMarks(slug, item.marksId, props.savedMarks);
  const router = useRouter();
  const pathname = usePathname();

  const [preferences, setPreferences] = useStored(preferencesKey, preferencesSchema, defaultPreferences);
  const [display, setDisplay] = useStored<"spread" | "single">(displayKey, displaySchema, "spread");
  const [lastPlace, setLastPlace] = useStored(positionKey(readerId, slug), positionSchema, null);

  const [screen, setScreen] = useState<Space | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [turnedTo, setTurnedTo] = useState<number | null>(null);
  /** Önceki bölümün son sayfası; ancak o bölüm de ekrana dizilince bilinir. */
  const [previousEnd, setPreviousEnd] = useState<{ layoutKey: string; page: number } | null>(null);
  const [hasTools, setHasTools] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const touchStart = useRef(0);
  const touchedAt = useRef(-Infinity);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () =>
      setScreen({
        width: element.clientWidth,
        height: window.innerHeight,
        window: document.documentElement.clientWidth,
      });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const canSpread = screen !== null && fitsSpread(screen);
  const isSpread = canSpread && display === "spread";
  const sheet = screen && layOutSheet(screen, preferences, manuscript.authorPage, isSpread ? 2 : 1);
  const pageStep = sheet ? sheet.body.width + columnGap : 1;
  const lineHeight = sheet?.lineHeight ?? 0;
  const toolsPlace =
    screen && sheet && (screen.window - sheet.width * (isSpread ? 2 : 1)) / 2 >= toolMargin ? "side" : "strip";
  const layoutKey = sheet ? JSON.stringify(sheet) : "";

  useLayoutEffect(() => {
    const element = text.current;
    if (!element || !layoutKey) return;
    const { left, top } = element.getBoundingClientRect();
    const columnOf = (rect: DOMRect | undefined) => (rect ? Math.max(0, Math.round((rect.left - left) / pageStep)) : 0);

    const authorPages = new Map(
      [...element.querySelectorAll<HTMLElement>("[data-page]")].map((mark) => {
        const rect = mark.getBoundingClientRect();
        // İşaret satır ortasında olabilir; sütun numarası bu yüzden aşağı yuvarlanır.
        const column = Math.max(0, Math.floor((rect.left - left + 1) / pageStep));
        const startsColumn = rect.top - top < lineHeight;
        return [startsColumn ? column : column + 1, Number(mark.dataset.page)];
      }),
    );
    const count = columnOf([...(element.lastElementChild?.getClientRects() ?? [])].at(-1)) + 1;
    // Sayfa sayısı ancak metin ekrana dizilince bilinir.
    setPagination({ count, authorPages });
  }, [layoutKey, pageStep, lineHeight, manuscript]);

  const count = pagination?.count ?? 1;
  const savedPosition = lastPlace?.item === item.id ? lastPlace.at : (tracking?.position ?? 0);
  const position = turnedTo ?? savedPosition;
  const page =
    turnedTo === null && requestedPage !== null
      ? Math.min(count - 1, Math.max(0, requestedPage < 0 ? count + requestedPage : requestedPage))
      : Math.min(count - 1, Math.floor(position * count + 0.0001));

  const isRightPage = isOnRight(item, page);
  const first = isSpread && isRightPage ? page - 1 : page;
  const last = isSpread ? first + 1 : page;

  const visiblePage = Math.min(count - 1, Math.max(0, first));
  const isTracked = tracking !== null && item.chapter !== null;
  const progress = useReadingProgress({
    isTracked,
    chapterId: item.id,
    savedPercent: tracking?.percent ?? null,
    isLastChapter: tracking?.isLastChapter ?? false,
    position: Math.ceil((visiblePage / count) * 100),
    chapterPercent: pagination ? Math.round(((Math.min(last, count - 1) + 1) / count) * 100) : 0,
  });
  const isBookEnd = last >= count - 1 && !next;
  const { isQuiet, hush, toggle } = useQuietBars({
    room,
    stage,
    // Kitap bitince okur nereye gideceğini, oturumu kapanınca ilerlemesinin yazılmadığını görsün diye çubuklar kalır.
    isHeld: hasTools || progress.isSignedOut || marks.draft !== null || (pagination !== null && isBookEnd),
  });

  // Komşu bölümün sayfası yalnız kitaptaki yerine denk geliyorsa karşı sayfada durur; yoksa sayfa boş kalır.
  const showsPrevious =
    isSpread &&
    first < 0 &&
    Boolean(previous?.page) &&
    !(previousEnd?.layoutKey === layoutKey && isOnRight(previous?.page?.item, previousEnd.page));
  const showsNext = isSpread && last >= count && Boolean(next?.page) && isOnRight(next?.page?.item, 0);

  // Karşı sayfada görünmüş sayfa, bölüm değişince bir daha açılmaz.
  const previousHref = previous && withPage(previous.path, showsPrevious ? "sondan-onceki" : "son");
  const nextHref = next && withPage(next.path, showsNext ? "2" : "1");

  const goTo = useCallback(
    (target: number) => {
      const at = target / count;
      setTurnedTo(at);
      setLastPlace({ item: item.id, at });
    },
    [count, item.id, setLastPlace],
  );

  useEffect(() => {
    if (turnedTo === null) return;
    // Adresteki sayfa isteği kalsaydı yenileyince okunan yer değil, o sayfa açılırdı.
    const address = new URL(window.location.href);
    if (address.searchParams.has("sayfa")) {
      address.searchParams.delete("sayfa");
      window.history.replaceState(null, "", address);
    }
    // Sayfanın dibindeki düğmeyle çevrilince yeni sayfa başından okunur.
    if ((stage.current?.getBoundingClientRect().top ?? 0) < 0) stage.current?.scrollIntoView({ block: "start" });
  }, [turnedTo]);

  const onPreviousMeasured = useCallback((page: number) => setPreviousEnd({ layoutKey, page }), [layoutKey]);

  const goBack = first <= 0 ? previousHref && (() => router.push(previousHref)) : () => goTo(Math.max(0, first - 1));
  const goForward = last >= count - 1 ? nextHref && (() => router.push(nextHref)) : () => goTo(last + 1);
  const turns = useRef({ goBack, goForward });

  useEffect(() => {
    turns.current = { goBack, goForward };
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isTyping = event.target instanceof Element && event.target.closest("input, textarea, select");
      if (isTyping || event.altKey || event.ctrlKey || event.metaKey) return;
      const turn = { ArrowLeft: turns.current.goBack, ArrowRight: turns.current.goForward }[event.key];
      if (!turn) return;
      hush();
      turn();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hush]);

  const onTouchEnd = (event: TouchEvent) => {
    if (marks.tool) return;
    const distance = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) < swipeDistance) return;
    const turn = distance > 0 ? goBack : goForward;
    if (!turn) return;
    hush();
    turn();
  };

  // Fareyle yapılan seçim bırakılınca işlenir; dokunmatikte seçim bitince kutudaki düğmeye basılır.
  const onPointerUp = ({ pointerType }: PointerEvent) => {
    if (pointerType === "mouse" && marks.tool && isTextMark(marks.tool) && hasSelection())
      marks.applySelection(selectedRange());
  };
  const onPageClick = ({ target, clientX, clientY }: MouseEvent) => {
    if (target instanceof Element) marks.touch(target, clientX, clientY);
  };
  // Dokunmatikte sayfaya dokunmak çubukları getirir ya da çeker; işaretli metne dokunmak işareti açar.
  // Safari dokunuşu tıklama olayında bildirmez; bu yüzden az önce dokunulmuş mu diye bakılır.
  const onStageClick = ({ target, timeStamp }: MouseEvent) => {
    const isTouch = timeStamp - touchedAt.current < tapTime;
    if (!isTouch || marks.tool || !(target instanceof Element) || target.closest("button, [data-marks]")) return;
    toggle();
  };

  /** İşaretin bulunduğu sayfayı açar. */
  const showMark = ({ id }: Mark) => {
    const element = text.current;
    const rect = element?.querySelector(`[data-marks~="${id}"]`)?.getClientRects()[0];
    if (element && rect) goTo(Math.max(0, Math.floor((rect.left - element.getBoundingClientRect().left + 1) / pageStep)));
  };

  /** Dokunmadan işaret koyar: açık sayfanın ilk harfine. */
  const markPageStart = () => {
    const element = text.current;
    if (!element) return;
    const at = firstOffsetFrom(element, element.getBoundingClientRect().left + visiblePage * pageStep);
    if (at !== null) marks.markPoint(at);
  };

  /** Sayfanın, yazarın yayınladığı kitaptaki numarası. */
  const bookPageOf = (column: number) => {
    if (item.startPage === null) return null;
    let number = item.startPage;
    for (const [start, authorPage] of pagination?.authorPages ?? []) if (start <= column) number = authorPage;
    return number;
  };
  const bookPage = bookPageOf(visiblePage);

  const renderPage = (column: number) => {
    if (!sheet) return null;
    const common = { sheet, bookTitle, watermark: readerId };
    if (column < 0 || column >= count) {
      const neighbour = column < 0 ? showsPrevious && previous?.page : showsNext && next?.page;
      return neighbour ? (
        <FacingPage
          key={column}
          {...common}
          manuscript={neighbour}
          pageStep={pageStep}
          column={column < 0 && previousEnd?.layoutKey === layoutKey ? previousEnd.page : 0}
          onMeasure={column < 0 ? onPreviousMeasured : undefined}
        />
      ) : (
        <div key={column} className={styles.blank} style={{ width: sheet.width, height: sheet.height }} />
      );
    }
    return (
      <BookPage
        key={column}
        {...common}
        manuscript={manuscript}
        column={column}
        number={bookPageOf(column) ?? column + 1}
        textRef={column === visiblePage ? text : undefined}
        isDecorative={column !== visiblePage}
        marks={marks.marks}
      />
    );
  };

  const settings = (
    <ReadingSettings
      preferences={preferences}
      onChange={setPreferences}
      hasAuthorPages={manuscript.authorPage !== null}
      // İki sayfa yan yana sığmıyorsa seçilecek bir görünüm de yoktur.
      display={canSpread ? { value: display, onChange: setDisplay } : null}
    />
  );
  const toolsButton = (
    <button
      type="button"
      className={topbar.toggle}
      aria-expanded={hasTools}
      onClick={() => {
        if (hasTools) marks.close();
        setHasTools(!hasTools);
      }}
    >
      <ToolIcon name="highlight" />
      <span>{readingPage.marks.title}</span>
    </button>
  );

  return (
    <div ref={room} className={styles.desk}>
      <header className={topbar.topbar} data-bar data-quiet={isQuiet}>
        {props.bar.exits}
        {props.bar.chapters}
        <div className={topbar.end}>
          {settings}
          {toolsButton}
          {props.bar.menu}
        </div>
      </header>

      <main>
        {props.intro}
        <section className={styles.reader} aria-label={`${item.title} metni`}>
          <div
            ref={stage}
            className={styles.stage}
            onTouchStart={(event) => {
              touchStart.current = event.touches[0].clientX;
              touchedAt.current = event.timeStamp;
            }}
            onTouchEnd={onTouchEnd}
            onClick={onStageClick}
          >
            <div
              id="bolum-metni"
              className={isSpread ? styles.spread : styles.single}
              data-ready={pagination !== null}
              data-tool={marks.tool ?? undefined}
              onPointerUp={onPointerUp}
              onClick={onPageClick}
              onCopy={(event) => event.preventDefault()}
            >
              {isSpread ? [renderPage(first), renderPage(last)] : renderPage(page)}
            </div>
          </div>
          <div className={styles.arrows} data-quiet={isQuiet} data-tools={hasTools ? toolsPlace : undefined}>
            <button type="button" aria-label="Önceki sayfa" disabled={!goBack} onClick={goBack || undefined}>
              ←
            </button>
            <button type="button" aria-label="Sonraki sayfa" disabled={!goForward} onClick={goForward || undefined}>
              →
            </button>
          </div>

          <div className={styles.foot} data-bar>
            <div className={styles.controls} data-quiet={isQuiet}>
              <button type="button" aria-label="Önceki sayfa" disabled={!goBack} onClick={goBack || undefined}>
                <span aria-hidden="true">←</span> <span>Önceki Sayfa</span>
              </button>
              <div className={styles.place}>
                <p role="status">
                  <strong>
                    {item.chapter === null ? item.label : "Bölümde"} {visiblePage + 1} / {count}
                  </strong>
                  {bookPage === null || totalPages === null ? null : (
                    <span>
                      Kitap s. {bookPage} / {totalPages}
                    </span>
                  )}
                </p>
                {isTracked ? (
                  <p>
                    <span>{progress.status}</span>{" "}
                    {progress.isSignedOut ? (
                      <Link href={`/giris?sonraki=${encodeURIComponent(pathname)}`}>{readingPage.signIn}</Link>
                    ) : (
                      <strong>%{progress.percent}</strong>
                    )}
                  </p>
                ) : null}
              </div>
              <div className={styles.quick}>
                {settings}
                {toolsButton}
              </div>
              <button type="button" aria-label="Sonraki sayfa" disabled={!goForward} onClick={goForward || undefined}>
                <span>Sonraki Sayfa</span> <span aria-hidden="true">→</span>
              </button>
            </div>
            {isTracked ? (
              <progress className={styles.line} max={100} value={progress.percent} aria-label="Okuma ilerlemesi" />
            ) : null}
          </div>
        </section>

        {isBookEnd ? (
          <div className={styles.ending}>
            <strong>{readingPage.ending.title}</strong>
            <p>{tracking ? readingPage.ending.text : readingPage.ending.guest}</p>
            <Link href={props.bookPath}>{readingPage.ending.link}</Link>
          </div>
        ) : null}
        {props.children}
      </main>

      <MarkTools
        marks={marks}
        isOpen={hasTools}
        onClose={() => setHasTools(false)}
        place={toolsPlace}
        onShow={showMark}
        onMarkPage={markPageStart}
        stage={stage}
      />
    </div>
  );
}

type FacingPageProps = Omit<Parameters<typeof BookPage>[0], "number"> & {
  pageStep: number;
  /** Bölümün son sayfasının sırasını bildirir. */
  onMeasure?: (lastPage: number) => void;
};

/** Karşı sayfadaki komşu bölümün ilk ya da son sayfası. */
function FacingPage({ pageStep, onMeasure, ...page }: FacingPageProps) {
  const text = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = text.current;
    if (!element || !onMeasure) return;
    const end = [...(element.lastElementChild?.getClientRects() ?? [])].at(-1);
    const left = element.getBoundingClientRect().left;
    onMeasure(end ? Math.max(0, Math.round((end.left - left) / pageStep)) : 0);
  }, [pageStep, onMeasure]);

  return <BookPage {...page} textRef={text} number={null} isDecorative />;
}
