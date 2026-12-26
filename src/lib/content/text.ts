/** Düzenlenebilen metin: src/content içindeki nesneler, listeler ve yazılar. */
export type TextValue = string | number | boolean | null | readonly TextValue[] | { readonly [key: string]: TextValue };

type TextObject = { readonly [key: string]: TextValue };

/** Tasarımın parçası olan alanlar: simge, renk, ölçü, adres. Düzenleyicide görünmez, değiştirilemez. */
const designFields = new Set([
  "columns",
  "compact",
  "duration",
  "expertTopic",
  "featured",
  "focalPoint",
  "height",
  "hub",
  "icon",
  "id",
  "imageSide",
  "insight",
  "kind",
  "layout",
  "night",
  "numbering",
  "path",
  "pixel",
  "related",
  "role",
  "screen",
  "showUpdatedAt",
  "slug",
  "surface",
  "tinted",
  "tone",
  "type",
  "width",
]);

/** Tablo sütunları yazı listesidir; aynı adlı sayı alanı tasarımdır. */
export const isDesignField = (key: string, value: TextValue) =>
  designFields.has(key) && !(key === "columns" && Array.isArray(value));

const linkFields = new Set(["href", "url"]);
export const isLinkField = (key: string) => linkFields.has(key);

const imageFields = new Set(["src", "cover", "image"]);
export const isImageField = (key: string, value: TextValue) =>
  imageFields.has(key) && typeof value === "string" && value.startsWith("/");

export const isObject = (value: TextValue | undefined): value is TextObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isList = (value: TextValue | undefined): value is readonly TextValue[] => Array.isArray(value);

/** Medya kitaplığındaki görsel: numarası, ölçüsü ve açıklaması birlikte durur. */
export const isLibraryImage = (value: TextValue): value is { id: string; width: number; height: number; alt: string } =>
  isObject(value) && ["id", "width", "height", "alt"].every((key) => key in value);

const isSame = (one: TextValue | undefined, other: TextValue | undefined) => JSON.stringify(one) === JSON.stringify(other);

/** Özgün metne göre değişen alanlar. Liste değiştiyse tamamı saklanır; değişiklik yoksa sonuç boştur. */
export function changesOf(original: TextValue, edited: TextValue): TextValue | undefined {
  if (!isObject(original) || !isObject(edited)) return isSame(original, edited) ? undefined : edited;

  const changes = Object.entries(edited).flatMap(([key, value]) => {
    const change = changesOf(original[key], value);
    return change === undefined ? [] : [[key, change] as const];
  });
  return changes.length > 0 ? Object.fromEntries(changes) : undefined;
}

/** Özgün metin ile üstüne yapılan değişiklikler. Koda sonradan eklenen alanlar özgün haliyle gelir. */
export function withChanges(original: TextValue, changes: TextValue | undefined): TextValue {
  if (changes === undefined) return original;
  if (!isObject(original) || !isObject(changes)) return changes;
  return Object.fromEntries(Object.entries(original).map(([key, value]) => [key, withChanges(value, changes[key])]));
}

const isSafeLink = (link: string) => /^(\/(?!\/)|#|https:\/\/|mailto:|tel:)/.test(link);

const maxLength = 20_000;

type Problem = { path: (string | number)[]; isLink: boolean };
type Checked = { original: TextValue; value: TextValue | undefined; path: Problem["path"]; isDraft: boolean };

/**
 * Metin, özgün metnin yapısına uyuyor mu? Uymuyorsa sorunun yerini söyler. Taslakta boş bırakılan
 * alanlar sorun sayılmaz; yayınlanırken yeniden denetlenir.
 */
export const findProblem = (original: TextValue, value: TextValue, isDraft: boolean) =>
  check({ original, value, path: [], isDraft });

/** Metnin içindeki [yazı](adres) bağlantılarının adresleri. */
const textLinks = (value: string) => [...value.matchAll(/\[[^\]\n]+\]\(([^)\s]+)\)/g)].map(([, link]) => link);

/** Metindeki site içi adresler; yayından önce açılıp açılmadıklarına bakılır. */
export function siteLinksOf(value: TextValue, key = ""): string[] {
  if (typeof value === "string") {
    const links = isLinkField(key) ? [value] : textLinks(value);
    return links.flatMap((link) => (/^\/(?!\/)/.test(link) ? [link.split(/[?#]/)[0]] : []));
  }
  if (isList(value)) return value.flatMap((item) => siteLinksOf(item, key));
  return isObject(value) ? Object.entries(value).flatMap(([name, part]) => siteLinksOf(part, name)) : [];
}

function check({ original, value, path, isDraft }: Checked): Problem | null {
  const problem = { path, isLink: false };
  const key = String(path.findLast((step) => typeof step === "string") ?? "");

  if (typeof original === "string") {
    if (typeof value !== "string" || value.length > maxLength) return problem;
    if (isDraft && !value.trim()) return null;
    if (original.trim() && !value.trim()) return problem;
    if (isLinkField(key)) return isSafeLink(value) ? null : { path, isLink: true };
    if (textLinks(value).some((link) => !isSafeLink(link))) return { path, isLink: true };
    if (isImageField(key, original)) return isImageField(key, value) && !value.startsWith("//") ? null : problem;
    return null;
  }
  if (isLibraryImage(original)) {
    const { id, width, height, alt } = (isObject(value) ? value : {}) as TextObject;
    const isChosen = typeof id === "string" && (isDraft ? /^[\w-]{0,64}$/ : /^[\w-]{1,64}$/).test(id);
    return isChosen && typeof alt === "string" && typeof width === "number" && typeof height === "number" ? null : problem;
  }
  if (isObject(original)) {
    if (!isObject(value) || Object.keys(value).some((name) => !(name in original))) return problem;
    for (const [name, sample] of Object.entries(original)) {
      const place = [...path, name];
      if (isDesignField(name, sample)) {
        if (!isSame(sample, value[name])) return { path: place, isLink: false };
        continue;
      }
      const found = check({ original: sample, value: value[name], path: place, isDraft });
      if (found) return found;
    }
    return null;
  }
  if (isList(original)) {
    if (!isList(value) || value.length > 400) return problem;
    if (original.length > 0 && value.length === 0) return isDraft ? null : problem;
    for (const [index, item] of value.entries()) {
      // Listenin öğeleri farklı türde olabilir; kendi türünden bir örneğe uyması yeter.
      const peers = original.filter((sample) => isObject(sample) && isObject(item) && isSame(sample.type, item.type));
      const problems = (peers.length > 0 ? peers : original).map((sample) =>
        check({ original: sample, value: item, path: [...path, index], isDraft }),
      );
      if (problems.length > 0 && problems.every(Boolean)) return problems.find((found) => found?.isLink) ?? problems[0];
    }
    return null;
  }
  return typeof value === typeof original ? null : problem;
}
