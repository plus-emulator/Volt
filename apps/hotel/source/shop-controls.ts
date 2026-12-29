import type { BadgeControls, CompanionControls, GroupControls, HotelControls } from '@volt/interface';
import { createCatalogueControls } from './catalogue-controls.ts';
import type { ControlSources } from './hotel-controls.ts';
import { createWarehouseControls } from './warehouse-controls.ts';

interface ShopSurroundings {
  readonly badges: BadgeControls;
  readonly groups: GroupControls;
  readonly loadPetNames: CompanionControls['loadPetNames'];
}

export const createShopControls = (
  { artSources, contributions, loadDescriber, session, settings, stage, world }: ControlSources,
  { badges, groups, loadPetNames }: ShopSurroundings,
): Pick<HotelControls, 'shop' | 'warehouse'> => {
  const shop = createCatalogueControls({
    ...world,
    badges,
    groups,
    session,
    artSources,
    imageUrl: settings.imageUrl,
    loadDescriber,
    loadPetNames,
    view: stage.view,
  });
  const { questions } = contributions;
  return { shop, warehouse: createWarehouseControls({ ...world, shop, session, stage, questions }) };
};
