import {
  type Backdrop,
  type FurnitureReference,
  mixTone,
  type MoodLightPreset,
  readMoodLight,
  type Room,
  type RoomChange,
  type WallFurniture,
} from '@volt/world';
import type { RoomSurfaces } from './build-surfaces.ts';
import { shade, type Surface } from './surface.ts';
import { WHITE } from '../sprite.ts';

interface LightColors {
  readonly surfaces: number;
  readonly everything: number;
  readonly backdrop: number;
}

interface LitSurfaces {
  readonly bare: RoomSurfaces;
  readonly light: number;
  readonly lit: RoomSurfaces;
}

const FADE_MILLISECONDS = 1500;
const FULL_CHANNEL = 0xff;
const BLACK = 0x000000;
const DAYLIGHT: LightColors = { surfaces: WHITE, everything: WHITE, backdrop: BLACK };
const CHANNEL_SHIFTS = [16, 8, 0];

const mapChannels = (color: number, change: (channel: number, shift: number) => number): number =>
  CHANNEL_SHIFTS.reduce((mapped, shift) => mapped | (Math.round(change((color >> shift) & 0xff, shift)) << shift), 0);

const measureRoomForContrast = (lightness: number): number => FULL_CHANNEL - Math.abs(2 * lightness - FULL_CHANNEL);

const changeLightness = (color: number, lightness: number): number => {
  const channels = CHANNEL_SHIFTS.map((shift) => (color >> shift) & 0xff);
  const middle = (Math.max(...channels) + Math.min(...channels)) / 2;
  const contrast = measureRoomForContrast(lightness) / (measureRoomForContrast(middle) || 1);
  return mapChannels(color, (channel) => lightness + (channel - middle) * contrast);
};

const mixColors = (first: number, second: number, share: number): number =>
  mapChannels(first, (channel, shift) => channel + (((second >> shift) & 0xff) - channel) * share);

const castLight = ({ color, intensity, isForSurfacesOnly }: MoodLightPreset): Omit<LightColors, 'backdrop'> => {
  const light = changeLightness(color, intensity);
  return isForSurfacesOnly ? { surfaces: light, everything: WHITE } : { surfaces: WHITE, everything: light };
};

const readBurningLight = (furniture: WallFurniture | undefined): MoodLightPreset | undefined => {
  const moodLight = furniture && readMoodLight(furniture.state);
  return moodLight?.isOn ? moodLight.preset : undefined;
};

const isSameLight = (first: LightColors, second: LightColors): boolean =>
  first.surfaces === second.surfaces && first.everything === second.everything && first.backdrop === second.backdrop;

export class RoomLight {
  readonly #room: Room;
  readonly #findBackdrop: () => Backdrop | undefined;
  #preview: MoodLightPreset | undefined;
  #moodLight: WallFurniture | undefined;
  #isOutdated = false;
  #start = DAYLIGHT;
  #target = DAYLIGHT;
  #colors = DAYLIGHT;
  #changedAt = Number.NEGATIVE_INFINITY;
  #litSurfaces: LitSurfaces | undefined;

  constructor(room: Room, findBackdrop: () => Backdrop | undefined) {
    this.#room = room;
    this.#findBackdrop = findBackdrop;
  }

  get color(): number {
    return this.#colors.everything;
  }

  get backdrop(): number {
    return this.#colors.backdrop;
  }

  get nextChangeAt(): number {
    return this.#isOutdated || this.#colors !== this.#target ? 0 : Number.POSITIVE_INFINITY;
  }

  show(preview: MoodLightPreset | undefined): void {
    this.#preview = preview;
    this.lookAgain();
  }

  lookAgain(): void {
    this.#isOutdated = true;
  }

  follow(change: RoomChange): void {
    if (change.kind === 'furniture' && this.#canChangeMoodLight(change.furniture)) {
      this.#moodLight = this.#room.wallFurniture.values().find(readBurningLight);
      this.lookAgain();
    }
    if (change.kind !== 'cleared') return;
    this.#moodLight = undefined;
    this.#preview = undefined;
    this.#target = DAYLIGHT;
    this.#colors = DAYLIGHT;
  }

  update(now: number): boolean {
    if (this.nextChangeAt > now) return false;
    if (this.#isOutdated) this.#aim(this.#preview ?? readBurningLight(this.#moodLight), now);
    const share = (now - this.#changedAt) / FADE_MILLISECONDS;
    this.#colors =
      share >= 1
        ? this.#target
        : {
            surfaces: mixColors(this.#start.surfaces, this.#target.surfaces, share),
            everything: mixColors(this.#start.everything, this.#target.everything, share),
            backdrop: mixColors(this.#start.backdrop, this.#target.backdrop, share),
          };
    return true;
  }

  illuminate(bare: RoomSurfaces): RoomSurfaces {
    const { surfaces: light } = this.#colors;
    if (this.#litSurfaces?.bare !== bare || this.#litSurfaces.light !== light) {
      const lightAll = (surfaces: readonly Surface[]) =>
        surfaces.map((surface) => ({ ...surface, tint: shade(surface.tint, light) }));
      this.#litSurfaces = { bare, light, lit: { doorway: lightAll(bare.doorway), interior: lightAll(bare.interior) } };
    }
    return this.#litSurfaces.lit;
  }

  #canChangeMoodLight({ id, kind }: FurnitureReference): boolean {
    if (kind === 'floor') return false;
    return id === this.#moodLight?.id || readBurningLight(this.#room.wallFurniture.get(id)) !== undefined;
  }

  #aim(preset: MoodLightPreset | undefined, now: number): void {
    this.#isOutdated = false;
    const backdrop = this.#findBackdrop();
    const target = {
      ...DAYLIGHT,
      ...(preset && castLight(preset)),
      ...(backdrop?.isOn && { backdrop: mixTone(backdrop.tone) }),
    };
    if (isSameLight(target, this.#target)) return;
    this.#start = this.#colors;
    this.#target = target;
    this.#changedAt = now;
  }
}
