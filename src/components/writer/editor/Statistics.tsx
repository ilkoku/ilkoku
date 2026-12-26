"use client";

import { classification as classificationTexts, dailyGoal, writingDesk } from "@/content/writer";
import { ratings } from "@/lib/catalog/query";
import { readingMinutes } from "@/lib/words";
import type { Classification } from "@/lib/writer/types";

import { ClassificationFields } from "../ClassificationFields";
import styles from "./statistics.module.css";

const texts = writingDesk.statistics;
const readiness = writingDesk.readiness;

type StatisticsProps = {
  words: number;
  characters: number;
  totalWords: number;
  wordsToday: number;
  classification: Classification;
  onClassification: (classification: Classification) => void;
  /** Yayına engel olan eksikler. */
  missing: string[];
  isPublished: boolean;
  isOpen: boolean;
  onOpen: (isOpen: boolean) => void;
};

const count = (value: number) => value.toLocaleString("tr-TR");

export function Statistics(props: StatisticsProps) {
  const { words, characters, totalWords, wordsToday, classification, onClassification } = props;
  const { missing, isPublished, isOpen, onOpen } = props;
  const cards = [
    { label: texts.words, value: count(words) },
    { label: texts.characters, value: count(characters) },
    { label: texts.reading, value: `${readingMinutes(words)} dk` },
    { label: texts.total, value: count(totalWords) },
  ];

  return (
    <section className={styles.panel} aria-label={texts.title}>
      <h2>{texts.title}</h2>
      <dl>
        {cards.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>{texts.goal}</dt>
          <dd>
            {count(wordsToday)} / {count(dailyGoal)}
            <progress max={dailyGoal} value={Math.min(wordsToday, dailyGoal)} aria-label={texts.goal} />
            <small>{wordsToday >= dailyGoal ? texts.goalReached : `${count(dailyGoal - wordsToday)} kelime kaldı`}</small>
          </dd>
        </div>
      </dl>

      <div className={styles.readiness}>
        <header>
          <h3>{readiness.title}</h3>
          <strong data-ready={missing.length === 0}>{missing.length > 0 ? readiness.missing : isPublished ? readiness.published : readiness.ready}</strong>
          <button type="button" aria-expanded={isOpen} onClick={() => onOpen(!isOpen)}>
            {isOpen ? readiness.close : readiness.edit}
          </button>
        </header>
        {isOpen ? (
          <div className={styles.details}>
            <p>
              {missing.length > 0
                ? `Eksik: ${missing.join(", ")}`
                : `${classificationTexts.rating}: ${ratings[classification.rating].label}`}
            </p>
            <ClassificationFields value={classification} onChange={onClassification} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
