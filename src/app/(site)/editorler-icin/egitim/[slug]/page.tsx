import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LessonPage } from "@/components/lessons/LessonPage";
import { editingSchool, getLesson, loadLessonContent } from "@/lib/lessons";
import { pageMetadata } from "@/lib/metadata";
import { editedText } from "@/server/content/texts";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return editingSchool.lessons.map(({ slug }) => ({ slug }));
}

async function loadLesson(params: PageProps["params"]) {
  const { slug } = await params;
  const lesson = getLesson(editingSchool, slug);
  if (!lesson) notFound();
  return { lesson, content: await editedText(`lesson:editing:${slug}`, await loadLessonContent(editingSchool, slug)) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lesson, content } = await loadLesson(params);
  return pageMetadata({ title: content.seoTitle, description: content.seoDescription, path: lesson.href });
}

export default async function EditingLessonPage({ params }: PageProps) {
  return <LessonPage school={editingSchool} {...await loadLesson(params)} />;
}
