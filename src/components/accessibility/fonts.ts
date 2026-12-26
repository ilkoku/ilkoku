import localFont from "next/font/local";

/** OpenDyslexic (SIL Open Font License 1.1); yalnız "Okunaklı yazı" açılınca indirilir. */
const openDyslexic = localFont({
  src: [
    { path: "../../assets/fonts/opendyslexic-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/opendyslexic-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../../assets/fonts/opendyslexic-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../assets/fonts/opendyslexic-latin-700-italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-readable",
  display: "swap",
  preload: false,
});

export const readableFont = openDyslexic.variable;
