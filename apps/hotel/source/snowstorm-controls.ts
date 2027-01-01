import type {
  CatalogueControls,
  FriendsControls,
  GroupControls,
  ProfileControls,
  SnowstormControls,
} from '@volt/interface';
import { dressForTeam } from './arena/dress-for-team.ts';
import type { ControlSources } from './hotel-controls.ts';

interface NeededControls {
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly profile: ProfileControls;
  readonly shop: CatalogueControls;
}

export const createSnowstormControls = (sources: ControlSources, controls: NeededControls): SnowstormControls => {
  const { artSources, session, settings, stage, world } = sources;
  const { contestant, snowstorm } = session.panelCommands;
  return {
    ...controls,
    snowstorm: world.snowstorm,
    player: world.player,
    hasHiddenBubbles: stage.hasHiddenBubbles,
    preferences: world.preferences,
    commands: snowstorm,
    dressForTeam,
    say: contestant.say,
    openArena: async (container) => {
      const { openArena } = await import('./arena/open-arena.ts');
      return openArena(container, { ...world, artSources, commands: contestant, imageUrl: settings.imageUrl });
    },
  };
};
