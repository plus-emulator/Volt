import type { SpriteOwner, TouchedFurniture } from '@volt/scene';
import type { FurnitureReference, Room, Tile } from '@volt/world';
import type { RoomBuilder } from './room-builder.ts';
import type { RoomCanvas } from './room-canvas.ts';
import type { RoomPicker } from './room-picker.ts';

const CLICK_TOLERANCE = 4;
const MILLISECONDS_BETWEEN_TURNS = 150;

interface PointerOptions {
  readonly room: Room;
  readonly roomCanvas: RoomCanvas;
  readonly builder: RoomBuilder;
  readonly picker: RoomPicker;
  readonly walkTo: (tile: Tile) => void;
  readonly useFurniture: (furniture: TouchedFurniture) => void;
  readonly pressFurniture: (furniture: TouchedFurniture) => void;
  readonly select: (owner: SpriteOwner | undefined) => void;
}

interface Gesture {
  readonly move: (event: PointerEvent) => void;
  readonly finish: (event: PointerEvent, isClick: boolean) => void;
  readonly cancel?: () => void;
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
    const { element } = this.#options.roomCanvas;
    const gesture = this.#startCarrying(start) ?? this.#startArea(start) ?? this.#startPanning(start);
    const press = new AbortController();
    const { signal } = press;
    element.setPointerCapture(start.pointerId);
    element.addEventListener('pointermove', (event) => gesture.move(event), { signal });
    element.addEventListener(
      'pointerup',
      (event) => {
        press.abort();
        const distance = Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY);
        gesture.finish(event, distance < CLICK_TOLERANCE);
      },
      { signal },
    );
    element.addEventListener(
      'pointercancel',
      () => {
        press.abort();
        gesture.cancel?.();
      },
      { signal },
    );
  }

  #startCarrying(start: PointerEvent): Gesture | undefined {
    const { builder } = this.#options;
    if (!builder.isCarrying()) return undefined;
    this.#hover(start);
    return { move: (event) => this.#hover(event), finish: () => builder.drop() };
  }

  #startArea(start: PointerEvent): Gesture | undefined {
    const { picker, roomCanvas } = this.#options;
    const drag = picker.startArea(roomCanvas.locatePointer(start), start.shiftKey);
    return (
      drag && {
        move: (event) => drag.extend(roomCanvas.locatePointer(event)),
        finish: (event, isClick) => {
          const isPlainClick = isClick && start.shiftKey;
          if (isPlainClick) drag.cancel();
          else drag.finish();
          if (isPlainClick) this.#click(event);
        },
        cancel: drag.cancel,
      }
    );
  }

  #startPanning(start: PointerEvent): Gesture {
    const { roomCanvas } = this.#options;
    const startPan = roomCanvas.pan;
    return {
      move: ({ clientX, clientY }) =>
        roomCanvas.panFrom(startPan, { x: clientX - start.clientX, y: clientY - start.clientY }),
      finish: (event, isClick) => {
        if (isClick) this.#click(event);
      },
    };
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
    const { roomCanvas, select, walkTo } = this.#options;
    const owner = this.#findOwner(event);
    if (owner && this.#hasTakenClick(owner, event)) return;
    select(owner);
    const tile = roomCanvas.scene.findWalkTile(roomCanvas.locatePointer(event));
    if (tile) walkTo(tile);
  }

  #hasTakenClick(owner: SpriteOwner, event: PointerEvent): boolean {
    const { picker, pressFurniture, room } = this.#options;
    if (owner.kind === 'avatar') return picker.hasPickedAvatar(owner.roomIndex);
    if (picker.hasPicked(owner) || (room.canBuild && this.#build(owner, event))) return true;
    pressFurniture(owner);
    return false;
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
