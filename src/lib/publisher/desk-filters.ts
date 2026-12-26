import { pageParam, textParam, type SearchParams } from "@/lib/catalog/query";
import { contractStatus, publisherPaths, submissionStatus } from "@/content/publisher";
import { publishersPage } from "@/content/publishers";

/** Başvuru havuzundaki seçmeli süzgeçler: adresteki adı, etiketi ve seçenekleri. */
export const deskChoices = {
  durum: {
    label: "Durum",
    options: {
      pending: "Yeni",
      reviewing: submissionStatus.reviewing,
      accepted: "Kabul",
      rejected: "Red",
      completed: "Karar verilenler",
    },
  },
  editor: { label: "Editör durumu", options: { none: "İnceleme yok", active: "İncelemede", completed: "Tamamlandı" } },
  sozlesme: { label: "Sözleşme", options: { none: "Yok", ...contractStatus } },
  plan: { label: "Yayın planı", options: { none: "Yok", exists: "Plan var", ...publishersPage.plan } },
};

export type DeskChoice = keyof typeof deskChoices;
type OptionOf<Name extends DeskChoice> = keyof (typeof deskChoices)[Name]["options"];

export type DeskFilters = { [Name in DeskChoice]?: OptionOf<Name> } & {
  arama?: string;
  tur?: string;
  baslangic?: string;
  bitis?: string;
  sayfa: number;
};

const readDay = (value: SearchParams[string]) => {
  const day = textParam(value);
  return day && /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day)) ? day : undefined;
};

export function readDeskFilters(query: SearchParams): DeskFilters {
  const choose = <Name extends DeskChoice>(name: Name) =>
    (Object.keys(deskChoices[name].options) as OptionOf<Name>[]).find((option) => option === textParam(query[name]));

  return {
    arama: textParam(query.arama, 160),
    durum: choose("durum"),
    tur: textParam(query.tur, 120),
    editor: choose("editor"),
    sozlesme: choose("sozlesme"),
    plan: choose("plan"),
    baslangic: readDay(query.baslangic),
    bitis: readDay(query.bitis),
    sayfa: pageParam(query.sayfa),
  };
}

export function deskHref(filters: DeskFilters, page: number) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries({ ...filters, sayfa: page > 1 ? page : undefined })) {
    if (value) query.set(name, String(value));
  }
  return query.size > 0 ? `${publisherPaths.desk}?${query}` : publisherPaths.desk;
}

