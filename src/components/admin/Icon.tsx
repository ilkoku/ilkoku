import type { ReactNode } from "react";

import type { AdminIcon } from "@/content/admin/navigation";

const shapes: Record<AdminIcon, ReactNode> = {
  scale: <path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.2 3.2 0 0 0 6 0ZM19 7l-3 7a3.2 3.2 0 0 0 6 0Z" />,
  applications: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>
  ),
  alert: <path d="M12 3 2.5 20h19ZM12 9.5v5M12 17.3v.1" />,
  archive: <path d="M3 4h18v5H3ZM5 9v11h14V9M10 13h4" />,
  arrow: <path d="M5 4v7a4 4 0 0 0 4 4h11M15 10l5 5-5 5" />,
  authors: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  comments: <path d="M4 4h16v12H9l-5 4ZM8 9h8M8 12h5" />,
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  editors: <path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10ZM14 7l3 3" />,
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  flask: <path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9" />,
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m4 18 5.5-5 3.5 3 3-2.5 4 3.5" />
    </>
  ),
  key: (
    <>
      <circle cx="7.5" cy="15.5" r="4" />
      <path d="m10.5 12.5 9-9M16 7l3 3" />
    </>
  ),
  map: <path d="m3 6 6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5ZM9 3.5V18M15 6v14.5" />,
  megaphone: <path d="M4 10v4h3l9 5V5l-9 5ZM19 9a4 4 0 0 1 0 6M8 14.5V19h3v-3" />,
  money: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  page: <path d="M6 3h8l5 5v13H6ZM14 3v5h5M9 13h7M9 17h5" />,
  pulse: <path d="M2 12h5l2.5-7 5 14 2.5-7h5" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </>
  ),
  shield: <path d="m12 3 8 3v6c0 4.8-3.2 7.4-8 9-4.8-1.6-8-4.2-8-9V6ZM8.7 12l2.3 2.3 4.4-4.6" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />,
  log: <path d="M12 22a10 10 0 1 0-10-10M2 4v6h6M12 6v6l4 2" />,
  publishers: <path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-7h6v7" />,
  readers: (
    <>
      <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20a6 6 0 0 1 12 0M14 15a5 5 0 0 1 7 4.5" />
    </>
  ),
  works: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22Z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22Z" />
    </>
  ),
};

export const Icon = ({ name }: { name: AdminIcon }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {shapes[name]}
  </svg>
);
