import type {
  BadgeControls,
  CompanionControls,
  GroupControls,
  HotelControls,
  MarketplaceControls,
} from '@volt/interface';
import { createCatalogueControls } from './catalogue-controls.ts';
import type { ControlSources } from './hotel-controls.ts';
import { createOfferPlacement } from './offer-placement.ts';
import { createWarehouseControls } from './warehouse-controls.ts';

interface ShopSurroundings {
  readonly badges: BadgeControls;
  readonly groups: GroupControls;
  readonly loadPetNames: CompanionControls['loadPetNames'];
}

const createMarketControls = (
  { marketplace, purse }: ControlSources['world'],
  {
    loadDescriber,
    locateImage,
    session,
    stage,
  }: Pick<ControlSources, 'loadDescriber' | 'locateImage' | 'session' | 'stage'>,
): MarketplaceControls => ({
  marketplace,
  commands: session.panelCommands.market,
  purse,
  loadDescriber,
  loadDescriptions: stage.building.loadDescriptions,
  loadFurniturePainter: stage.building.loadFurniturePainter,
  locateImage,
});

export const createShopControls = (
  sources: ControlSources,
  { badges, groups, loadPetNames }: ShopSurroundings,
): Pick<HotelControls, 'marketplace' | 'catalogue' | 'warehouse'> => {
  const { artSources, loadDescriber, locateImage, session, settings, stage, texts, world } = sources;
  const { names } = artSources;
  const createTitleLoader = (idsFile: string) => async () => {
    const { loadOfferTitles } = await import('./furniture-facts.ts');
    return loadOfferTitles({ names, loadDescriber, idsUrl: `${settings.assetUrl}/packed/${idsFile}` });
  };
  const market = createMarketControls(world, { session, stage, loadDescriber, locateImage });
  const shop = createCatalogueControls({
    ...world,
    market,
    music: sources.music,
    recycling: {
      recycler: world.recycler,
      room: world.room,
      trade: world.trade,
      settings: settings.recycler,
      building: stage.building,
      commands: session.panelCommands.recycler,
    },
    badges,
    groups,
    gifts: stage.gifts,
    links: stage.links,
    openClubHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/habboclub') : undefined,
    session,
    artSources,
    texts,
    locateImage,
    loadDescriber,
    loadDresser: sources.loadDresser,
    loadOfferTitles: createTitleLoader('shop-offer-ids.txt'),
    loadPetNames,
    loadFurniturePainter: stage.building.loadFurniturePainter,
    placement: createOfferPlacement({ ...world, names, session, stage }),
  });
  const warehouse = createWarehouseControls({
    ...world,
    shop,
    session,
    stage,
    loadOfferTitles: createTitleLoader('warehouse-offer-ids.txt'),
  });
  return { marketplace: market, catalogue: shop, warehouse };
};
