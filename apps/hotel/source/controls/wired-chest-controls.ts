import type { WiredChestControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

const CREDIT_FURNITURE_PREFIX = 'CF_';

export const createWiredChestControls = ({
  artSources,
  session,
  stage,
  world,
}: ControlSources): WiredChestControls => ({
  chests: world.wiredChests,
  commands: session.panelCommands.wiredChests,
  trading: session.panelCommands.wiredTrade,
  loadFurnitureList: async () => {
    const { listFurniture } = await import('../furniture-facts/furniture-facts.ts');
    return listFurniture(await artSources.names, await stage.building.loadDescriber());
  },
  loadCreditTypeIds: async () => {
    const { floor } = await artSources.names;
    return new Set(
      floor
        .entries()
        .filter(([, { className }]) => className.startsWith(CREDIT_FURNITURE_PREFIX))
        .map(([typeId]) => typeId),
    );
  },
});
