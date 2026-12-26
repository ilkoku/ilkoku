"use client";

import { useEffect, useRef, useState } from "react";

import { readingPage } from "@/content/reader";

const { comments: texts } = readingPage;
const limit = 600;

type CommentFieldProps = { label?: string; placeholder?: string; saved?: string };

/** Yorum yazma kutusu; kalan karakter sayısını yazdıkça gösterir. */
export function CommentField({ label = texts.label, placeholder = texts.placeholder, saved = "" }: CommentFieldProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [length, setLength] = useState(saved.length);

  useEffect(() => {
    // Yorum gönderilince form boşalır; sayaç da başa döner.
    const form = field.current?.form;
    const onReset = () => setLength(saved.length);
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, [saved]);

  return (
    <label>
      {label}
      <textarea
        ref={field}
        name="comment"
        minLength={3}
        maxLength={limit}
        placeholder={placeholder}
        defaultValue={saved}
        onChange={(event) => setLength(event.target.value.length)}
        required
      />
      <small>{texts.left(limit - length)}</small>
    </label>
  );
}
