import type { BuildingControls, FurnitureDescriber, FurniturePainterLoader, PanelName } from '@volt/interface';
import { isBillboard, type RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Inventory } from '@volt/world';
import type { FurnitureTexts } from './furniture-texts.ts';
import type { FurnitureUser } from './furniture-user.ts';
import type { ArtSources, RoomArt } from './room-art.ts';
import type { RoomBuilder } from './room-builder.ts';

interface ControlSources {
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly user: FurnitureUser;
  readonly builder: RoomBuilder;
  readonly artSources: Pick<ArtSources, 'assetUrl' | 'names'>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly art: RoomArt;
  readonly scene: RoomScene;
  readonly followLink: (link: string) => void;
  readonly openPanel: (name: PanelName) => void;
}

const createPainterLoader =
  (art: RoomArt): FurniturePainterLoader =>
  async ({ kind, state, typeId, wrapping = 0 }) => {
    const look = await art.loadFurnitureLook(kind, { typeId, state });
    const { createFurniturePainter } = await import('./furniture-painter.ts');
    return look && createFurniturePainter(look, wrapping);
  };

export const createBuildingControls = (sources: ControlSources): BuildingControls => {
  const { artSources, builder, inventory, followLink, session, user } = sources;
  let describer: Promise<FurnitureDescriber> | undefined;
  const loadDescriber = (): Promise<FurnitureDescriber> => {
    describer ??= sources.loadDescriber();
    return describer;
  };
  let shopOffers: Promise<FurnitureTexts> | undefined;
  const loadShopOffers = async (): Promise<FurnitureTexts> => {
    const { loadFurnitureTexts } = await import('./furniture-texts.ts');
    return loadFurnitureTexts(`${artSources.assetUrl}/packed/shop-offer-ids.txt`, await artSources.names);
  };
  return {
    inventory,
    isCarrying: builder.isCarrying,
    loadDescriber,
    loadSearch: async () => {
      const { createFurnitureSearch } = await import('./furniture-search.ts');
      return createFurnitureSearch(await artSources.names, await loadDescriber());
    },
    loadFurniturePainter: createPainterLoader(sources.art),
    requestInventory: () => session.requestInventory(),
    carryFromInventory: (furniture) => builder.carryFromInventory(furniture),
    carryFromRoom: (furniture) => builder.carryFromRoom(furniture),
    turn: (furniture) => builder.turn(furniture),
    pickUp: (furniture) => builder.pickUp(furniture),
    use: ({ id, kind }) => user.use({ id, kind, layerTag: '' }),
    hasPurposeForPlayer: (furniture) => user.hasPurposeForPlayer(furniture),
    isMusicPlayer: (furniture) => sources.scene.findFurnitureArt(furniture)?.purpose === 'musicPlayer',
    isBillboard: (furniture) => {
      const art = sources.scene.findFurnitureArt(furniture);
      return art !== undefined && isBillboard(art);
    },
    saveBillboard: (furnitureId, billboard) => session.furnitureSettings.changeBillboard(furnitureId, billboard),
    loadShopOffer: async ({ kind, typeId }) => {
      shopOffers ??= loadShopOffers();
      const offers = await shopOffers;
      return Number(offers[kind].get(typeId)) || undefined;
    },
    openShopOffer: (offerId) => followLink(`catalog/open/offerId/${offerId}`),
    openWarehouse: () => sources.openPanel('warehouse'),
  };
};
