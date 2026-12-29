import type { PreferenceControls, WiredMenuControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

const UNKNOWN_HASH = 0;

export const createWiredMenuControls = (
  { loadDescriber, session, stage, world }: ControlSources,
  preferences: PreferenceControls,
): WiredMenuControls => ({
  menu: world.wiredMenu,
  wired: world.wired,
  room: world.room,
  commands: session.wiredTools.menu,
  picking: stage.picking,
  preferences,
  refreshVariables: () => session.wired.refreshVariables(UNKNOWN_HASH),
  loadDescriber,
});
