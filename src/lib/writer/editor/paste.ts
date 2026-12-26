import type { TextMark } from "./document";

/*
 * Word, Google Dokümanlar ya da bir siteden yapıştırılan metin. Sözcükler ve satırlar panonun düz
 * metninden alınır; aynı metnin biçimli hali yalnız kalın, eğik ve altı çizili harfleri gösterir.
 */
export type PastedRun = { text: string; marks: TextMark[] };

type Letter = { letter: string; marks: Set<TextMark> };

const ignored = new Set(["STYLE", "SCRIPT", "TITLE", "HEAD"]);
/** Düz metinde olup biçimlide olmayan (ya da tersi) harflerden sonra iki metin en çok bu kadar ileride buluşur. */
const reach = 80;

function marksOf(element: HTMLElement, inherited: Set<TextMark>) {
  const marks = new Set(inherited);
  const set = (mark: TextMark, isOn: boolean) => (isOn ? marks.add(mark) : marks.delete(mark));
  if (["B", "STRONG"].includes(element.tagName)) marks.add("bold");
  if (["I", "EM"].includes(element.tagName)) marks.add("italic");
  if (element.tagName === "U") marks.add("underline");

  const { fontWeight, fontStyle, textDecoration, textDecorationLine } = element.style;
  if (fontWeight) set("bold", fontWeight === "bold" || fontWeight === "bolder" || Number(fontWeight) >= 600);
  if (fontStyle) set("italic", fontStyle === "italic" || fontStyle === "oblique");
  if (`${textDecoration} ${textDecorationLine}`.includes("underline") && element.tagName !== "A") marks.add("underline");
  return marks;
}

/** Biçimli metnin boşluk dışındaki harfleri, sırasıyla. */
function lettersOf(html: string): Letter[] {
  const letters: Letter[] = [];
  const walk = (node: Node, marks: Set<TextMark>) => {
    if (node instanceof Text) {
      for (const letter of node.data) if (letter.trim()) letters.push({ letter, marks });
    } else if (node instanceof HTMLElement && !ignored.has(node.tagName)) {
      const own = marksOf(node, marks);
      node.childNodes.forEach((child) => walk(child, own));
    }
  };
  walk(new DOMParser().parseFromString(html, "text/html").body, new Set());
  return letters;
}

const isSame = (a: Set<TextMark>, b: Set<TextMark>) => a.size === b.size && [...a].every((mark) => b.has(mark));

/** Düz metnin satırları, her biri aynı biçimdeki parçalarıyla. */
export function readPaste(plain: string, html: string): PastedRun[][] {
  const letters = lettersOf(html);
  const plainMarks = new Set<TextMark>();
  let place = 0;

  const markOf = (letter: string) => {
    if (letters[place]?.letter !== letter) {
      const ahead = letters.slice(place, place + reach).findIndex((other) => other.letter === letter);
      if (ahead === -1) return plainMarks;
      place += ahead;
    }
    return letters[place++].marks;
  };

  return plain.split("\n").map((line) => {
    const runs: { text: string; marks: Set<TextMark> }[] = [];
    let spaces = "";
    for (const letter of line) {
      if (!letter.trim()) {
        spaces += letter;
        continue;
      }
      const marks = markOf(letter);
      const last = runs.at(-1);
      if (last && isSame(last.marks, marks)) last.text += spaces + letter;
      else {
        if (spaces) runs.push({ text: spaces, marks: plainMarks });
        runs.push({ text: letter, marks });
      }
      spaces = "";
    }
    if (spaces) runs.push({ text: spaces, marks: plainMarks });
    return runs.map(({ text, marks }) => ({ text, marks: [...marks] }));
  });
}
