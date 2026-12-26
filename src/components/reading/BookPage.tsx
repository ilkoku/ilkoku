import { Fragment, type CSSProperties, type Ref } from "react";

import { readingPage } from "@/content/reader";
import type { Manuscript, Paragraph, Run } from "@/lib/reading/book";
import { segmentsOf, type Mark } from "@/lib/reading/marks";
import type { Sheet } from "@/lib/reading/sheet";

import styles from "./book-page.module.css";

/** Metnin sütunları arasındaki boşluk; yalnız görünmeyen sütunları ayırır. */
export const columnGap = 40;

const idsOf = (marks: Mark[]) => marks.map(({ id }) => id).join(" ");

/**
 * Düz metin ve üstündeki kişisel işaretler. İşaretler yer kaplamaz; sayfa düzeni değişmez. Yer işareti ilk
 * harfin arkasında durur: önünde dursaydı sayfanın başındaki işaret önceki sayfanın son satırına düşerdi.
 */
function MarkedText({ text, start, marks }: { text: string; start: number; marks: readonly Mark[] }) {
  if (marks.length === 0) return text;
  return segmentsOf(text, start, marks).map((segment, index) => {
    const kinds = new Set(segment.marks.map(({ type }) => type));
    const [firstLetter = ""] = segment.points.length > 0 ? segment.text : [];
    const content = (
      <>
        {firstLetter}
        {segment.points.map(({ id, type }) => (
          <span key={id} className={styles.point} data-kind={type} data-marks={id} />
        ))}
        {segment.text.slice(firstLetter.length)}
      </>
    );
    if (kinds.size === 0) return <Fragment key={index}>{content}</Fragment>;
    return (
      <span
        key={index}
        data-marks={idsOf(segment.marks)}
        className={[...kinds].map((kind) => styles[kind]).join(" ")}
      >
        {content}
      </span>
    );
  });
}

function TextRun({ run, start, marks }: { run: Run; start: number; marks: readonly Mark[] }) {
  if ("page" in run) return <span className={styles.pageStart} data-page={run.page} />;

  const { text, bold, italic, underline, size } = run;
  if (!bold && !italic && !underline && !size) return <MarkedText text={text} start={start} marks={marks} />;
  return (
    <span
      style={{
        fontWeight: bold ? 700 : undefined,
        fontStyle: italic ? "italic" : undefined,
        textDecoration: underline ? "underline" : undefined,
        // Yazarın seçtiği boyut, 16 piksellik gövde yazısına göredir.
        fontSize: size ? `${size / 16}em` : undefined,
      }}
    >
      <MarkedText text={text} start={start} marks={marks} />
    </span>
  );
}

const lengthOf = (run: Run) => ("text" in run ? run.text.length : 0);

function TextParagraph({ paragraph, marks }: { paragraph: Paragraph; marks: readonly Mark[] }) {
  const { start, runs, style, align, indent, firstLine, marker, gap } = paragraph;
  const starts = runs.map((_, index) => runs.slice(0, index).reduce((at, run) => at + lengthOf(run), start));
  return (
    <p
      data-start={start}
      data-style={style}
      data-marker={marker}
      data-first-line={firstLine}
      data-page-start={runs.length > 0 && "page" in runs[0] ? true : undefined}
      style={{
        textAlign: align,
        marginLeft: indent ? `${indent * 1.5}em` : undefined,
        marginBottom: gap > 0 ? `calc(var(--line) * ${gap})` : undefined,
      }}
    >
      {runs.map((run, index) => (
        <TextRun key={index} run={run} start={starts[index]} marks={marks} />
      ))}
    </p>
  );
}

type BookPageProps = {
  manuscript: Manuscript;
  /** Metnin kaçıncı sayfası gösterilecek; 0 ilk sayfadır. */
  column: number;
  sheet: Sheet;
  bookTitle: string;
  watermark: string;
  number: number | null;
  textRef?: Ref<HTMLDivElement>;
  isDecorative?: boolean;
  /** Okurun işaretleri; işaretlenemeyen komşu sayfalarda ve önizlemede boş. */
  marks?: readonly Mark[];
};

const noMarks: readonly Mark[] = [];

/**
 * Kitabın tek sayfası. Metnin tamamı sayfa genişliğinde sütunlara dizilir, sayfaya yalnız istenen
 * sütun gösterilir; bu yüzden yazı boyutu değişince sayfalar kendiliğinden yeniden kurulur.
 */
export function BookPage(props: BookPageProps) {
  const { manuscript, column, sheet, bookTitle, watermark, number, textRef, isDecorative, marks } = props;
  const { item, paragraphs } = manuscript;
  const { body } = sheet;

  const variables = {
    width: sheet.width,
    height: sheet.height,
    "--scale": sheet.scale,
    "--line": `${sheet.lineHeight}px`,
  } as CSSProperties;

  return (
    <div className={styles.page} style={variables} aria-hidden={isDecorative || undefined}>
      <div className={styles.body} style={body}>
        <div
          ref={textRef}
          className={styles.text}
          data-markable={marks ? true : undefined}
          data-author-pages={sheet.usesAuthorPages || undefined}
          style={{
            columnWidth: body.width,
            columnGap,
            fontFamily: sheet.font,
            fontSize: sheet.fontSize,
            letterSpacing: sheet.letterSpacing,
            transform: `translateX(${-column * (body.width + columnGap)}px)`,
          }}
        >
          <header
            className={styles.heading}
            data-kind={item.chapter === null ? "section" : "chapter"}
            style={{ height: sheet.heading }}
          >
            {item.chapter === null ? <small>{bookTitle}</small> : null}
            <h2>{item.title}</h2>
          </header>
          {item.isLocked ? (
            <p className={styles.locked}>Bu bölüm kilitli. Okumak için eserin erişim hakkı gerekir.</p>
          ) : null}
          {paragraphs.map((paragraph, index) => (
            <TextParagraph key={index} paragraph={paragraph} marks={marks ?? noMarks} />
          ))}
        </div>
      </div>
      <div className={styles.watermark} aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index}>{`${watermark} · ${readingPage.watermark}`}</span>
        ))}
      </div>
      {number === null ? null : <span className={styles.number}>{number}</span>}
    </div>
  );
}
