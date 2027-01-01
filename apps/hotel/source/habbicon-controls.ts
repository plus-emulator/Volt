import type { HabbiconControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const createHabbiconControls = (
  { session, stage, texts, world }: ControlSources,
  locateImage: HabbiconControls['locateImage'],
): HabbiconControls => ({
  habbicons: world.habbicons,
  catalogue: world.catalogue,
  purse: world.purse,
  newThings: { newThings: world.newThings, markSeen: session.panelCommands.newThings.markSeen },
  commands: session.panelCommands.habbicons,
  loadTitles: texts.loadHabbiconTitles,
  locateImage,
  openCollection: () => stage.openPanel('habbicons'),
});
