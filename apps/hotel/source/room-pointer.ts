import type { Point, SpriteOwner, TouchedFurniture } from '@volt/scene';
import type { FurnitureReference, Room, Tile } from '@volt/world';
import type { FurnitureBuilder } from './furniture-builder.ts';
import type { RoomCanvas } from './room-canvas.ts';

const CLICK_TOLERANCE = 4;
const MILLISECONDS_BETWEEN_TURNS = 150;

interface PointerOptions {
  readonly room: Room;
  readonly roomCanvas: RoomCanvas;
  readonly builder: FurnitureBuilder;
  readonly walkTo: (tile: Tile) => void;
  readonly useFurniture: (furniture: TouchedFurniture) => void;
  readonly select: (owner: SpriteOwner | undefined) => void;
}

export class RoomPointer {
  readonly #options: PointerOptions;
  #lastTurnAt = 0;

  constructor(options: PointerOptions) {
    this.#options = options;
  }

  attach(): void {
    const { builder, roomCanvas } = this.#options;
    const { element, scene } = roomCanvas;
    element.addEventListener('pointerdown', (event) => this.#press(event));
    element.addEventListener('pointermove', (event) => {
      if (event.buttons === 0) this.#hover(event);
    });
    element.addEventListener('pointerleave', () => scene.pointAt(undefined));
    element.addEventListener('dblclick', (event) => this.#use(event));
    element.addEventListener('wheel', ({ timeStamp }) => this.#turnCarried(timeStamp), { passive: true });
    element.addEventListener('contextmenu', (event) => event.preventDefault());
    document.addEventListener('keydown', ({ key }) => {
      if (key === 'Escape') builder.stopCarrying();
    });
  }

  #press(start: PointerEvent): void {
    const { builder, roomCanvas } = this.#options;
    const { element } = roomCanvas;
    const isCarrying = builder.isCarrying();
    const startPan = roomCanvas.pan;
    const press = new AbortController();
    const measure = (event: PointerEvent): Point => ({
      x: event.clientX - start.clientX,
      y: event.clientY - start.clientY,
    });
    const move = (event: PointerEvent): void => {
      if (isCarrying) this.#hover(event);
      else roomCanvas.panFrom(startPan, measure(event));
    };
    const finish = (event: PointerEvent): void => {
      press.abort();
      const { x, y } = measure(event);
      if (isCarrying) builder.drop();
      else if (Math.hypot(x, y) < CLICK_TOLERANCE) this.#click(event);
    };
    if (isCarrying) this.#hover(start);
    element.setPointerCapture(start.pointerId);
    element.addEventListener('pointermove', move, { signal: press.signal });
    element.addEventListener('pointerup', finish, { signal: press.signal });
    element.addEventListener('pointercancel', () => press.abort(), { signal: press.signal });
  }

  #turnCarried(now: number): void {
    if (now - this.#lastTurnAt < MILLISECONDS_BETWEEN_TURNS) return;
    this.#lastTurnAt = now;
    this.#options.builder.turnCarried();
  }

  #hover(event: PointerEvent): void {
    const { scene } = this.#options.roomCanvas;
    scene.pointAt(this.#options.roomCanvas.locatePointer(event));
  }

  #click(event: PointerEvent): void {
    const { room, roomCanvas, select, walkTo } = this.#options;
    const owner = this.#findOwner(event);
    if (owner && owner.kind !== 'avatar' && room.canBuild && this.#build(owner, event)) return;
    select(owner);
    const tile = roomCanvas.scene.findWalkTile(roomCanvas.locatePointer(event));
    if (tile) walkTo(tile);
  }

  #build(furniture: FurnitureReference, { altKey, ctrlKey, metaKey, shiftKey }: PointerEvent): boolean {
    const { builder } = this.#options;
    if (altKey) builder.carryFromRoom(furniture);
    else if (shiftKey) builder.turn(furniture);
    else if (ctrlKey || metaKey) builder.pickUp(furniture);
    else return false;
    return true;
  }

  #use(event: MouseEvent): void {
    const owner = this.#findOwner(event);
    if (owner && owner.kind !== 'avatar' && !this.#options.builder.isCarrying()) this.#options.useFurniture(owner);
  }

  #findOwner(event: MouseEvent): SpriteOwner | undefined {
    const { roomCanvas } = this.#options;
    return roomCanvas.scene.findOwnerAt(roomCanvas.locatePointer(event));
  }
}
