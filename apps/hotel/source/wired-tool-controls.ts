import type { HotelControls, PreferenceControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';

const UNKNOWN_HASH = 0;

export const createWiredToolControls = (
  sources: ControlSources,
  preferences: PreferenceControls,
): Pick<HotelControls, 'wired' | 'wiredChests' | 'wiredMenu'> => {
  const { loadDescriber, session, stage, world } = sources;
  const wiredChests = createWiredChestControls(sources);
  return {
    wired: createWiredControls(session.wired, world.player),
    wiredChests,
    wiredMenu: {
      menu: world.wiredMenu,
      wired: world.wired,
      room: world.room,
      commands: session.wired.tools.menu,
      picking: stage.picking,
      preferences,
      chests: wiredChests,
      refreshVariables: () => session.wired.refreshVariables(UNKNOWN_HASH),
      loadDescriber,
    },
  };
};
