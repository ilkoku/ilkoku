import { editorNavigation } from "@/content/editor";
import { contentArea } from "@/content/cms/navigation";
import { publisherNavigation } from "@/content/publisher";
import { memberNavigation, readerNavigation } from "@/content/reader";
import { writerNavigation } from "@/content/writer";
import { footerColumns, legalLinks, mainMenus } from "@/lib/navigation";

import { salesTabs } from "./commerce";
import { contractTabs, templateTabs } from "./contracts";
import { financeTabs } from "./finance";
import { adminNavigation } from "./navigation";

type Link = { label: string; href: string };

const links: Link[] = [
  ...mainMenus.flatMap(({ groups }) => groups.flatMap((group) => group.links)),
  ...footerColumns.flatMap((column) => column.links),
  ...legalLinks,
  ...memberNavigation,
  ...readerNavigation,
  ...writerNavigation,
  ...editorNavigation,
  ...publisherNavigation.flatMap(({ items }) => items),
  ...contentArea({ isAdmin: true, canPublish: true }).groups.flatMap((group) => group.links),
  ...[salesTabs, financeTabs, contractTabs, templateTabs].flatMap((tabs) => tabs.links),
  ...adminNavigation.flatMap((group) => group.links),
];

/** Sayfaların menülerdeki adları, adrese göre; menüde olmayan sayfa burada bulunmaz. */
export const pageNames = new Map(links.map(({ label, href }) => [href, label]));
