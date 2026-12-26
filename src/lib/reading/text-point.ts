import type { Range } from "./marks";

/** Ekrandaki bir noktanın, yazarın metnindeki harf sırası. Kendi metnimizin dışındaysa boş. */
function offsetOf(node: Node, offset: number): number | null {
  const element = node instanceof Element ? node : node.parentElement;
  const paragraph = element?.closest<HTMLElement>("[data-markable] p[data-start]");
  if (!paragraph) return null;

  const before = document.createRange();
  before.setStart(paragraph, 0);
  before.setEnd(node, offset);
  return Number(paragraph.dataset.start) + before.toString().length;
}

/** Farenin ya da parmağın dokunduğu harf. */
export function offsetAt(x: number, y: number): number | null {
  // Safari'nin eski sürümleri yalnız ikinci yolu bilir.
  const position = document.caretPositionFromPoint?.(x, y);
  if (position) return offsetOf(position.offsetNode, position.offset);
  const range = document.caretRangeFromPoint?.(x, y);
  return range ? offsetOf(range.startContainer, range.startOffset) : null;
}

/** Metnin, ekranda `left` noktasından başlayan sayfasının ilk harfi. */
export function firstOffsetFrom(text: HTMLElement, left: number): number | null {
  const letter = document.createRange();
  const isBefore = (node: Node, index: number) => {
    letter.setStart(node, index);
    letter.setEnd(node, index + 1);
    return letter.getBoundingClientRect().left < left - 1;
  };

  const nodes = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    const length = node.textContent?.length ?? 0;
    if (length === 0 || !node.parentElement?.closest("p[data-start]") || isBefore(node, length - 1)) continue;
    let low = 0;
    let high = length - 1;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (isBefore(node, middle)) low = middle + 1;
      else high = middle;
    }
    return offsetOf(node, low);
  }
  return null;
}

export const hasSelection = () => window.getSelection()?.isCollapsed === false;

/** Seçili metnin aralığı. Yan yana iki sayfada seçim bir sayfada başlayıp ötekinde bitebilir. */
export function selectedRange(): Range | null {
  const selection = window.getSelection();
  if (!selection?.anchorNode || !selection.focusNode || selection.isCollapsed) return null;
  const anchor = offsetOf(selection.anchorNode, selection.anchorOffset);
  const focus = offsetOf(selection.focusNode, selection.focusOffset);
  if (anchor === null || focus === null || anchor === focus) return null;
  return { start: Math.min(anchor, focus), end: Math.max(anchor, focus) };
}
