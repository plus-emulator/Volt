import type { Point } from '@volt/scene';
import type { FloorFurniture, Room, Tile } from '@volt/world';
import type { FurnitureBuilder } from './furniture-builder.ts';
import type { RoomCanvas } from './room-canvas.ts';

const CLICK_TOLERANCE = 4;
const MILLISECONDS_BETWEEN_TURNS = 150;

interface PointerOptions {
  readonly room: Room;
  readonly roomCanvas: RoomCanvas;
  readonly builder: FurnitureBuilder;
  readonly walkTo: (tile: Tile) => void;
  readonly useFurniture: (furnitureId: number) => void;
  readonly selectFurniture: (furnitureId: number | undefined) => void;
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
    const { room, roomCanvas, selectFurniture, walkTo } = this.#options;
    const furniture = this.#findFurniture(event);
    if (furniture && room.canBuild && this.#build(furniture, event)) return;
    selectFurniture(furniture?.id);
    const tile = roomCanvas.scene.findWalkTile(roomCanvas.locatePointer(event));
    if (tile) walkTo(tile);
  }

  #build(furniture: FloorFurniture, { altKey, ctrlKey, metaKey, shiftKey }: PointerEvent): boolean {
    const { builder } = this.#options;
    if (altKey) builder.carryFromRoom(furniture);
    else if (shiftKey) builder.turn(furniture);
    else if (ctrlKey || metaKey) builder.pickUp(furniture);
    else return false;
    return true;
  }

  #use(event: MouseEvent): void {
    const furniture = this.#findFurniture(event);
    if (furniture && !this.#options.builder.isCarrying()) this.#options.useFurniture(furniture.id);
  }

  #findFurniture(event: MouseEvent): FloorFurniture | undefined {
    const { room, roomCanvas } = this.#options;
    const owner = roomCanvas.scene.findOwnerAt(roomCanvas.locatePointer(event));
    return owner?.kind === 'floorFurniture' ? room.floorFurniture.get(owner.id) : undefined;
  }
}
