import styles from "./publisher.module.css";

/** Ad ve değer çiftleri. */
export const Facts = ({ facts }: { facts: { name: string; value: string | number }[] }) => (
  <dl className={styles.facts}>
    {facts.map(({ name, value }) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);
