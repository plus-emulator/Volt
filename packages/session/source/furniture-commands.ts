import {
  encodeApplyDecoration,
  encodeMoveFurniture,
  encodeMoveWallFurniture,
  encodePickUpFurniture,
  encodePlaceFurniture,
  encodeUseFurniture,
  encodeUseWallFurniture,
} from '@volt/protocol';
import type { FloorFurniture, FurnitureReference, Room, WallFurniture } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { writeWallPosition } from './wall-spot.ts';

const PICKUP_CATEGORIES = { floor: 2, wall: 1 } as const;

export class FurnitureCommands {
  readonly #room: Room;
  readonly #send: PacketSender;

  constructor(room: Room, send: PacketSender) {
    this.#room = room;
    this.#send = send;
  }

  use({ id, kind }: FurnitureReference): void {
    const use = { furnitureId: id, parameter: 0 };
    this.#send(kind === 'floor' ? encodeUseFurniture(use) : encodeUseWallFurniture(use));
  }

  placeOnFloor({ id, position, rotation }: FloorFurniture): void {
    this.#send(encodePlaceFurniture({ placement: `${id} ${position.x} ${position.y} ${rotation}` }));
  }

  moveOnFloor(furniture: FloorFurniture): void {
    const { id, position, rotation } = furniture;
    this.#room.placeFloorFurniture(furniture);
    this.#send(encodeMoveFurniture({ furnitureId: id, x: position.x, y: position.y, rotation }));
  }

  hang({ id, spot }: WallFurniture): void {
    this.#send(encodePlaceFurniture({ placement: `${id} ${writeWallPosition(spot)}` }));
  }

  moveOnWall(furniture: WallFurniture): void {
    this.#room.placeWallFurniture(furniture);
    this.#send(encodeMoveWallFurniture({ furnitureId: furniture.id, wallPosition: writeWallPosition(furniture.spot) }));
  }

  decorateRoom(furnitureId: number): void {
    this.#send(encodeApplyDecoration({ furnitureId }));
  }

  pickUp({ id, kind }: FurnitureReference): void {
    this.#send(encodePickUpFurniture({ category: PICKUP_CATEGORIES[kind], furnitureId: id }));
  }
}
