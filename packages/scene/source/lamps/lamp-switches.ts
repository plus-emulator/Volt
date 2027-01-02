import { readStateNumber } from '../furniture/furniture-animation.ts';
import type { RedrawnFurniture } from '../furniture/furniture-display.ts';
import type { PlacedFurniture } from '../furniture/play-furniture.ts';
import type { LampSettings } from './lamp-light.ts';
import { type Bulb, readBulb } from './read-bulb.ts';

export interface LampSwitch {
  readonly state: string;
  readonly bulb: Bulb;
  readonly level: number;
}

const FADE_MILLISECONDS = 350;
const LARGEST_FADE_STEP = 0.2;
const LIT_STATE = 1;

const isLamp = ({ furniture }: PlacedFurniture, { lampTypes, reversedLampTypes }: LampSettings): boolean =>
  lampTypes.has(furniture.typeId) || reversedLampTypes.has(furniture.typeId);

const isOn = ({ furniture, look }: PlacedFurniture, { reversedLampTypes }: LampSettings): boolean =>
  !look.art.animations.has(LIT_STATE) ||
  readStateNumber(furniture.state) > 0 !== reversedLampTypes.has(furniture.typeId);

export class LampSwitches {
  #switches = new Map<number, LampSwitch>();
  #isFading = false;

  get isFading(): boolean {
    return this.#isFading;
  }

  get hasLight(): boolean {
    return this.#switches.values().some(({ level }) => level > 0);
  }

  listShining(most: number): readonly number[] {
    return [...this.#switches]
      .filter(([, { level }]) => level > 0)
      .map(([id]) => id)
      .toSorted((first, second) => first - second)
      .slice(0, most);
  }

  find(id: number): LampSwitch | undefined {
    return this.#switches.get(id);
  }

  isOutdated({ kind, placed }: RedrawnFurniture, settings: LampSettings): boolean {
    const state = isLamp(placed, settings) ? placed.furniture.state : undefined;
    return kind === 'floor' && this.find(placed.furniture.id)?.state !== state;
  }

  clear(): void {
    this.#switches.clear();
    this.#isFading = false;
  }

  fade(floorFurniture: readonly PlacedFurniture[], settings: LampSettings, elapsed: number): void {
    const step = Math.min(elapsed / FADE_MILLISECONDS, LARGEST_FADE_STEP);
    this.#isFading = false;
    this.#switches = new Map(
      floorFurniture
        .filter((placed) => isLamp(placed, settings))
        .map((placed) => [placed.furniture.id, this.#fadeLamp(placed, isOn(placed, settings), step)]),
    );
  }

  #fadeLamp({ furniture, sprites }: PlacedFurniture, isLit: boolean, step: number): LampSwitch {
    const { id, state } = furniture;
    const previous = this.#switches.get(id);
    const level = Math.min(Math.max((previous?.level ?? 0) + (isLit ? step : -step), 0), 1);
    if (level !== Number(isLit)) this.#isFading = true;
    const hasSameBulb = previous && (previous.state === state || !isLit);
    return { state, level, bulb: hasSameBulb ? previous.bulb : readBulb(sprites) };
  }
}
