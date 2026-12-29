import type { BuildingControls, FurnitureDescriber } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Inventory } from '@volt/world';
import type { FurnitureBuilder } from './furniture-builder.ts';

interface ControlSources {
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly builder: FurnitureBuilder;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
}

export const createBuildingControls = (sources: ControlSources): BuildingControls => {
  const { builder, inventory, loadDescriber, session } = sources;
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
    use: (furniture) => session.furniture.use(furniture),
  };
};
