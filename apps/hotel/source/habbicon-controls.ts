import type { HabbiconControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { loadMessageTexts } from './message-texts.ts';
import { paintImage } from './paint-image.ts';

export const createHabbiconControls = (
  { artSources, session, stage, world }: ControlSources,
  locateImage: HabbiconControls['locateImage'],
): HabbiconControls => {
  let titles: Promise<ReadonlyMap<string, string>> | undefined;
  return {
    habbicons: world.habbicons,
    catalogue: world.catalogue,
    purse: world.purse,
    newThings: { newThings: world.newThings, markSeen: session.belongings.newThings.markSeen },
    commands: session.belongings.habbicons,
    loadImage: async (habbiconId) => {
      const art = await artSources.habbicons.load(habbiconId);
      return art && paintImage(art.still);
    },
    loadTitles: () => {
      titles ??= loadMessageTexts(`${artSources.assetUrl}/packed/habbicon-titles.txt`);
      return titles;
    },
    locateImage,
    openCollection: () => stage.openPanel('habbicons'),
  };
};
