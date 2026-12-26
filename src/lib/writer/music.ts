/*
 * Müzik, hizmetin kendi gömülü oynatıcısında ve yazarın kendi hesabıyla çalar. Burada yalnız
 * paylaşım bağlantısı oynatıcının adresine çevrilir.
 */
export const musicServices = {
  spotify: { label: "Spotify", home: "https://open.spotify.com" },
  apple: { label: "Apple Music", home: "https://music.apple.com" },
  youtube: { label: "YouTube", home: "https://www.youtube.com" },
};

export type MusicService = keyof typeof musicServices;

export type Player = {
  service: MusicService;
  src: string;
  height: number;
  /** YouTube, çalarken oynatıcının görünür kalmasını şart koşar; ötekiler yazarken gizlenebilir. */
  staysVisible: boolean;
};

const id = /^[\w-]{6,}$/;

function readYouTube(url: URL): string | null {
  const list = url.searchParams.get("list");
  const video =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]+)/)?.[1] ?? "");
  if (id.test(video)) return `https://www.youtube.com/embed/${video}${list && id.test(list) ? `?list=${list}` : ""}`;
  return list && id.test(list) ? `https://www.youtube.com/embed?listType=playlist&list=${list}` : null;
}

/** Tanınmayan bağlantıda `null`. */
export function readPlayer(link: string): Player | null {
  const url = URL.parse(link.trim());
  if (url?.protocol !== "https:") return null;

  if (url.hostname === "open.spotify.com") {
    const found = url.pathname.match(/^\/(?:intl-[\w-]+\/)?(playlist|album|track|artist|show|episode)\/(\w+)/);
    if (!found) return null;
    const src = `https://open.spotify.com/embed/${found[1]}/${found[2]}`;
    return { service: "spotify", src, height: 152, staysVisible: false };
  }
  if (url.hostname === "music.apple.com") {
    if (!/^\/[a-z]{2}\/(playlist|album|song|station)\/.+/.test(url.pathname)) return null;
    const song = url.searchParams.get("i");
    const isSong = song !== null || url.pathname.includes("/song/");
    const src = `https://embed.music.apple.com${url.pathname}${song && /^\d+$/.test(song) ? `?i=${song}` : ""}`;
    return { service: "apple", src, height: isSong ? 175 : 320, staysVisible: false };
  }
  if (["www.youtube.com", "youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"].includes(url.hostname)) {
    const src = readYouTube(url);
    return src ? { service: "youtube", src, height: 200, staysVisible: true } : null;
  }
  return null;
}
