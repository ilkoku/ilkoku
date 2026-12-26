/** Hareket istenmiyor mu? Cihazın ayarı da sitedeki "Hareketi durdur" tercihi de geçerlidir. */
export const wantsStillness = () =>
  document.documentElement.dataset.stillness === "true" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
