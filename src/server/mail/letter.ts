import "server-only";

import { siteUrl } from "@/lib/brand";
import { escapeHtml } from "@/lib/escape-html";

import { sendMail, type Mail } from "./send";

/** Üyeliği olmayan davetlinin adı yoktur. */
export type Recipient = { email: string; fullName: string | null };
export type Letter = {
  template: string;
  subject: string;
  title: string;
  paragraphs: string[];
  /** Ad ve sayı tablosu. */
  figures?: readonly (readonly [label: string, value: string])[];
  /** Kısa kayıtlar; `note` küçük yazılır. */
  highlights?: { title: string; items: { title: string; text: string; note: string }[] };
  action: { label: string; url: string };
  closing?: string;
  /** Bu e-postanın nereden kapatılacağı. */
  optOut?: { text: string; label: string; url: string };
};

/** E-postadaki bağlantılar isteğin geldiği adresten değil, yalnız ayardan üretilir. */
export const appUrl = (process.env.APP_URL?.trim() || siteUrl).replace(/\/+$/, "");

const small = "color:#6b6b6b;font-size:12px";
const cell = "padding:8px 12px;border-bottom:1px solid #e8e4dc";

const figureTable = (figures: NonNullable<Letter["figures"]>) =>
  `<table style="width:100%;max-width:560px;border-collapse:collapse">${figures
    .map(
      ([label, value]) =>
        `<tr><td style="${cell}">${escapeHtml(label)}</td>` +
        `<td style="${cell};text-align:right"><strong>${escapeHtml(value)}</strong></td></tr>`,
    )
    .join("")}</table>`;

const highlightList = ({ title, items }: NonNullable<Letter["highlights"]>) =>
  `<h2>${escapeHtml(title)}</h2><ul>${items
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.title)}</strong><br>${escapeHtml(item.text)}` +
        `<br><span style="${small}">${escapeHtml(item.note)}</span></li>`,
    )
    .join("")}</ul>`;

function write({ email, fullName }: Recipient, letter: Letter): Mail {
  const { template, subject, title, figures, highlights, action, closing, optOut } = letter;
  const paragraphs = [...(fullName ? [`Merhaba ${fullName},`] : []), ...letter.paragraphs];
  const html = [
    `<h1>${escapeHtml(title)}</h1>`,
    ...paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`),
    ...(figures ? [figureTable(figures)] : []),
    ...(highlights ? [highlightList(highlights)] : []),
    `<p><a href="${escapeHtml(action.url)}">${escapeHtml(action.label)}</a></p>`,
    ...(closing ? [`<p>${escapeHtml(closing)}</p>`] : []),
    ...(optOut
      ? [
          `<p style="${small}">${escapeHtml(optOut.text)} <a href="${escapeHtml(optOut.url)}">${escapeHtml(optOut.label)}</a></p>`,
        ]
      : []),
  ];
  const text = [
    ...paragraphs,
    ...(figures ? [figures.map(([label, value]) => `${label}: ${value}`).join("\n")] : []),
    ...(highlights
      ? [highlights.title, ...highlights.items.map((item) => `${item.title} — ${item.text}\n${item.note}`)]
      : []),
    `${action.label}: ${action.url}`,
    ...(closing ? [closing] : []),
    ...(optOut ? [`${optOut.text}\n${optOut.label}: ${optOut.url}`] : []),
  ];

  return { to: email, template, subject, html: html.join("\n"), text: text.join("\n\n") };
}

export const sendLetter = (to: Recipient, letter: Letter) => sendMail(write(to, letter));
