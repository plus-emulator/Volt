import type { HotelControls, WiredControls, WiredMenuControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { createTraxControls } from './trax-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';
import { createWiredRoomControls } from './wired-room-controls.ts';

export const createWiredToolControls = (
  sources: ControlSources,
  preferences: WiredMenuControls['preferences'],
): Pick<HotelControls, 'wired' | 'wiredChests' | 'wiredMenu' | 'wiredRoom'> => {
  const { locateImage, session, settings, stage, texts, world } = sources;
  const { loadWiredTexts: loadTexts } = texts;
  const art = { loadTexts, pictureArtUrl: `${settings.assetUrl}/packed/pictures` };
  const announce: WiredControls['announce'] = (news) => world.announcements.add({ kind: 'wired', news });
  const wiredChests = createWiredChestControls(sources);
  return {
    wired: createWiredControls({
      ...world,
      ...art,
      commands: session.panelCommands.wired,
      announce,
      trax: createTraxControls(sources),
      followLink: stage.links.follow,
      loadCarriedItemTitles: texts.loadCarriedItemTitles,
      requestGroups: session.panelCommands.groups.requestOwn,
    }),
    wiredChests,
    wiredRoom: createWiredRoomControls(world.wiredRoom, session, art),
    wiredMenu: {
      menu: world.wiredMenu,
      wired: world.wired,
      room: world.room,
      commands: session.panelCommands.wiredMenu,
      picking: stage.picking,
      preferences,
      chests: wiredChests,
      checkVariables: session.panelCommands.wired.checkVariables,
      selection: stage.selection,
      locateImage,
      view: stage.view,
      loadFurniturePainter: stage.building.loadFurniturePainter,
      loadTexts,
      openProfile: session.profile.open,
      openHoldingsHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/wct_uservars') : undefined,
      announce,
    },
  };
};
