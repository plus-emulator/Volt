import type { RoomZoom as ZoomControls } from '@volt/interface';
import type { Point } from '@volt/scene';
import type { Room } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import type { RoomCanvas } from './room-canvas.ts';

export const PLAIN_ZOOM_LEVEL = 1;
const NEAREST_LEVEL = 5;

export class RoomZoom implements ZoomControls {
  readonly level: Accessor<number>;
  readonly #setLevel: Setter<number>;
  readonly #roomCanvas: RoomCanvas;
  #shownLevel = PLAIN_ZOOM_LEVEL;

  constructor(room: Room, roomCanvas: RoomCanvas) {
    this.#roomCanvas = roomCanvas;
    [this.level, this.#setLevel] = createSignal(PLAIN_ZOOM_LEVEL);
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.show(PLAIN_ZOOM_LEVEL);
    });
  }

  readonly canChange = (steps: number): boolean => {
    const level = this.level() + steps;
    return level >= 0 && level <= NEAREST_LEVEL;
  };

  readonly change = (steps: number, kept?: Point): void => this.show(this.#shownLevel + steps, kept);

  readonly show = (level: number, kept?: Point): void => {
    const fittedLevel = Math.min(NEAREST_LEVEL, Math.max(0, Math.round(level)));
    if (fittedLevel === this.#shownLevel) return;
    this.#shownLevel = fittedLevel;
    this.#setLevel(fittedLevel);
    this.#roomCanvas.zoomTo(2 ** (fittedLevel - PLAIN_ZOOM_LEVEL), kept);
  };
}
