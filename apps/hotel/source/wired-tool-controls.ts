import type { HotelControls, PreferenceControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';

const UNKNOWN_HASH = 0;

export const createWiredToolControls = (
  sources: ControlSources,
  preferences: PreferenceControls,
): Pick<HotelControls, 'wiredChests' | 'wiredMenu'> => {
  const { loadDescriber, session, stage, world } = sources;
  const wiredChests = createWiredChestControls(sources);
  return {
    wiredChests,
    wiredMenu: {
      menu: world.wiredMenu,
      wired: world.wired,
      room: world.room,
      commands: session.wiredTools.menu,
      picking: stage.picking,
      preferences,
      chests: wiredChests,
      refreshVariables: () => session.wired.refreshVariables(UNKNOWN_HASH),
      loadDescriber,
    },
  };
};
