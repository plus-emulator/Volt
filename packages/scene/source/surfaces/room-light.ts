import { type MoodLightPreset, readMoodLight, type Room, type RoomChange } from '@volt/world';
import type { RoomSurfaces } from './build-surfaces.ts';
import { shade, type Surface } from './surface.ts';

interface LightColors {
  readonly surfaces: number;
  readonly everything: number;
}

interface LitSurfaces {
  readonly bare: RoomSurfaces;
  readonly light: number;
  readonly lit: RoomSurfaces;
}

const FADE_MILLISECONDS = 1500;
const FULL_CHANNEL = 0xff;
const WHITE = 0xffffff;
const DAYLIGHT: LightColors = { surfaces: WHITE, everything: WHITE };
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

const castLight = ({ color, intensity, isForSurfacesOnly }: MoodLightPreset): LightColors => {
  const light = changeLightness(color, intensity);
  return isForSurfacesOnly ? { surfaces: light, everything: WHITE } : { surfaces: WHITE, everything: light };
};

const findMoodLight = (room: Room): MoodLightPreset | undefined => {
  for (const { state } of room.wallFurniture.values()) {
    const moodLight = readMoodLight(state);
    if (moodLight?.isOn) return moodLight.preset;
  }
  return undefined;
};

export class RoomLight {
  readonly #room: Room;
  #preview: MoodLightPreset | undefined;
  #isOutdated = false;
  #start = DAYLIGHT;
  #target = DAYLIGHT;
  #colors = DAYLIGHT;
  #changedAt = Number.NEGATIVE_INFINITY;
  #litSurfaces: LitSurfaces | undefined;

  constructor(room: Room) {
    this.#room = room;
  }

  get color(): number {
    return this.#colors.everything;
  }

  get nextChangeAt(): number {
    return this.#isOutdated || this.#colors !== this.#target ? 0 : Number.POSITIVE_INFINITY;
  }

  show(preview: MoodLightPreset | undefined): void {
    this.#preview = preview;
    this.#isOutdated = true;
  }

  follow(change: RoomChange): void {
    if (change.kind === 'furniture' && change.furniture.kind === 'wall') this.#isOutdated = true;
    if (change.kind !== 'cleared') return;
    this.#preview = undefined;
    this.#target = DAYLIGHT;
    this.#colors = DAYLIGHT;
  }

  update(now: number): boolean {
    if (this.nextChangeAt > now) return false;
    if (this.#isOutdated) this.#aim(this.#preview ?? findMoodLight(this.#room), now);
    const share = (now - this.#changedAt) / FADE_MILLISECONDS;
    this.#colors =
      share >= 1
        ? this.#target
        : {
            surfaces: mixColors(this.#start.surfaces, this.#target.surfaces, share),
            everything: mixColors(this.#start.everything, this.#target.everything, share),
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

  #aim(preset: MoodLightPreset | undefined, now: number): void {
    this.#isOutdated = false;
    const target = preset ? castLight(preset) : DAYLIGHT;
    if (target.surfaces === this.#target.surfaces && target.everything === this.#target.everything) return;
    this.#start = this.#colors;
    this.#target = target;
    this.#changedAt = now;
  }
}
