"use client";

import { useState } from "react";

import { AccountForm } from "@/components/account/AccountForm";
import { Field } from "@/components/account/Field";
import account from "@/components/account/form.module.css";
import { filesPage } from "@/content/publisher";
import { acceptedFiles, largestFile, type UploadCategory } from "@/lib/publisher/files";
import { uploadFileAction } from "@/server/publisher/file-actions";

import styles from "./publisher.module.css";

const texts = filesPage.upload;

type Option = { value: string; label: string };
type ChoiceProps = { label: string; name: string; options: Option[] };

const Choice = ({ label, name, options }: ChoiceProps) => (
  <label className={account.field}>
    <span>{label}</span>
    <select name={name} defaultValue={options.length === 1 ? options[0].value : ""} required>
      <option value="" disabled>
        {texts.choose}
      </option>
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  </label>
);

type UploadFormProps = { targets: { id: string; label: string }[]; categories: UploadCategory[] };

/** Bir sürece belge ekler. Büyük dosya, boşuna yüklenmeden tarayıcıda durdurulur. */
export function UploadForm({ targets, categories }: UploadFormProps) {
  const [problem, setProblem] = useState("");
  return (
    <AccountForm action={uploadFileAction} submit={texts.submit} resetOnSuccess>
      <div className={styles.pairs}>
        <Choice
          label={texts.submission}
          name="submission"
          options={targets.map(({ id, label }) => ({ value: id, label }))}
        />
        <Choice
          label={texts.category}
          name="category"
          options={categories.map((category) => ({ value: category, label: filesPage.categories[category] }))}
        />
      </div>
      <Field
        label={texts.file}
        hint={problem || texts.hint}
        name="file"
        type="file"
        accept={acceptedFiles}
        required
        onChange={({ target }) => {
          const isTooLarge = (target.files?.[0]?.size ?? 0) > largestFile;
          setProblem(isTooLarge ? texts.errors.size : "");
          target.setCustomValidity(isTooLarge ? texts.errors.size : "");
        }}
      />
    </AccountForm>
  );
}
