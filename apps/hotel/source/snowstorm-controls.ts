import type { CatalogueControls, GroupControls, ProfileControls, SnowstormControls } from '@volt/interface';
import { addStylesheet } from './add-stylesheet.ts';
import type { ControlSources } from './hotel-controls.ts';

interface NeededControls {
  readonly groups: GroupControls;
  readonly profile: ProfileControls;
  readonly shop: CatalogueControls;
}

export const createSnowstormControls = (sources: ControlSources, controls: NeededControls): SnowstormControls => {
  const { artSources, session, settings, stage, world } = sources;
  const { buyMatches, contestant, join, leave, request, requestRanking, requestRematch } = session.snowstorm;
  let hasArt = false;
  return {
    ...controls,
    snowstorm: world.snowstorm,
    player: world.player,
    commands: { buyMatches, join, leave, request, requestRanking, requestRematch, say: contestant.say },
    loadArt: () => {
      if (!hasArt) addStylesheet(`${settings.assetUrl}/packed/snowstorm.css`);
      hasArt = true;
    },
    loadPortrait: stage.view.loadPortrait,
    openArena: async (container) => {
      const { openArena } = await import('./arena/open-arena.ts');
      return openArena(container, { ...world, artSources, commands: contestant, imageUrl: settings.imageUrl });
    },
  };
};
