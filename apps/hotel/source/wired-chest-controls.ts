import type { WiredChestControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

const CREDIT_FURNITURE_PREFIX = 'CF_';

export const createWiredChestControls = ({
  artSources,
  session,
  stage,
  world,
}: ControlSources): WiredChestControls => ({
  ...world,
  chests: world.wiredChests,
  commands: session.panelCommands.wiredChests,
  trading: session.panelCommands.wiredTrade,
  building: stage.building,
  links: stage.links,
  loadFurnitureFinder: stage.contents.loadFurnitureFinder,
  loadCreditTypeIds: async () => {
    const { floor } = await artSources.names;
    return new Set(floor.keys().filter((typeId) => floor.get(typeId)?.className.startsWith(CREDIT_FURNITURE_PREFIX)));
  },
});
