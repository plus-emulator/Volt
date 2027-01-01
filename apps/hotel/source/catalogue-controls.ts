import type {
  BadgeControls,
  CatalogueControls,
  FurnitureDescriber,
  FurniturePainterLoader,
  GroupControls,
  LinkControls,
  OfferDescriber,
  PetNames,
  MarketplaceControls,
  RecyclerControls,
  RoomView,
} from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type {
  Catalogue,
  Club,
  DragonAdoption,
  Friends,
  Player,
  Purse,
  Room,
  RoomEvents,
  TargetedOffers,
  Warehouse,
} from '@volt/world';
import { createPaletteLoader } from './contents-controls.ts';
import type { HotelTexts } from './hotel-texts.ts';
import { keepLoaded } from './keep-loaded.ts';
import type { FigureDresser } from './load-figure-dresser.ts';
import type { ArtSources } from './room-art.ts';

interface CatalogueSources {
  readonly badges: BadgeControls;
  readonly catalogue: Catalogue;
  readonly club: Club;
  readonly warehouse: Warehouse;
  readonly dragonAdoption: DragonAdoption;
  readonly friends: Friends;
  readonly groups: GroupControls;
  readonly links: LinkControls;
  readonly openClubHelp: (() => void) | undefined;
  readonly market: MarketplaceControls;
  readonly purse: Purse;
  readonly recycling: RecyclerControls;
  readonly player: Player;
  readonly room: Room;
  readonly roomEvents: RoomEvents;
  readonly targetedOffers: TargetedOffers;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
  readonly texts: HotelTexts;
  readonly locateImage: (path: string) => string;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadDresser: () => Promise<FigureDresser>;
  readonly loadOfferTitles: CatalogueControls['loadOfferTitles'];
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly loadPetNames: () => Promise<PetNames>;
  readonly placement: CatalogueControls['placement'];
  readonly view: RoomView;
}

const PLAIN_FIGURE = 'hd-180-1.ch-210-66.lg-270-82.sh-290-91';

const createPreviewOpener =
  ({
    artSources,
    loadDresser,
    player,
    room,
  }: Pick<CatalogueSources, 'artSources' | 'loadDresser' | 'player' | 'room'>): CatalogueControls['openPreview'] =>
  async (container, onTurnsChange) => {
    const { openProductPreview } = await import('./product-preview.ts');
    return openProductPreview(container, {
      artSources,
      onTurnsChange,
      findFigure: () => player.details?.figure ?? PLAIN_FIGURE,
      findRoomAppearance: () => (room.visit.phase === 'inside' ? room.appearance : undefined),
      loadDressedFigure: async (typeId) => {
        const dress = await loadDresser();
        return player.details && dress(player.details, typeId);
      },
    });
  };

const createDragonControls = ({
  artSources,
  dragonAdoption,
  session,
}: CatalogueSources): CatalogueControls['dragonAdoption'] => ({
  adoption: dragonAdoption,
  commands: session.panelCommands.dragonAdoption,
  openPreview: async (stage, packages) => {
    const { openDragonPreview } = await import('./dragon-preview.ts');
    return openDragonPreview(stage, packages, artSources);
  },
});

const loadDescriberOfOffers = async ({
  artSources,
  loadDescriber,
  locateImage,
  texts,
}: CatalogueSources): Promise<OfferDescriber> => {
  const { loadOfferDescriber } = await import('./offer-describer.ts');
  return loadOfferDescriber({
    packedUrl: `${artSources.assetUrl}/packed`,
    names: artSources.names,
    loadDescriber,
    loadEffectTitles: texts.loadEffectTitles,
    locateImage,
  });
};

export const createCatalogueControls = (sources: CatalogueSources): CatalogueControls => {
  const { artSources, catalogue, locateImage, purse, session } = sources;
  return {
    title: 'catalog.title',
    catalogue,
    club: {
      club: sources.club,
      warehouse: sources.warehouse,
      openHelp: sources.openClubHelp,
      commands: session.club,
    },
    dragonAdoption: createDragonControls(sources),
    friends: sources.friends,
    groups: sources.groups,
    links: sources.links,
    market: sources.market,
    music: session.music,
    purse,
    player: sources.player,
    recycling: sources.recycling,
    events: { room: sources.room, roomEvents: sources.roomEvents, commands: session.panelCommands.roomEvents },
    targeted: {
      targetedOffers: sources.targetedOffers,
      commands: session.targetedOffers,
      loadTexts: sources.texts.loadTargetedOfferTexts,
    },
    placement: sources.placement,
    locateImage,
    requestCatalogue: () => session.panelCommands.catalogue.request(),
    openPage: (pageId, chosenOfferId) => session.panelCommands.catalogue.openPage(pageId, chosenOfferId),
    buy: (purchase) => session.panelCommands.catalogue.buy(purchase),
    requestWrappings: () => session.panelCommands.catalogue.requestWrappings(),
    give: (gift) => session.panelCommands.catalogue.give(gift),
    loadFurniturePainter: sources.loadFurniturePainter,
    badges: sources.badges,
    loadRecolorPalette: createPaletteLoader(artSources.names),
    requestBreeds: (productCode) => session.panelCommands.catalogue.requestBreeds(productCode),
    requestOffer: (offerId) => session.panelCommands.catalogue.requestOffer(offerId),
    checkPetName: (name) => session.panelCommands.catalogue.checkPetName(name),
    loadPetNames: sources.loadPetNames,
    redeemVoucher: (code) => session.panelCommands.catalogue.redeemVoucher(code),
    loadOfferDescriber: keepLoaded(() => loadDescriberOfOffers(sources)),
    loadShapeFinder: keepLoaded(async () => {
      const { loadShapeFinder } = await import('./furniture-facts.ts');
      return loadShapeFinder(`${artSources.assetUrl}/packed/furniture-colors.txt`, await artSources.names);
    }),
    loadOfferTitles: sources.loadOfferTitles,
    openPreview: createPreviewOpener(sources),
  };
};
