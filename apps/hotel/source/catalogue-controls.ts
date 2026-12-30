import type {
  BadgeControls,
  CatalogueControls,
  FurnitureDescriber,
  FurniturePainterLoader,
  GroupControls,
  LinkControls,
  OfferDescriber,
  PetNames,
  ProductPreview,
  MarketplaceControls,
  RecyclerControls,
  RoomView,
} from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type {
  Catalogue,
  Club,
  DragonAdoption,
  Player,
  Purse,
  RoomEvents,
  TargetedOffers,
  Warehouse,
} from '@volt/world';
import { createPaletteLoader } from './contents-controls.ts';
import { keepLoaded } from './keep-loaded.ts';
import type { ArtSources } from './room-art.ts';

interface CatalogueSources {
  readonly badges: BadgeControls;
  readonly catalogue: Catalogue;
  readonly club: Club;
  readonly warehouse: Warehouse;
  readonly dragonAdoption: DragonAdoption;
  readonly groups: GroupControls;
  readonly links: LinkControls;
  readonly market: MarketplaceControls;
  readonly purse: Purse;
  readonly recycling: RecyclerControls;
  readonly player: Player;
  readonly roomEvents: RoomEvents;
  readonly targetedOffers: TargetedOffers;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
  readonly locateImage: (path: string) => string;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadOfferTitles: CatalogueControls['loadOfferTitles'];
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly loadPetNames: () => Promise<PetNames>;
  readonly view: RoomView;
}

const PLAIN_FIGURE = 'hd-180-1.ch-210-66.lg-270-82.sh-290-91';

const openLazyPreview = async (
  container: Element,
  { artSources, player }: Pick<CatalogueSources, 'artSources' | 'player'>,
): Promise<ProductPreview> => {
  const { openProductPreview } = await import('./product-preview.ts');
  return openProductPreview(container, { artSources, findFigure: () => player.details?.figure ?? PLAIN_FIGURE });
};

const loadDescriberOfOffers = async ({
  artSources,
  loadDescriber,
  locateImage,
}: CatalogueSources): Promise<OfferDescriber> => {
  const { loadOfferDescriber } = await import('./offer-describer.ts');
  return loadOfferDescriber({
    packedUrl: `${artSources.assetUrl}/packed`,
    names: artSources.names,
    loadDescriber,
    locateImage,
  });
};

export const createCatalogueControls = (sources: CatalogueSources): CatalogueControls => {
  const { artSources, catalogue, locateImage, purse, session } = sources;
  return {
    title: 'Shop',
    catalogue,
    club: { club: sources.club, warehouse: sources.warehouse, commands: session.shop.club },
    dragonAdoption: { adoption: sources.dragonAdoption, commands: session.shop.dragonAdoption },
    groups: sources.groups,
    links: sources.links,
    market: sources.market,
    music: session.music,
    purse,
    player: sources.player,
    recycling: sources.recycling,
    events: { roomEvents: sources.roomEvents, commands: session.shop.roomEvents },
    targeted: { targetedOffers: sources.targetedOffers, commands: session.shop.targetedOffers },
    locateImage,
    requestCatalogue: () => session.shop.catalogue.request(),
    openPage: (pageId, chosenOfferId) => session.shop.catalogue.openPage(pageId, chosenOfferId),
    buy: (purchase) => session.shop.catalogue.buy(purchase),
    requestWrappings: () => session.shop.catalogue.requestWrappings(),
    give: (gift) => session.shop.catalogue.give(gift),
    loadFurniturePainter: sources.loadFurniturePainter,
    badges: sources.badges,
    loadRecolorPalette: createPaletteLoader(artSources.names),
    requestBreeds: (productCode) => session.shop.catalogue.requestBreeds(productCode),
    requestOffer: (offerId) => session.shop.catalogue.requestOffer(offerId),
    checkPetName: (name) => session.shop.catalogue.checkPetName(name),
    loadPetNames: sources.loadPetNames,
    redeemVoucher: (code) => session.shop.catalogue.redeemVoucher(code),
    loadOfferDescriber: keepLoaded(() => loadDescriberOfOffers(sources)),
    loadShapeFinder: keepLoaded(async () => {
      const { loadShapeFinder } = await import('./shape-finder.ts');
      return loadShapeFinder(`${artSources.assetUrl}/packed/furniture-colors.txt`, await artSources.names);
    }),
    loadFloorColors: keepLoaded(async () => {
      const { loadFloorColors } = await import('./shape-finder.ts');
      return loadFloorColors(`${artSources.assetUrl}/packed/furniture-colors.txt`, await artSources.names);
    }),
    loadOfferTitles: sources.loadOfferTitles,
    openPreview: (container) => openLazyPreview(container, sources),
  };
};
