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
  }: Pick<ControlSources, 'session' | 'stage' | 'loadDescriber'> & {
    readonly locateImage: (path: string) => string;
  },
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
  { artSources, contributions, loadDescriber, loadDresser, session, settings, stage, texts, world }: ControlSources,
  { badges, groups, loadPetNames }: ShopSurroundings,
): Pick<HotelControls, 'market' | 'shop' | 'warehouse'> => {
  const { names } = artSources;
  const createTitleLoader = (idsFile: string) => async () => {
    const { loadOfferTitles } = await import('./furniture-facts.ts');
    return loadOfferTitles({ names, loadDescriber, idsUrl: `${settings.assetUrl}/packed/${idsFile}` });
  };
  const locateImage = (path: string): string => `${settings.imageUrl}/${path.replace(/^\//, '')}`;
  const market = createMarketControls(world, { session, stage, loadDescriber, locateImage });
  const shop = createCatalogueControls({
    ...world,
    market,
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
    links: stage.links,
    openClubHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/habboclub') : undefined,
    session,
    artSources,
    texts,
    locateImage,
    loadDescriber,
    loadDresser,
    loadOfferTitles: createTitleLoader('shop-offer-ids.txt'),
    loadPetNames,
    loadFurniturePainter: stage.building.loadFurniturePainter,
    placement: createOfferPlacement({ ...world, names, session, stage }),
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
