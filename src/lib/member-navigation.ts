export type NavigationItem = {
  label: string;
  href: string;
  /** Menüde bu satırdan önce görünen bölüm başlığı. */
  group?: string;
  /** Üst çubuktaki yer adı; basamaklar " / " ile ayrılır. Yoksa menüdeki ad. */
  place?: string;
  /** Üst çubukta kendi adıyla geçen alt sayfalar, adrese göre. */
  pages?: Record<string, string>;
};

/**
 * Menüde açık görünecek satır. İç içe adreslerde en ayrıntılı satır seçilir; aynı sayfanın
 * görünümleri adres parametresiyle ayrılıyorsa parametresi tutan satır öne geçer.
 */
export function currentItem(navigation: readonly NavigationItem[], pathname: string, query: URLSearchParams) {
  const candidates = navigation
    .filter(({ href }) => {
      const [path] = href.split("?");
      return pathname === path || pathname.startsWith(`${path}/`);
    })
    .toSorted((a, b) => b.href.length - a.href.length);

  return (
    candidates.find(({ href }) => [...new URLSearchParams(href.split("?")[1])].every(([name, value]) => query.get(name) === value)) ??
    candidates.at(0)
  );
}
