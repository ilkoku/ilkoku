import { escapeHtml } from "./escape-html";

export type DataSection = {
  title: string;
  columns?: readonly string[];
  /** Tablo satırları; sütun adı yoksa ilk hücre alanın adıdır. */
  rows?: readonly (readonly string[])[];
  /** Uzun metinler; her biri kendi başlığıyla. */
  texts?: readonly { title: string; text: string }[];
};

type DataPage = { title: string; note: string; contents: string; sections: DataSection[] };

const style = `
body{max-width:62rem;margin:0 auto;padding:2rem 1.25rem;color:#1d1b26;font:1rem/1.6 system-ui,sans-serif}
h1{font-size:2rem;line-height:1.2}h2{margin-top:3rem;font-size:1.4rem}h3{margin-top:2rem;font-size:1.1rem}
.scroll{overflow-x:auto}table{width:100%;border-collapse:collapse}
th,td{padding:.55rem .75rem;border-bottom:1px solid #dddae6;text-align:left;vertical-align:top;overflow-wrap:anywhere;white-space:pre-line}
th{font-weight:600}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}a{color:#5b2ea6}`;

const row = (cells: readonly string[], isNamed: boolean) =>
  `<tr>${cells
    .map((cell, index) => (isNamed && index === 0 ? `<th scope="row">${escapeHtml(cell)}</th>` : `<td>${escapeHtml(cell)}</td>`))
    .join("")}</tr>`;

function table({ columns, rows = [] }: DataSection) {
  const head = columns ? `<thead><tr>${columns.map((column) => `<th scope="col">${escapeHtml(column)}</th>`).join("")}</tr></thead>` : "";
  return `<div class="scroll"><table>${head}<tbody>${rows.map((cells) => row(cells, !columns)).join("")}</tbody></table></div>`;
}

const body = (section: DataSection) =>
  [
    ...(section.rows ? [table(section)] : []),
    ...(section.texts ?? []).map(({ title, text }) => `<h3>${escapeHtml(title)}</h3><pre>${escapeHtml(text)}</pre>`),
  ].join("\n");

/** Üyenin kayıtlarını, internet olmadan da açılan tek bir HTML dosyasına yazar. */
export const dataPage = ({ title, note, contents, sections }: DataPage) => `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title><style>${style}</style></head><body>
<h1>${escapeHtml(title)}</h1><p>${escapeHtml(note)}</p>
<nav aria-label="${escapeHtml(contents)}"><ol>${sections
  .map((section, index) => `<li><a href="#b${index}">${escapeHtml(section.title)}</a></li>`)
  .join("")}</ol></nav>
${sections.map((section, index) => `<section id="b${index}"><h2>${escapeHtml(section.title)}</h2>\n${body(section)}</section>`).join("\n")}
</body></html>`;
