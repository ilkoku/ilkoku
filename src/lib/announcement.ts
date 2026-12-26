type Listener = () => void;

const listeners = new Set<Listener>();
let current: { id: number; text: string; at: number } | null = null;

const change = (next: typeof current) => {
  current = next;
  listeners.forEach((listener) => listener());
};

/** Biten işlemin sonucu; işlem yapılan satır listeden çıksa da ekranda görünür. */
export const announce = (text: string) => change({ id: (current?.id ?? 0) + 1, text, at: Date.now() });
export const clearAnnouncement = () => change(null);
/** Başka sayfaya geçilince kapanır; işlemin kendisi yeni sayfa açtıysa sonuç orada okunur. */
export const leaveAnnouncement = () => {
  if (current && Date.now() - current.at > 3000) clearAnnouncement();
};
export const getAnnouncement = () => current;
export const subscribeAnnouncement = (listener: Listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
