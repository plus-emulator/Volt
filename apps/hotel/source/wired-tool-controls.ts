import type { HotelControls, PreferenceControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';
import { createWiredRoomControls } from './wired-room-controls.ts';

const UNKNOWN_HASH = 0;

export const createWiredToolControls = (
  sources: ControlSources,
  preferences: PreferenceControls,
): Pick<HotelControls, 'wired' | 'wiredChests' | 'wiredMenu' | 'wiredRoom'> => {
  const { loadDescriber, session, settings, stage, world } = sources;
  const wiredChests = createWiredChestControls(sources);
  return {
    wired: createWiredControls(session.wired, world.player),
    wiredChests,
    wiredRoom: createWiredRoomControls(world.wiredRoom, session.wired.room, settings.assetUrl),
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
