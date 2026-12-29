import type { BuildingControls, FurnitureDescriber, FurniturePainterLoader } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Inventory } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import type { FurnitureUser } from './furniture-user.ts';
import type { RoomBuilder } from './room-builder.ts';

interface ControlSources {
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly user: FurnitureUser;
  readonly builder: RoomBuilder;
  readonly names: Promise<FurnitureNames>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadFurniturePainter: FurniturePainterLoader;
}

export const createBuildingControls = (sources: ControlSources): BuildingControls => {
  const { builder, inventory, loadFurniturePainter, names, session, user } = sources;
  let describer: Promise<FurnitureDescriber> | undefined;
  const loadDescriber = (): Promise<FurnitureDescriber> => {
    describer ??= sources.loadDescriber();
    return describer;
  };
  return {
    inventory,
    isCarrying: builder.isCarrying,
    loadDescriber,
    loadSearch: async () => {
      const { createFurnitureSearch } = await import('./furniture-search.ts');
      return createFurnitureSearch(await names, await loadDescriber());
    },
    loadFurniturePainter,
    requestInventory: () => session.requestInventory(),
    carryFromInventory: (furniture) => builder.carryFromInventory(furniture),
    carryFromRoom: (furniture) => builder.carryFromRoom(furniture),
    turn: (furniture) => builder.turn(furniture),
    pickUp: (furniture) => builder.pickUp(furniture),
    use: ({ id, kind }) => user.use({ id, kind, layerTag: '' }),
  };
};
