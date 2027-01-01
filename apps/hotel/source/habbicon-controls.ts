import type { HabbiconControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const createHabbiconControls = ({ session, stage, texts, world }: ControlSources): HabbiconControls => ({
  habbicons: world.habbicons,
  commands: session.panelCommands.habbicons,
  loadTitles: texts.loadHabbiconTitles,
  openCollection: () => stage.openPanel('habbicons'),
});
