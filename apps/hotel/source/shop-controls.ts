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
): Pick<HotelControls, 'market' | 'shop' | 'warehouse'> => {
  const { names } = artSources;
  const createTitleLoader = (idsFile: string) => async () => {
    const { loadOfferTitles } = await import('./offer-titles.ts');
    return loadOfferTitles({ names, loadDescriber, idsUrl: `${settings.assetUrl}/packed/${idsFile}` });
  };
  const locateImage = (path: string): string => `${settings.imageUrl}/${path.replace(/^\//, '')}`;
  const { marketplace, purse } = world;
  const market = { marketplace, commands: session.shop.market, purse, loadDescriber, locateImage };
  const shop = createCatalogueControls({
    ...world,
    market,
    recycling: {
      recycler: world.recycler,
      settings: settings.recycler,
      building: stage.building,
      commands: session.shop.recycler,
    },
    badges,
    groups,
    links: stage.links,
    session,
    artSources,
    locateImage,
    loadDescriber,
    loadOfferTitles: createTitleLoader('shop-offer-ids.txt'),
    loadPetNames,
    loadFurniturePainter: stage.building.loadFurniturePainter,
    view: stage.view,
  });
  const { questions } = contributions;
  const warehouse = createWarehouseControls({
    ...world,
    shop,
    session,
    stage,
    questions,
    loadOfferTitles: createTitleLoader('warehouse-offer-ids.txt'),
  });
  return { market, shop, warehouse };
};
