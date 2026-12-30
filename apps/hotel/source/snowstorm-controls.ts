import type { CatalogueControls, GroupControls, ProfileControls, SnowstormControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

interface NeededControls {
  readonly groups: GroupControls;
  readonly profile: ProfileControls;
  readonly shop: CatalogueControls;
}

export const createSnowstormControls = (sources: ControlSources, controls: NeededControls): SnowstormControls => {
  const { artSources, session, settings, world } = sources;
  const { contestant, snowstorm } = session.panelCommands;
  return {
    ...controls,
    snowstorm: world.snowstorm,
    player: world.player,
    commands: snowstorm,
    say: contestant.say,
    openArena: async (container) => {
      const { openArena } = await import('./arena/open-arena.ts');
      return openArena(container, { ...world, artSources, commands: contestant, imageUrl: settings.imageUrl });
    },
  };
};
