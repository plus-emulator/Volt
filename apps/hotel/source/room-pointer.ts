import type { SpriteOwner, TouchedFurniture } from '@volt/scene';
import type { Room, Tile } from '@volt/world';
import { followGesture, type Gesture } from './pointer-gesture.ts';
import type { BuildingShortcut, RoomBuilder } from './room-builder.ts';
import type { RoomCanvas } from './room-canvas.ts';
import type { RoomClicks } from './room-clicks.ts';
import type { RoomPicker } from './room-picker.ts';
import { followPinch } from './room-pinch.ts';
import { followWheel } from './room-wheel.ts';
import type { RoomZoom } from './room-zoom.ts';

interface PointerOptions {
  readonly room: Room;
  readonly roomCanvas: RoomCanvas;
  readonly builder: RoomBuilder;
  readonly clicks: RoomClicks;
  readonly picker: RoomPicker;
  readonly zoom: RoomZoom;
  readonly walkTo: (tile: Tile) => void;
  readonly useFurniture: (furniture: TouchedFurniture) => void;
  readonly pointAt: (owner: SpriteOwner | undefined) => void;
}

const readShortcut = ({ altKey, ctrlKey, metaKey, shiftKey }: PointerEvent): BuildingShortcut | undefined => {
  if (altKey) return 'move';
  if (shiftKey) return 'turn';
  return ctrlKey || metaKey ? 'pickUp' : undefined;
};

export class RoomPointer {
  readonly #options: PointerOptions;

  constructor(options: PointerOptions) {
    this.#options = options;
  }

  attach(): void {
    const { builder, roomCanvas, zoom } = this.#options;
    const { element, scene } = roomCanvas;
    element.addEventListener('pointerdown', (event) => this.#press(event));
    element.addEventListener('pointermove', (event) => {
      if (event.buttons === 0) this.#hover(event);
    });
    element.addEventListener('pointerleave', () => {
      scene.pointAt(undefined);
      this.#options.pointAt(undefined);
    });
    element.addEventListener('dblclick', (event) => this.#use(event));
    followWheel(element, { zoom, turnCarried: (step) => builder.turnCarried(step) });
    followPinch(element, zoom);
    element.addEventListener('contextmenu', (event) => event.preventDefault());
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || !builder.isCarrying()) return;
        event.preventDefault();
        builder.stopCarrying();
      },
      { capture: true },
    );
  }

  #press(start: PointerEvent): void {
    if (!start.isPrimary) return;
    const { element } = this.#options.roomCanvas;
    const gesture = this.#startCarrying(start) ?? this.#startArea(start) ?? this.#startPanning(start);
    followGesture(element, start, gesture);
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
    const { clicks, roomCanvas } = this.#options;
    const startPan = roomCanvas.pan;
    return {
      move: ({ clientX, clientY }, isClick) => {
        if (isClick || !clicks.canMoveView()) return;
        roomCanvas.panFrom(startPan, { x: clientX - start.clientX, y: clientY - start.clientY });
      },
      finish: (_end, isClick) => {
        if (isClick) this.#click(start);
      },
    };
  }

  #hover(event: PointerEvent): void {
    const { clicks, pointAt, roomCanvas } = this.#options;
    const { element, scene } = roomCanvas;
    scene.pointAt(roomCanvas.locatePointer(event), clicks.findWalkTile);
    element.style.cursor = clicks.canPress(scene.pointedOwner) ? 'pointer' : '';
    pointAt(scene.pointedOwner);
  }

  #click(event: PointerEvent): void {
    const { altKey, ctrlKey, metaKey, offsetX, offsetY, shiftKey } = event;
    if (altKey && (ctrlKey || metaKey)) {
      this.#options.zoom.change(shiftKey ? -1 : 1, { x: offsetX, y: offsetY });
      return;
    }
    this.#touch(event);
  }

  #touch(event: PointerEvent): void {
    const { builder, clicks, picker, roomCanvas, walkTo } = this.#options;
    const owner = this.#findOwner(event);
    if (owner && this.#hasTakenClick(owner, event)) return;
    clicks.click(owner);
    const tile = clicks.findWalkTile(roomCanvas.locatePointer(event), owner);
    if (tile && !picker.hasPickedTile(tile) && !builder.isRearranging()) walkTo(tile);
  }

  #hasTakenClick(owner: SpriteOwner, event: PointerEvent): boolean {
    const { builder, picker, room } = this.#options;
    const shortcut = this.#chooseShortcut(event);
    if (owner.kind === 'avatar') {
      if (picker.hasPickedAvatar(owner.roomIndex)) return true;
      return shortcut !== undefined && builder.changeCompanion(owner.roomIndex, shortcut);
    }
    if (picker.hasPicked(owner)) return true;
    if (!shortcut || !room.canBuild) return false;
    builder.changeFurniture(owner, shortcut);
    return true;
  }

  #chooseShortcut(event: PointerEvent) {
    return readShortcut(event) ?? (this.#options.builder.isRearranging() ? 'move' : undefined);
  }

  #use(event: MouseEvent): void {
    const { builder, clicks, useFurniture } = this.#options;
    const owner = this.#findOwner(event);
    if (builder.isCarrying() || builder.isRearranging()) return;
    if (!owner || owner.kind === 'avatar' || clicks.isPassedThrough(owner)) return;
    useFurniture(owner);
  }

  #findOwner(event: MouseEvent): SpriteOwner | undefined {
    const { roomCanvas } = this.#options;
    return roomCanvas.scene.findOwnerAt(roomCanvas.locatePointer(event));
  }
}
