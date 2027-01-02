import {
  type BuildingControls,
  createFurnitureTaking,
  type FurnitureDescriber,
  type FurniturePainterLoader,
} from '@volt/interface';
import { isBillboard, type RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Inventory, Room } from '@volt/world';
import { createColumnLoaders } from '../furniture-facts/furniture-columns.ts';
import type { FurniturePanel } from '../interaction/furniture-panel.ts';
import type { FurnitureUser } from '../interaction/furniture-user.ts';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import type { ArtSources, RoomArt } from '../room-view/room-art.ts';
import type { RoomBuilder } from '../interaction/room-builder.ts';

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
  readonly texts: HotelTexts;
}

const DISC_CLASS = 'song_disk';
const STICKY_POLE_CLASS = 'note_tag';

const createPainterLoader =
  ({ art, room }: Pick<ControlSources, 'art' | 'room'>): FurniturePainterLoader =>
  async (wanted) => {
    const { kind, placedId = 0 } = wanted;
    const look = await art.loadFurnitureLook(kind, wanted);
    const { createFurniturePainter, describeUnplaced, loadPaintedPictures } = await import('../previews/painting.ts');
    if (!look) return undefined;
    const furniture = (kind === 'floor' && room.floorFurniture.get(placedId)) || describeUnplaced(wanted);
    return createFurniturePainter(look, {
      furniture,
      pictures: await loadPaintedPictures(look, furniture, art.loadPicture),
    });
  };

export const createBuildingControls = (sources: ControlSources): BuildingControls => {
  const { artSources, builder, inventory, loadDescriber, session, user } = sources;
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
    ...createColumnLoaders(artSources, sources.texts.replacer),
    loadSearch: async () => {
      const { createFurnitureSearch } = await import('../furniture-facts/furniture-facts.ts');
      return createFurnitureSearch(await artSources.names, await loadDescriber());
    },
    loadFurniturePainter: createPainterLoader(sources),
    requestInventory: session.panelCommands.inventory.request,
    canHangNotes: () =>
      sources.room.floorFurniture
        .values()
        .some(({ id }) => sources.scene.findFurnitureArt({ id, kind: 'floor' })?.name === STICKY_POLE_CLASS),
    carryFromInventory: (furniture) => builder.carryFromInventory(furniture),
    ...createFurnitureTaking(),
    openPairing: ({ id }) => sources.furniturePanel.open({ kind: 'panel', topic: 'teleporterPair', furnitureId: id }),
    treatPet: ({ id }) => sources.furniturePanel.open({ kind: 'panel', topic: 'treatment', furnitureId: id }),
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
  };
};
