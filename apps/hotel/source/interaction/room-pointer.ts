import type { SpriteOwner, TouchedFurniture } from '@volt/scene';
import { canPlaceFurniture, type FurnitureReference, type Player, type Room, type Tile } from '@volt/world';
import { followCarriedKeys } from './carried-keys.ts';
import { followGesture, type Gesture } from './pointer-gesture.ts';
import type { BuildingShortcut, RoomBuilder } from './room-builder.ts';
import type { RoomCanvas } from '../room-view/room-canvas.ts';
import type { RoomClicks } from './room-clicks.ts';
import type { RoomPicker } from './room-picker.ts';
import { followPinch } from './room-pinch.ts';
import { followWheel } from './room-wheel.ts';
import type { RoomZoom } from '../room-view/room-zoom.ts';

interface PointerOptions {
  readonly player: Player;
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

const SECOND_BUTTON = 2;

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
    const { builder, player, room, roomCanvas, zoom } = this.#options;
    const { element, scene } = roomCanvas;
    element.addEventListener('pointerdown', (event) => this.#press(event));
    element.addEventListener('pointermove', (event) => {
      if (event.buttons === 0 || builder.isCarrying()) this.#hover(event);
    });
    element.addEventListener('pointerup', ({ pointerId }) => {
      if (builder.isCarrying() && !element.hasPointerCapture(pointerId)) builder.drop();
    });
    element.addEventListener('pointerleave', () => {
      scene.pointer.pointAt(undefined);
      this.#options.pointAt(undefined);
    });
    element.addEventListener('dblclick', (event) => this.#use(event));
    followWheel(roomCanvas, { zoom, turnCarried: (step) => builder.turnCarried(step) });
    followPinch(roomCanvas, zoom);
    followCarriedKeys({ builder, player, room, scene });
    element.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      this.#openOverlap(event);
    });
  }

  #press(start: PointerEvent): void {
    this.#options.clicks.closeOverlap();
    if (!start.isPrimary || start.button === SECOND_BUTTON) return;
    const { element } = this.#options.roomCanvas;
    const gesture = this.#startCarrying(start) ?? this.#startArea(start) ?? this.#startPanning(start);
    followGesture(element, start, gesture);
  }

  #openOverlap(event: MouseEvent): void {
    const { builder, clicks, roomCanvas } = this.#options;
    if (event.button !== SECOND_BUTTON || builder.isCarrying()) return;
    void clicks.openOverlap(roomCanvas.locatePointer(event), { x: event.clientX, y: event.clientY });
  }

  #startCarrying(start: PointerEvent): Gesture | undefined {
    const { builder } = this.#options;
    if (!builder.isCarrying()) return undefined;
    this.#hover(start);
    return { move: () => undefined, finish: () => builder.drop() };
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
    scene.pointer.pointAt(roomCanvas.locatePointer(event), clicks.findMarkedTile);
    element.style.cursor = clicks.canPress(scene.pointer.pointedOwner) ? 'pointer' : '';
    pointAt(scene.pointer.pointedOwner);
  }

  #click(event: PointerEvent): void {
    const { altKey, ctrlKey, metaKey, shiftKey } = event;
    if (altKey && (ctrlKey || metaKey)) {
      const { roomCanvas, zoom } = this.#options;
      zoom.change(shiftKey ? -1 : 1, roomCanvas.place.findSpot(event));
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
    const { builder, clicks, picker } = this.#options;
    const shortcut = this.#chooseShortcut(event);
    if (owner.kind === 'avatar') {
      if (picker.hasPickedAvatar(owner.roomIndex)) return true;
      return shortcut !== undefined && builder.changeCompanion(owner.roomIndex, shortcut);
    }
    if (picker.hasPicked(owner)) return true;
    if (picker.isMarkingArea) {
      clicks.click(undefined);
      return true;
    }
    if (!shortcut || !this.#canChange(owner)) return false;
    builder.changeFurniture(owner, shortcut);
    return true;
  }

  #canChange(reference: FurnitureReference): boolean {
    const { player, room } = this.#options;
    const furniture = room.findFurniture(reference);
    return room.canBuild || (canPlaceFurniture(room) && furniture?.ownerId === player.details?.id);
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
