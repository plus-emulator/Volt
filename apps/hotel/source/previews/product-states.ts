import { findStateAfter } from '@volt/scene';
import type { FurnitureReference, Room } from '@volt/world';
import type { RoomCanvas } from '../room-view/room-canvas.ts';

const MILLISECONDS_PER_STATE = 2500;

export class ProductStates {
  readonly #room: Room;
  readonly #canvas: RoomCanvas;
  readonly #shownId: number;
  #changeCount = 0;
  #isRunning = false;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(room: Room, canvas: RoomCanvas, shownId: number) {
    this.#room = room;
    this.#canvas = canvas;
    this.#shownId = shownId;
  }

  restart(): void {
    this.stop();
    this.#changeCount = 0;
    this.#isRunning = true;
  }

  stop(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#isRunning = false;
  }

  followDrawing(): void {
    if (!this.#isRunning || this.#timer !== undefined || this.#findNextState() === undefined) return;
    this.#timer = setTimeout(() => {
      this.#timer = undefined;
      this.#advance();
    }, MILLISECONDS_PER_STATE);
  }

  readonly advanceByHand = (): void => {
    this.stop();
    this.#advance();
  };

  #findShown(): FurnitureReference {
    return { id: this.#shownId, kind: this.#room.floorFurniture.has(this.#shownId) ? 'floor' : 'wall' };
  }

  #findNextState(): number | undefined {
    const art = this.#canvas.scene.findFurnitureArt(this.#findShown());
    return art && findStateAfter(art.animations, this.#changeCount + 1);
  }

  #advance(): void {
    const next = this.#findNextState();
    if (next === undefined) return;
    this.#changeCount += 1;
    const state = String(next);
    const floorFurniture = this.#room.floorFurniture.get(this.#shownId);
    const wallFurniture = this.#room.wallFurniture.get(this.#shownId);
    if (floorFurniture) this.#room.placeFloorFurniture({ ...floorFurniture, state });
    if (wallFurniture) this.#room.placeWallFurniture({ ...wallFurniture, state });
  }
}
