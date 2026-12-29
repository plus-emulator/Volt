import type { BuildingControls, FurnitureDescriber, FurniturePainterLoader } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Inventory } from '@volt/world';
import type { FurnitureUser } from './furniture-user.ts';
import type { ArtSources } from './room-art.ts';
import type { RoomBuilder } from './room-builder.ts';

interface ControlSources {
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly user: FurnitureUser;
  readonly builder: RoomBuilder;
  readonly artSources: Pick<ArtSources, 'names'>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadFurniturePainter: FurniturePainterLoader;
}

export const createBuildingControls = (sources: ControlSources): BuildingControls => {
  const { artSources, builder, inventory, loadFurniturePainter, session, user } = sources;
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
      return createFurnitureSearch(await artSources.names, await loadDescriber());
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
