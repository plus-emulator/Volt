import type { CompanionControls, GroupControls, HotelControls } from '@volt/interface';
import { createCatalogueControls } from './catalogue-controls.ts';
import type { ControlSources } from './hotel-controls.ts';
import { createWarehouseControls } from './warehouse-controls.ts';

interface ShopSurroundings {
  readonly groups: GroupControls;
  readonly loadPetNames: CompanionControls['loadPetNames'];
}

export const createShopControls = (
  { artSources, contributions, loadDescriber, session, settings, stage, world }: ControlSources,
  { groups, loadPetNames }: ShopSurroundings,
): Pick<HotelControls, 'shop' | 'warehouse'> => {
  const shop = createCatalogueControls({
    ...world,
    groups,
    session,
    artSources,
    imageUrl: settings.imageUrl,
    loadDescriber,
    loadPetNames,
    view: stage.view,
  });
  const { carryFromWarehouse } = stage;
  const { questions } = contributions;
  return { shop, warehouse: createWarehouseControls({ ...world, shop, session, carryFromWarehouse, questions }) };
};
