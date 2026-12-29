import type { BuildingControls, FurnitureDescriber } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Inventory } from '@volt/world';
import type { FurnitureBuilder } from './furniture-builder.ts';
import type { FurnitureUser } from './furniture-user.ts';

interface ControlSources {
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly builder: FurnitureBuilder;
  readonly user: FurnitureUser;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
}

export const createBuildingControls = (sources: ControlSources): BuildingControls => {
  const { builder, inventory, loadDescriber, session, user } = sources;
  let describer: Promise<FurnitureDescriber> | undefined;
  return {
    inventory,
    isCarrying: builder.isCarrying,
    loadDescriber: () => {
      describer ??= loadDescriber();
      return describer;
    },
    requestInventory: () => session.requestInventory(),
    carryFromInventory: (furniture) => builder.carryFromInventory(furniture),
    carryFromRoom: (furniture) => builder.carryFromRoom(furniture),
    turn: (furniture) => builder.turn(furniture),
    pickUp: (furniture) => builder.pickUp(furniture),
    use: ({ id, kind }) => user.use({ id, kind, layerTag: '' }),
  };
};
