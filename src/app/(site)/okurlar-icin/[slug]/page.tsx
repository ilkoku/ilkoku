import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LessonPage } from "@/components/lessons/LessonPage";
import { readingSchool, getLesson, loadLessonContent } from "@/lib/lessons";
import { pageMetadata } from "@/lib/metadata";
import { editedText } from "@/server/content/texts";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return readingSchool.lessons.map(({ slug }) => ({ slug }));
}

async function loadLesson(params: PageProps["params"]) {
  const { slug } = await params;
  const lesson = getLesson(readingSchool, slug);
  if (!lesson) notFound();
  return { lesson, content: await editedText(`lesson:reading:${slug}`, await loadLessonContent(readingSchool, slug)) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lesson, content } = await loadLesson(params);
  return pageMetadata({ title: content.seoTitle, description: content.seoDescription, path: lesson.href });
}

export default async function ReadingLessonPage({ params }: PageProps) {
  return <LessonPage school={readingSchool} {...await loadLesson(params)} />;
}
