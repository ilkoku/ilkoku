import type { ReactNode } from "react";

import styles from "./contact.module.css";

type ContactIconName = "message" | "help" | "copyright" | "shield";

const shapes: Record<ContactIconName, ReactNode> = {
  message: (
    <>
      <path d="M21 15a4 4 0 0 1-4 4H9l-5 3v-7a4 4 0 0 1-1-2.6V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
      <path d="M8 9h8M8 13h5" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.8 9a2.4 2.4 0 1 1 3.5 2.15c-.85.45-1.3.95-1.3 1.85M12 17h.01" />
    </>
  ),
  copyright: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 9.5a4 4 0 1 0 0 5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 20 6v6c0 4.8-3.2 7.4-8 9-4.8-1.6-8-4.2-8-9V6l8-3Z" />
      <path d="m8.5 12 2.2 2.2 4.8-5" />
    </>
  ),
};

/** Renkli kutu içinde duran süs simgesi. */
export function ContactIcon({ name }: { name: ContactIconName }) {
  return (
    <span className={styles.icon} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      >
        {shapes[name]}
      </svg>
    </span>
  );
}
