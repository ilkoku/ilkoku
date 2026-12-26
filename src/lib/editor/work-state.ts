import { workStates } from "@/content/editor";

import type { EditorWork } from "./types";

export const stateOf = ({ review, isMine }: EditorWork) =>
  workStates[review === "in_progress" && !isMine ? "others" : review];
