import type { HotelControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { createTraxControls } from './trax-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';
import { createWiredRoomControls } from './wired-room-controls.ts';

export const createWiredToolControls = (
  sources: ControlSources,
): Pick<HotelControls, 'wired' | 'wiredChests' | 'wiredMenu' | 'wiredRoom'> => {
  const { session, settings, stage, texts, world } = sources;
  return {
    wired: createWiredControls({
      ...world,
      loadTexts: texts.loadWiredTexts,
      pictureArtUrl: `${settings.assetUrl}/packed/pictures`,
      commands: session.panelCommands.wired,
      announce: (news) => world.announcements.add({ kind: 'wired', news }),
      trax: createTraxControls(sources),
      followLink: stage.links.follow,
    }),
    wiredChests: createWiredChestControls(sources),
    wiredRoom: createWiredRoomControls(world.wiredRoom, session),
    wiredMenu: {
      menu: world.wiredMenu,
      commands: session.panelCommands.wiredMenu,
      openHoldingsHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/wct_uservars') : undefined,
    },
  };
};
