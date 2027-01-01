import type { HabbiconControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const createHabbiconControls = (
  { locateImage, session, stage, texts, world }: ControlSources,
  newThings: HabbiconControls['newThings'],
): HabbiconControls => ({
  habbicons: world.habbicons,
  catalogue: world.catalogue,
  purse: world.purse,
  newThings,
  commands: session.panelCommands.habbicons,
  loadTitles: texts.loadHabbiconTitles,
  locateImage,
  openCollection: () => stage.openPanel('habbicons'),
});
