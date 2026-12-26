/*
 * Söyleyerek yazma, tarayıcının ses tanımasıyla. Türkçe paketi cihazda kuruluysa ses dışarı çıkmaz;
 * değilse tarayıcı sesi kendi hizmetine gönderir. Hangisi olduğu yazara başlamadan önce söylenir.
 */
const language = "tr-TR";

type Recognition = EventTarget & {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  processLocally?: boolean;
  start: () => void;
  abort: () => void;
};
type RecognitionClass = {
  new (): Recognition;
  available?: (options: { langs: string[]; processLocally: boolean }) => Promise<string>;
};
type ResultEvent = Event & { resultIndex: number; results: SpeechRecognitionResultList };

function findRecognition(): RecognitionClass | null {
  const { SpeechRecognition, webkitSpeechRecognition } = window as unknown as Record<string, RecognitionClass | undefined>;
  return SpeechRecognition ?? webkitSpeechRecognition ?? null;
}

export type DictationPlace = "none" | "device" | "service";

export async function findDictation(): Promise<DictationPlace> {
  const recognition = findRecognition();
  if (!recognition) return "none";
  const local = await recognition.available?.({ langs: [language], processLocally: true }).catch(() => "unavailable");
  return local === "available" ? "device" : "service";
}

const marks: [RegExp, string][] = [
  [/\s*\b(?:yeni paragraf|yeni satır)(?=\s|$)\s*/giu, "\n"],
  [/\s*(?<=^|\s)soru işareti(?=\s|$)/giu, "?"],
  [/\s*(?<=^|\s)ünlem(?: işareti)?(?=\s|$)/giu, "!"],
  [/\s*(?<=^|\s)üç nokta(?=\s|$)/giu, "…"],
  [/\s*(?<=^|\s)iki nokta(?=\s|$)/giu, ":"],
  [/\s*(?<=^|\s)nokta(?=\s|$)/giu, "."],
  [/\s*(?<=^|\s)virgül(?=\s|$)/giu, ","],
];

/** Söylenen işaretleri koyar, cümle başını büyütür; `before` imleçten önceki metindir. */
export function writeDown(spoken: string, before: string): string {
  const text = marks.reduce((result, [word, sign]) => result.replace(word, sign), spoken.trim());
  const isOpening = /(?:^|[.!?…\n])\s*$/u.test(before);
  const cased = text.replace(/([.!?…]\s*|\n\s*|^)(\p{Ll})/gu, (whole, lead: string, letter: string, place: number) =>
    place > 0 || lead !== "" || isOpening ? lead + letter.toLocaleUpperCase("tr-TR") : whole,
  );
  const needsSpace = before !== "" && !/\s$/u.test(before) && !/^[.,!?…:\n]/u.test(cased);
  return needsSpace ? ` ${cased}` : cased;
}

export type DictationProblem = "blocked" | "failed";

type DictationOptions = {
  place: DictationPlace;
  onHeard: (text: string) => void;
  /** Söylenirken henüz kesinleşmeyen sözler. */
  onGuess: (text: string) => void;
  onEnd: (problem: DictationProblem | null) => void;
};

/** Dinlemeyi başlatır; dönen işlev durdurur. */
export function startDictation({ place, onHeard, onGuess, onEnd }: DictationOptions) {
  const Recognition = findRecognition();
  if (!Recognition) return () => undefined;
  const recognition = new Recognition();
  recognition.lang = language;
  recognition.continuous = true;
  recognition.interimResults = true;
  if (place === "device") recognition.processLocally = true;
  let isStopped = false;
  const stop = (problem: DictationProblem | null) => {
    if (isStopped) return;
    isStopped = true;
    recognition.abort();
    onEnd(problem);
  };

  recognition.addEventListener("result", (event) => {
    const { resultIndex, results } = event as ResultEvent;
    let guess = "";
    for (const result of Array.from(results).slice(resultIndex)) {
      if (result.isFinal) onHeard(result[0].transcript);
      else guess += result[0].transcript;
    }
    onGuess(guess);
  });
  recognition.addEventListener("error", (event) => {
    const { error } = event as Event & { error: string };
    // Susmak hata değildir; dinleme sürer.
    if (error === "no-speech" || error === "aborted") return;
    stop(error === "not-allowed" || error === "service-not-allowed" ? "blocked" : "failed");
  });
  // Tarayıcı uzun sessizlikte kendiliğinden bitirir; yazar durdurana kadar yeniden başlar.
  recognition.addEventListener("end", () => {
    if (!isStopped) recognition.start();
  });
  recognition.start();
  return () => stop(null);
}
