import styles from "./contract-text.module.css";

/** Sözleşmenin düz metni; "## " ile başlayan satırlar başlık olur, satır sonları korunur. */
export function ContractText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}|\n(?=## )|(?<=^## .*)\n/mu).filter((block) => block.trim() !== "");
  return (
    <div className={styles.text}>
      {blocks.map((block, index) =>
        block.startsWith("## ") ? <h2 key={index}>{block.slice(3)}</h2> : <p key={index}>{block}</p>,
      )}
    </div>
  );
}
