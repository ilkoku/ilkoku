import { problemLabels } from "@/content/admin/seo";
import { isError, type Problem } from "@/lib/admin/seo";

import styles from "./admin.module.css";
import { Badge } from "./Panel";

export const problemText = ({ code, detail }: Problem) => (detail ? `${problemLabels[code]} (${detail})` : problemLabels[code]);

export const ProblemList = ({ problems }: { problems: Problem[] }) => (
  <ul className={styles.stack}>
    {problems.map((problem) => (
      <li key={problem.code} className={styles.row}>
        <Badge tone={isError(problem) ? "bad" : "wait"}>{isError(problem) ? "Hata" : "Öneri"}</Badge>
        <span>
          {problemText(problem)}
        </span>
      </li>
    ))}
  </ul>
);
