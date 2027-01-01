import type { HotelSession } from '@volt/session';
import {
  type CatalogueOffer,
  type GroupLook,
  isRoomOwner,
  type NewThings,
  type Room,
  type WarehouseFurniture,
} from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import type { NewFurniturePlacer } from './new-furniture.ts';
import type { RoomStage } from './room-stage.ts';
import { type Decoration, findDecoration } from './staged-placements.ts';
import { readFurniture } from './warehouse-controls.ts';

type CarryEnd = (isBought: boolean) => CarryEnd | undefined;

interface ChosenSpot {
  readonly place: (boughtId: number) => void;
  readonly release: () => void;
  readonly keepUntilPlaced?: () => CarryEnd | undefined;
}

interface CarrySources {
  readonly offer: CatalogueOffer;
  readonly groupLook: GroupLook | undefined;
  readonly names: FurnitureNames;
  readonly newThings: NewThings;
  readonly room: Room;
  readonly session: HotelSession;
  readonly stage: Pick<RoomStage, 'builder'>;
  readonly onPlaced: () => void;
}

interface OfferCargo extends CarrySources {
  readonly furniture: WarehouseFurniture;
}

type SpotChooser = (spot: ChosenSpot) => void;

const createFurniturePlacer = ({ session, stage }: OfferCargo, choose: SpotChooser): NewFurniturePlacer => {
  const { floorCarrier, wallCarrier } = stage.builder.carriers;
  return {
    placeOnFloor: (_chosen, placed) => {
      floorCarrier.leave(placed);
      choose({
        place: (id) => session.furniture.placeOnFloor({ ...placed, id }),
        release: () => floorCarrier.release(),
      });
    },
    hang: (_chosen, placed) => {
      wallCarrier.leave(placed);
      choose({ place: (id) => session.furniture.hang({ ...placed, id }), release: () => wallCarrier.release() });
    },
  };
};

const createDecorator = (
  { furniture, room, session, stage }: OfferCargo,
  choose: SpotChooser,
  decoration: Decoration,
): (() => void) => {
  const { carriers } = stage.builder;
  const { variant } = furniture;
  const release = (): void => carriers.tryDecorations(undefined);
  const hasLook = (): boolean => room.appearance[decoration] === variant;
  const keepUntilPlaced = (): CarryEnd | undefined => {
    if (hasLook()) return undefined;
    const stopFollowing = room.subscribe(({ kind }) => {
      if (kind === 'surfaces' && hasLook()) end();
    });
    const end = (): undefined => {
      stopFollowing();
      release();
    };
    return end;
  };
  return () => {
    carriers.tryDecorations({ [decoration]: variant });
    choose({
      place: (id) => {
        if (!hasLook()) session.furniture.decorateRoom(id);
      },
      release,
      keepUntilPlaced,
    });
  };
};

const settle = (spot: ChosenSpot | undefined, boughtId: number): CarryEnd | undefined => {
  spot?.place(boughtId);
  const laterEnd = spot?.keepUntilPlaced?.();
  if (!laterEnd) spot?.release();
  return laterEnd;
};

export const carryOffer = (sources: CarrySources): CarryEnd | undefined => {
  const { groupLook, names, newThings, offer, onPlaced, stage } = sources;
  const furniture = readFurniture(offer);
  if (!furniture) return undefined;
  const cargo = { ...sources, furniture };
  let spot: ChosenSpot | undefined;
  let knownIds = newThings.findIds('furniture');
  const choose = (chosenSpot: ChosenSpot): void => {
    spot = chosenSpot;
    knownIds = newThings.findIds('furniture');
    onPlaced();
  };
  const placer = createFurniturePlacer(cargo, choose);
  const decoration = furniture.kind === 'wall' ? findDecoration(names, furniture.typeId) : undefined;
  if (decoration && !isRoomOwner(sources.room)) return undefined;
  const stopCarrying = stage.builder.carryNew({
    furniture,
    groupLook,
    isPlacedOnce: true,
    placer: decoration ? { ...placer, decorate: createDecorator(cargo, choose, decoration) } : placer,
  });
  return (isBought) => {
    stopCarrying();
    const latestId = [...newThings.findIds('furniture').difference(knownIds)].at(-1);
    if (isBought && typeof latestId === 'number') return settle(spot, latestId);
    spot?.release();
    return undefined;
  };
};
