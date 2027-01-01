import { createLabelWindow, createRankingEdit, type HotelControls } from '@volt/interface';
import type { ControlSources } from './controls/hotel-controls.ts';
import { createTraxControls } from './controls/trax-controls.ts';
import { createWiredChestControls } from './controls/wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';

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
    wiredRoom: {
      snapshot: world.wiredRoom,
      cinematic: session.panelCommands.cinematic,
      labels: session.panelCommands.labels,
      labelWindow: createLabelWindow(world.wiredRoom.labels),
      clicks: session.clicks,
      links: session.panelCommands.links,
      rankings: session.rankings,
      rankingEdit: createRankingEdit(),
      screens: session.panelCommands.screens,
    },
    wiredMenu: { menu: world.wiredMenu, commands: session.panelCommands.wiredMenu },
  };
};
