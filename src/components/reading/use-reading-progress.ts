"use client";

import { useEffect, useRef, useState } from "react";

import { readingPage } from "@/content/reader";
import { recordProgressAction } from "@/server/reading/actions";

const { progress: texts } = readingPage;

type Reading = {
  /** Okuma takibi olmayan üyede ve özel sayfada hiçbir şey kaydedilmez. */
  isTracked: boolean;
  chapterId: string;
  /** Eserin hesapta kayıtlı yüzdesi; hiç kaydedilmediyse boş. */
  savedPercent: number | null;
  /** Açık sayfaya göre bölümün okunan yüzdesi. */
  chapterPercent: number;
  /** Görünen ilk sayfanın bölümdeki yeri; kitap yeniden açılınca buradan sürer. */
  position: number;
  isLastChapter: boolean;
};

/**
 * Sayfa görünür ve odaktayken geçen saniyeleri sayar, ilerlemeyi hesaba kaydeder.
 * Hangi kaydın geçerli olduğuna sunucu karar verir.
 */
export function useReadingProgress(reading: Reading) {
  const { isTracked, chapterId, savedPercent, chapterPercent, position, isLastChapter } = reading;
  const [percent, setPercent] = useState(savedPercent);
  const [status, setStatus] = useState<keyof typeof texts>(savedPercent === null ? "waiting" : "idle");
  const place = useRef({ chapterPercent, position });
  const session = useRef({ seconds: 0, sentPercent: 0, sentAt: 0, isSending: false, finished: savedPercent === 100 });

  useEffect(() => {
    place.current = { chapterPercent, position };
  }, [chapterPercent, position]);

  useEffect(() => {
    if (!isTracked) return;
    const send = async () => {
      const now = session.current;
      const { chapterPercent, position } = place.current;
      now.isSending = true;
      setStatus("saving");
      try {
        const activeSeconds = Math.min(now.seconds, 3600);
        const saved = await recordProgressAction({ chapterId, activeSeconds, chapterPercent, position });
        if (saved === "signedOut") return setStatus("signedOut");
        now.sentPercent = chapterPercent;
        if (saved) {
          now.finished = saved.completed;
          setPercent(saved.percent);
        }
        setStatus(!saved ? "waiting" : saved.completed ? "completed" : "saved");
      } catch {
        setStatus("failed");
      } finally {
        now.sentAt = Date.now();
        now.isSending = false;
      }
    };

    const timer = window.setInterval(() => {
      const now = session.current;
      const reached = place.current.chapterPercent;
      if (document.visibilityState !== "visible" || !document.hasFocus()) return;
      now.seconds += 1;
      if (now.isSending || now.seconds < 20 || reached < 10) return;

      const isDue = Date.now() - now.sentAt >= 15_000 || reached >= now.sentPercent + 5;
      // Eserin bittiği ancak ikinci kayıtta yazılır; son sayfada beklemeden hemen gönderilir.
      const mayFinish = isLastChapter && !now.finished && reached >= 90 && Date.now() - now.sentAt >= 1500;
      if (isDue || mayFinish) void send();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isTracked, chapterId, isLastChapter]);

  return { percent: percent ?? 0, status: texts[status], isSignedOut: status === "signedOut" };
}
