import { reviewStage } from "@/content/admin/labels";
import { workPage } from "@/content/admin/works";
import { assignReviewAction, returnReviewAction } from "@/server/admin/actions";
import { getAssignableEditors, type getWork } from "@/server/admin/works";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { InlineForm } from "./InlineForm";
import { Panel } from "./Panel";

const { review: texts } = workPage;

type Work = NonNullable<Awaited<ReturnType<typeof getWork>>>;

const Assign = async ({ work: { id, author, assignedEditor } }: { work: Work }) => {
  const editors = await getAssignableEditors([author.id, ...(assignedEditor ? [assignedEditor.id] : [])]);
  if (editors.length === 0) return <p className={styles.empty}>{texts.noEditor}</p>;

  return (
    <InlineForm action={assignReviewAction.bind(null, id)} submit={texts.assign} tone="primary">
      <select name="editor" defaultValue="" aria-label={texts.editor} required>
        <option value="" disabled>
          {texts.choose}
        </option>
        {editors.map((editor) => (
          <option key={editor.id} value={editor.id}>
            {authorName(editor)} · {editor.email}
          </option>
        ))}
      </select>
    </InlineForm>
  );
};

/** Bekleyen incelemeye editör atar, süren incelemeyi havuza döndürür. */
export function ReviewControl({ work }: { work: Work }) {
  const { id, editorReviewStatus: status, editorReviewAssignments } = work;
  if (status === "requested" || status === "awaiting_second_editor") {
    return (
      <Panel title={texts.title}>
        <p className={styles.text}>{texts.waiting(reviewStage[status === "requested" ? "first" : "second"])}</p>
        <Assign work={work} />
      </Panel>
    );
  }
  if (status === "in_progress" || status === "second_in_progress") {
    const stage = status === "in_progress" ? "first" : "second";
    const editor = editorReviewAssignments.find((assignment) => assignment.stage === stage)?.editor;
    return (
      <Panel title={texts.title} count={editor ? authorName(editor) : undefined}>
        <p className={styles.text}>{texts.active(reviewStage[stage])}</p>
        <InlineForm action={returnReviewAction.bind(null, id)} submit={texts.release} />
      </Panel>
    );
  }
  return null;
}
