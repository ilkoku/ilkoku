/** Tarayıcının kendi okuma sesi. Cihazda çalışan Türkçe ses varsa o seçilir. */
export function turkishVoice(): SpeechSynthesisVoice | null {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices().filter(({ lang }) => lang.toLowerCase().startsWith("tr"));
  return voices.find(({ localService }) => localService) ?? voices[0] ?? null;
}

/** Sesler sayfa açıldıktan sonra gelebilir. */
export function subscribeToVoices(onChange: () => void) {
  if (!("speechSynthesis" in window)) return () => undefined;
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", onChange);
}

/** Uzun metin tek seferde yarıda kesilebildiği için cümle cümle okunur. */
export function readAloud(paragraphs: string[], voice: SpeechSynthesisVoice, onParagraph: (index: number) => void, onEnd: () => void) {
  const { speechSynthesis } = window;
  const sentences = new Intl.Segmenter("tr", { granularity: "sentence" });
  const parts = paragraphs.flatMap((paragraph, index) =>
    [...sentences.segment(paragraph)].map(({ segment }) => ({ text: segment.trim(), index })).filter(({ text }) => text),
  );
  let isStopped = false;
  speechSynthesis.cancel();
  const say = (place: number) => {
    if (isStopped) return;
    if (place >= parts.length) return onEnd();
    const { text, index } = parts[place];
    if (index !== parts[place - 1]?.index) onParagraph(index);
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.onend = () => say(place + 1);
    speech.onerror = () => {
      if (!isStopped) onEnd();
    };
    speechSynthesis.speak(speech);
  };
  say(0);
  return () => {
    isStopped = true;
    speechSynthesis.cancel();
  };
}
