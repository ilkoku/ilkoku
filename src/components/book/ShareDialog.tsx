"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import logo from "@/assets/brand/ilkoku-logo-mobile.png";
import site from "@/components/ui/site.module.css";
import { siteUrl } from "@/lib/brand";

import { BookCover } from "./BookCover";
import book from "./book.module.css";
import styles from "./share-dialog.module.css";

type ShareDialogProps = { title: string; author: string; genre: string; coverUrl?: string; path: string };

type Status = { tone: "success" | "error" | "info"; text: string };

const isCancelled = (error: unknown) => error instanceof DOMException && error.name === "AbortError";

function download(file: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** "Eseri Paylaş" düğmesi ve açtığı pencere. */
export function ShareDialog({ title, author, genre, coverUrl, path }: ShareDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>();
  const [isBusy, setIsBusy] = useState(false);

  const url = `${siteUrl}${path}`;
  const message = `${title} — ${author}. İlkOku’da keşfet.`;

  const links = [
    { icon: "WA", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}` },
    {
      icon: "𝕏",
      label: "X",
      href: `https://x.com/intent/post?text=${encodeURIComponent(message)}&url=${encodeURIComponent(url)}`,
    },
    {
      icon: "f",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      icon: "✉",
      label: "E-posta",
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${message}\n\n${url}`)}`,
    },
  ];

  /** Paylaşımı çalıştırır; sonucu ya da hatayı pencerede gösterir. */
  const run = async (action: () => Promise<Status>) => {
    setIsBusy(true);
    try {
      setStatus(await action());
    } catch (error) {
      setStatus(
        isCancelled(error)
          ? undefined
          : { tone: "error", text: "Paylaşım hazırlanamadı. Lütfen tekrar deneyin." },
      );
    } finally {
      setIsBusy(false);
    }
  };

  const copy = async (): Promise<Status> => {
    await navigator.clipboard.writeText(url);
    return { tone: "success", text: "Eser bağlantısı kopyalandı." };
  };

  const shareStory = async (): Promise<Status> => {
    setStatus({ tone: "info", text: "Instagram hikâye görseli hazırlanıyor…" });
    const { createStoryImage } = await import("./story-image");
    const image = await createStoryImage({ title, author, genre, coverUrl, url });

    if (navigator.canShare?.({ files: [image] })) {
      await navigator.share({ files: [image], title, text: `${message}\n${url}` });
      return {
        tone: "success",
        text: "Hikâye görseli hazırlandı. Paylaşım listesinden Instagram’ı seçin.",
      };
    }

    download(image);
    return { tone: "success", text: "Hikâye görseli indirildi." };
  };

  const shareElsewhere = async (): Promise<Status> => {
    if (!navigator.share) {
      await copy();
      return { tone: "info", text: "Cihaz paylaşımı desteklenmediği için bağlantı kopyalandı." };
    }
    await navigator.share({ title, text: message, url });
    return { tone: "success", text: "Paylaşım ekranı açıldı." };
  };

  return (
    <>
      <button
        type="button"
        className={site.secondary}
        onClick={() => {
          setStatus(undefined);
          dialog.current?.showModal();
        }}
      >
        Eseri Paylaş
      </button>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="paylasim-basligi"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.panel}>
          <header>
            <div>
              <p className={book.eyebrow}>İlkOku paylaşım alanı</p>
              <h2 id="paylasim-basligi">Eseri Paylaş</h2>
            </div>
            <button type="button" aria-label="Paylaşım penceresini kapat" onClick={() => dialog.current?.close()}>
              ×
            </button>
          </header>

          <div className={styles.preview}>
            <BookCover work={{ title, coverUrl }} compact />
            <div className={styles.about}>
              <strong>{title}</strong>
              <span>{author}</span>
              <p>Bu eseri İlkOku’da keşfet ve okumaya başla.</p>
            </div>
            <Image src={logo} alt="" width={38} height={38} />
          </div>

          <div className={styles.options}>
            <button type="button" disabled={isBusy} onClick={() => run(copy)}>
              <span aria-hidden="true">🔗</span> Bağlantıyı Kopyala
            </button>
            {links.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                <span aria-hidden="true">{link.icon}</span> {link.label}
              </a>
            ))}
            <button type="button" disabled={isBusy} onClick={() => run(shareStory)}>
              <span aria-hidden="true">IG</span> Instagram Hikâyesi
            </button>
            <button type="button" disabled={isBusy} onClick={() => run(shareElsewhere)}>
              <span aria-hidden="true">↗</span> Diğer Uygulamalar
            </button>
          </div>

          <p role="status" className={styles.status} data-tone={status?.tone}>
            {status?.text}
          </p>
        </div>
      </dialog>
    </>
  );
}
