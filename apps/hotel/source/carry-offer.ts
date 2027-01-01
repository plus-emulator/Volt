import type { HotelSession } from '@volt/session';
import type { GroupLook, Room, WarehouseFurniture } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import type { NewFurniturePlacer } from './new-furniture.ts';
import type { RoomStage } from './room-stage.ts';
import { type Decoration, findDecoration } from './staged-placements.ts';

export interface ChosenSpot {
  readonly place: (boughtId: number) => void;
  readonly release: () => void;
}

interface OfferCargo {
  readonly furniture: WarehouseFurniture;
  readonly groupLook: GroupLook | undefined;
  readonly names: FurnitureNames;
  readonly room: Room;
  readonly session: HotelSession;
  readonly stage: Pick<RoomStage, 'builder'>;
  readonly choose: (spot: ChosenSpot) => void;
}

const createFurniturePlacer = ({ choose, session, stage }: OfferCargo): NewFurniturePlacer => {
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
  { choose, furniture, room, session, stage }: OfferCargo,
  decoration: Decoration,
): (() => void) => {
  const { carriers } = stage.builder;
  const { variant } = furniture;
  return () => {
    carriers.tryDecorations({ [decoration]: variant });
    choose({
      place: (id) => {
        if (room.appearance[decoration] !== variant) session.furniture.decorateRoom(id);
      },
      release: () => carriers.tryDecorations(undefined),
    });
  };
};

export const carryOffer = (cargo: OfferCargo): void => {
  const { furniture, groupLook, names, stage } = cargo;
  const placer = createFurniturePlacer(cargo);
  const decoration = furniture.kind === 'wall' ? findDecoration(names, furniture.typeId) : undefined;
  stage.builder.carryNew({
    furniture,
    groupLook,
    isPlacedOnce: true,
    placer: decoration ? { ...placer, decorate: createDecorator(cargo, decoration) } : placer,
  });
};
