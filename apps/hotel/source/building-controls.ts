import type {
  BuildingControls,
  FurnitureDescriber,
  FurniturePainterLoader,
  FurnitureTaker,
  PanelName,
} from '@volt/interface';
import { isBillboard, type RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Inventory, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { createColumnLoaders } from './furniture-columns.ts';
import type { FurniturePanel } from './furniture-panel.ts';
import type { FurnitureUser } from './furniture-user.ts';
import type { ArtSources, RoomArt } from './room-art.ts';
import type { RoomBuilder } from './room-builder.ts';

interface ControlSources {
  readonly room: Room;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly furniturePanel: FurniturePanel;
  readonly user: FurnitureUser;
  readonly builder: RoomBuilder;
  readonly artSources: Pick<ArtSources, 'assetUrl' | 'names'>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly art: RoomArt;
  readonly scene: RoomScene;
  readonly followLink: (link: string) => void;
  readonly openPanel: (name: PanelName) => void;
}

const DISC_CLASS = 'song_disk';

const createPainterLoader =
  (art: RoomArt): FurniturePainterLoader =>
  async ({ kind, state, typeId, ...details }) => {
    const look = await art.loadFurnitureLook(kind, { typeId, state });
    const { createFurniturePainter } = await import('./painting.ts');
    return look && createFurniturePainter(look, details);
  };

const createFurnitureTaking = (): Pick<BuildingControls, 'furnitureTaker' | 'giveFurnitureTo'> => {
  const [furnitureTaker, setFurnitureTaker] = createSignal<FurnitureTaker>();
  return {
    furnitureTaker,
    giveFurnitureTo: (taker) => {
      setFurnitureTaker(taker);
      return () => {
        setFurnitureTaker((current) => (current === taker ? undefined : current));
      };
    },
  };
};

export const createBuildingControls = (sources: ControlSources): BuildingControls => {
  const { artSources, builder, inventory, followLink, loadDescriber, session, user } = sources;
  return {
    inventory,
    isCarrying: builder.isCarrying,
    carrying: builder.carrying,
    hasSpotForCarried: () => builder.hasSpot,
    placeCarried: () => builder.drop(),
    turnCarried: () => builder.turnCarried(1),
    pickUpCarried: () => builder.pickUpCarried(),
    stopCarrying: () => builder.stopCarrying(),
    isRearranging: builder.isRearranging,
    rearrange: (isWanted) => builder.rearrange(isWanted),
    loadDescriber,
    loadClassName: async ({ kind, typeId }) => (await artSources.names)[kind].get(typeId)?.className ?? '',
    ...createColumnLoaders(artSources),
    loadSearch: async () => {
      const { createFurnitureSearch } = await import('./furniture-facts.ts');
      return createFurnitureSearch(await artSources.names, await loadDescriber());
    },
    loadFurniturePainter: createPainterLoader(sources.art),
    requestInventory: session.panelCommands.inventory.request,
    carryFromInventory: (furniture) => builder.carryFromInventory(furniture),
    ...createFurnitureTaking(),
    treatPet: ({ id }) => sources.furniturePanel.open({ kind: 'live', topic: 'treatment', furnitureId: id }),
    carryFromRoom: (furniture) => builder.carryFromRoom(furniture),
    turn: (furniture) => builder.turn(furniture),
    pickUp: (furniture) => builder.pickUp(furniture),
    use: ({ id, kind }) => user.use({ id, kind, layerTag: '' }),
    hasPurposeForPlayer: (furniture) => user.hasPurposeForPlayer(furniture),
    isMusicPlayer: (furniture) => sources.scene.findFurnitureArt(furniture)?.purpose === 'musicPlayer',
    findDiscSongId: (furniture) =>
      sources.scene.findFurnitureArt(furniture)?.name === DISC_CLASS
        ? sources.room.floorFurniture.get(furniture.id)?.wrapping
        : undefined,
    isRecolorable: (furniture) => sources.scene.findFurnitureArt(furniture)?.purpose === 'recolorable',
    isBillboard: (furniture) => {
      const art = sources.scene.findFurnitureArt(furniture);
      return art !== undefined && isBillboard(art);
    },
    saveBillboard: (furnitureId, billboard) =>
      session.panelCommands.furnitureSettings.changeBillboard(furnitureId, billboard),
    openDiscShop: () => followLink('catalog/open/trax_songs'),
    openShopOffer: (offerId) => followLink(`catalog/open/offerId/${offerId}`),
    openWarehouse: () => sources.openPanel('warehouse'),
  };
};
