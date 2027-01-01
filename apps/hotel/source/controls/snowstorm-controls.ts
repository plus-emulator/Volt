import type { SnowstormControls } from '@volt/interface';
import { dressForTeam } from '../arena/dress-for-team.ts';
import type { ControlSources } from './hotel-controls.ts';

export const createSnowstormControls = ({
  artSources,
  session,
  settings,
  world,
}: ControlSources): SnowstormControls => {
  const { contestant, snowstorm } = session.panelCommands;
  return {
    snowstorm: world.snowstorm,
    commands: snowstorm,
    dressForTeam,
    say: contestant.say,
    openArena: async (container) => {
      const { openArena } = await import('../arena/open-arena.ts');
      return openArena(container, { ...world, artSources, commands: contestant, imageUrl: settings.imageUrl });
    },
  };
};
