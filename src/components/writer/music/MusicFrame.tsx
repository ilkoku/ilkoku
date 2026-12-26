import type { Player } from "@/lib/writer/music";

/** Hizmetin kendi oynatıcısı. YouTube, sitenin adresini görmeden çalmaz; `referrerPolicy` bunun içindir. */
export function MusicFrame({ src, title, height }: Pick<Player, "src" | "height"> & { title: string }) {
  return (
    <iframe
      src={src}
      title={title}
      height={height}
      allow="autoplay; encrypted-media; fullscreen; clipboard-write"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
