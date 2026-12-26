import {
  Baloo_2,
  Barlow_Condensed,
  Bricolage_Grotesque,
  Chakra_Petch,
  Courier_Prime,
  EB_Garamond,
  Gloock,
  Josefin_Sans,
  Marcellus,
  Newsreader,
  Patrick_Hand,
  Source_Serif_4,
} from "next/font/google";

/* Ortamların başlık karakterleri (hepsi SIL Open Font License). Yalnız kullanılan indirilir. */
const condensed = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: "600",
  variable: "--mood-condensed",
  display: "swap",
  preload: false,
});
const letter = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: "italic",
  variable: "--mood-letter",
  display: "swap",
  preload: false,
});
const round = Baloo_2({
  subsets: ["latin", "latin-ext"],
  variable: "--mood-round",
  display: "swap",
  preload: false,
});
const technical = Chakra_Petch({
  subsets: ["latin", "latin-ext"],
  weight: "600",
  variable: "--mood-technical",
  display: "swap",
  preload: false,
});
const gothic = Gloock({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--mood-gothic",
  display: "swap",
  preload: false,
});
const carved = Marcellus({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--mood-carved",
  display: "swap",
  preload: false,
});
const antique = EB_Garamond({
  subsets: ["latin", "latin-ext"],
  variable: "--mood-antique",
  display: "swap",
  preload: false,
});
const road = Josefin_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--mood-road",
  display: "swap",
  preload: false,
});
const street = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--mood-street",
  display: "swap",
  preload: false,
});
const hand = Patrick_Hand({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--mood-hand",
  display: "swap",
  preload: false,
});
const script = Courier_Prime({
  subsets: ["latin", "latin-ext"],
  weight: "700",
  variable: "--mood-script",
  display: "swap",
  preload: false,
});
const book = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  variable: "--mood-book",
  display: "swap",
  preload: false,
});

export const moodFonts = [
  condensed,
  letter,
  round,
  technical,
  gothic,
  carved,
  antique,
  road,
  street,
  hand,
  script,
  book,
]
  .map(({ variable }) => variable)
  .join(" ");
