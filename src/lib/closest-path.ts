/** Verilen sayfanın içinde bulunduğu en yakın bölüm: iç içe adreslerde yalnız en uzunu seçilir. */
export const closestPath = (paths: string[], address: string) =>
  paths
    .filter((path) => address === path || address.startsWith(`${path}/`))
    .reduce<string | undefined>((closest, path) => (path.length > (closest?.length ?? 0) ? path : closest), undefined);
