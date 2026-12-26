import { useEffect, useRef } from "react";

/** Öğenin yüksekliğini, yanındakiler ona göre yerleşsin diye kapsayıcısına CSS değişkeni olarak yazar. */
export function useHeightVariable<Element extends HTMLElement>(name: `--${string}`) {
  const element = useRef<Element>(null);

  useEffect(() => {
    const measured = element.current;
    const container = measured?.parentElement;
    if (!measured || !container) return;
    const observer = new ResizeObserver(() => container.style.setProperty(name, `${measured.offsetHeight}px`));
    observer.observe(measured);
    return () => observer.disconnect();
  }, [name]);

  return element;
}
