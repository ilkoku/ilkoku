import { absolute, cards, getPage, optional, SourceError, toIsbn, verified, type ListedBook } from "./page";

const selector = 'a.group.block[class*="h-full"][href*="/kitap/"]';

/** Çok satanlarda yazarsız kart sayfanın değiştiğini gösterir; yeni çıkanlarda yazar henüz yazılmamış olabilir. */
export const nobelKitap =
  ({ authorRequired }: { authorRequired: boolean }) =>
  async (url: string) => {
    const books = cards(await getPage(url), selector)
      .slice(0, 50)
      .map((card, index): ListedBook => {
        const link = absolute(card.own("href"), url);
        const slug = new URL(link).pathname.split("/").filter(Boolean).at(-1) ?? "";
        const isbn13 = toIsbn(slug.match(/-(\d{13})$/u)?.[1]);
        return {
          key: isbn13 ?? slug,
          externalId: slug,
          title: card.text("h3.font-medium"),
          author: optional(card.text("p.text-xs.text-gray-600")),
          isbn13,
          url: link,
          rank: index + 1,
        };
      });
    if (authorRequired && books.some((book) => !book.author)) throw new SourceError("sayfa_degismis", "yazarsız kitap");
    return verified(books, { atLeast: 40 });
  };
