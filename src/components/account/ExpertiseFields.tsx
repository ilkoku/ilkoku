import { editorExpertise as texts } from "@/content/account";
import type { GenreGroup } from "@/lib/writer/genres";

import { TextArea } from "./Field";
import { GenrePicker } from "./GenrePicker";
import publisher from "./publisher-fields.module.css";

type ExpertiseFieldsProps = { groups: readonly GenreGroup[]; bio?: string };

/** Editör adayının uzmanlık türleri ve kısa tanıtımı. */
export const ExpertiseFields = ({ groups, bio = "" }: ExpertiseFieldsProps) => (
  <fieldset className={publisher.application}>
    <legend>{texts.title}</legend>
    <p className={publisher.intro}>{texts.text}</p>
    <section className={publisher.part}>
      <header>
        <h3>{texts.genres}</h3>
      </header>
      <GenrePicker groups={groups} initial={[]} />
    </section>
    <TextArea {...texts.bio} name="bio" maxLength={600} defaultValue={bio} />
  </fieldset>
);
