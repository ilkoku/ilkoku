const longest = 260;
const sentenceStart = /(?<=[.!?…][”"’']?\s+|\n)\S/u;

/** Metnin sonu, cümle başından başlayarak: yazar kaldığı yeri görür. */
export function lastLines(content: string): string {
  const text = content.replace(/<\/?[a-z][^<>]*>|&nbsp;/giu, " ").trim();
  if (text.length <= longest) return text;
  const tail = text.slice(-longest);
  const start = tail.search(sentenceStart);
  return start === -1 ? `… ${tail.slice(tail.indexOf(" ") + 1)}` : tail.slice(start);
}
