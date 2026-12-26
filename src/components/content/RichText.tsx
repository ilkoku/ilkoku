import Link from "next/link";
import { Fragment } from "react";

import styles from "./rich-text.module.css";

const inlinePattern = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\))/g;

/** Satır içi **vurgu** ve [bağlantı](/adres). */
export function InlineText({ text }: { text: string }) {
  return text.split(inlinePattern).map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <Link key={index} href={link[2]}>{link[1]}</Link>;
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={index}><InlineText text={part.slice(2, -2)} /></strong>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function Block({ text }: { text: string }) {
  if (text.startsWith("## ")) return <h3>{text.slice(3)}</h3>;

  const lines = text.split("\n");
  if (lines.every((line) => line.startsWith("- "))) {
    return (
      <ul>
        {lines.map((line) => (
          <li key={line}><InlineText text={line.slice(2)} /></li>
        ))}
      </ul>
    );
  }

  return <p><InlineText text={text} /></p>;
}

/** Boş satırla ayrılmış paragraf, "## " ara başlık ve "- " liste içeren düz metni çizer. */
export function RichText({ text }: { text: string }) {
  return (
    <div className={styles.text}>
      {text.split("\n\n").map((block, index) => (
        <Block key={index} text={block.trim()} />
      ))}
    </div>
  );
}
