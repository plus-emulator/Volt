import {
  encodeApplyDecoration,
  encodeClearDice,
  encodeEnterGate,
  encodeHangNote,
  encodeMoveFurniture,
  encodeMoveWallFurniture,
  encodePickUpFurniture,
  encodePickUpQuestionedFurniture,
  encodePlaceFurniture,
  encodeSpinWheel,
  encodeThrowDice,
  encodeUseFurniture,
  encodeUseWallFurniture,
} from '@volt/protocol';
import type { FloorFurniture, FurnitureReference, Room, VariableRemoval, WallFurniture } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { writeWallPosition } from './wall-spot.ts';

const PICKUP_CATEGORIES = { floor: 2, wall: 1 } as const;

export class FurnitureCommands {
  readonly #room: Room;
  readonly #removal: VariableRemoval;
  readonly #send: PacketSender;

  constructor(room: Room, removal: VariableRemoval, send: PacketSender) {
    this.#room = room;
    this.#removal = removal;
    this.#send = send;
  }

  use({ id, kind }: FurnitureReference, parameter = 0): void {
    const use = { furnitureId: id, parameter };
    this.#send(kind === 'floor' ? encodeUseFurniture(use) : encodeUseWallFurniture(use));
  }

  throwDice(furnitureId: number): void {
    this.#send(encodeThrowDice({ furnitureId }));
  }

  clearDice(furnitureId: number): void {
    this.#send(encodeClearDice({ furnitureId }));
  }

  spinWheel(furnitureId: number): void {
    this.#send(encodeSpinWheel({ furnitureId }));
  }

  enterGate(furnitureId: number): void {
    this.#send(encodeEnterGate({ furnitureId }));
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

  hangNote({ id, spot }: WallFurniture): void {
    this.#send(encodeHangNote({ furnitureId: id, wallPosition: writeWallPosition(spot) }));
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

  answerPickUp(furniture: FurnitureReference, isAccepted: boolean): void {
    if (furniture !== this.#removal.furniture) return;
    this.#removal.forget();
    if (!isAccepted) return;
    const category = PICKUP_CATEGORIES[furniture.kind];
    this.#send(encodePickUpQuestionedFurniture({ category, furnitureId: furniture.id, isConfirmed: true }));
  }
}
