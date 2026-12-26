import { redirect } from "next/navigation";

import { editorWorksPage } from "@/content/editor";

export default function EditorPage() {
  redirect(editorWorksPage.path);
}
