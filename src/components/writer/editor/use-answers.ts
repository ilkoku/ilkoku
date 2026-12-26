"use client";

import { useState } from "react";

type AnswersOptions = {
  text: string;
  /** Bu ekranda yazılmış bir şey var mı? Açılıştaki metin karşılık almaz. */
  isTyping: boolean;
  hasReachedGoal: boolean;
  itemId: string;
};

const sentenceEnd = /\p{L}[.!?…]["”’»)]*\s*$/u;

/**
 * Sahnenin yazara karşılığı: bölümde yazdığı ilk cümle bitince ve günlük hedef dolunca bir kez.
 * Dönen sayı her karşılıkta artar.
 */
export function useAnswers({ text, isTyping, hasReachedGoal, itemId }: AnswersOptions) {
  const [answers, setAnswers] = useState(0);
  const [answeredFor, setAnsweredFor] = useState("");
  const [hadGoal, setHadGoal] = useState(hasReachedGoal);

  if (isTyping && answeredFor !== itemId && sentenceEnd.test(text)) {
    setAnsweredFor(itemId);
    setAnswers(answers + 1);
  }
  if (hasReachedGoal && !hadGoal) {
    setHadGoal(true);
    setAnswers(answers + 1);
  }
  return answers;
}
