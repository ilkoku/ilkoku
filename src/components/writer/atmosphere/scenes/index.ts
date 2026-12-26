import type { FamilyName } from "@/lib/writer/atmosphere/families";

import { blinds } from "./blinds";
import { eveningStreet } from "./evening-street";
import { openSky } from "./open-sky";
import { orbit } from "./orbit";
import { photoScenes } from "./photo-scenes";
import { rainyWindow } from "./rainy-window";
import type { Scene } from "./types";
import { windowLight } from "./window-light";

export const scenes: Record<FamilyName, Scene> = {
  ...photoScenes,
  rainyWindow,
  orbit,
  morningWindow: windowLight,
  paperDay: openSky,
  livelyStreet: eveningStreet,
  brightStudio: blinds,
};
