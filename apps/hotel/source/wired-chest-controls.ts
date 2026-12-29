import type { WiredChestControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const createWiredChestControls = ({ session, stage, world }: ControlSources): WiredChestControls => ({
  ...world,
  chests: world.wiredChests,
  commands: session.wiredTools.chests,
  building: stage.building,
  loadFurnitureFinder: stage.contents.loadFurnitureFinder,
});
