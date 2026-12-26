import type { MarkTool } from "./use-marks";

const paths: Record<MarkTool | "list", string> = {
  highlight: "m14 4 6 6-9 9H5v-6l9-9ZM12 6l6 6M4 21h16",
  underline: "M7 4v7a5 5 0 0 0 10 0V4M5 21h14",
  pin: "M14 4a2 2 0 0 1 2 2v3l2 2v2H6v-2l2-2V6a2 2 0 0 1 2-2h4ZM12 13v9",
  reading_position: "M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.5L6 21V4.5Z",
  note: "M5 4h14v12H9l-4 4V4ZM9 8h6M9 12h4",
  eraser: "m4.5 15.5 9-9a2.1 2.1 0 0 1 3 0l3 3a2.1 2.1 0 0 1 0 3L11 21H7a2.5 2.5 0 0 1-2.5-2.5v-3ZM7 13l5 5M11 21h9",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
};

/** İşaret araçlarının çizgi simgeleri. */
export function ToolIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
