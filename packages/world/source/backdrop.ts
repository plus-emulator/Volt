import type { FloorFurniture } from './furniture.ts';

export interface BackdropTone {
  readonly hue: number;
  readonly saturation: number;
  readonly lightness: number;
}

export interface Backdrop {
  readonly isOn: boolean;
  readonly tone: BackdropTone;
}

export const readBackdrop = ({ numbers }: Pick<FloorFurniture, 'numbers'>): Backdrop => {
  const [power = 0, hue = 0, saturation = 0, lightness = 0] = numbers;
  return { isOn: power === 1, tone: { hue, saturation, lightness } };
};

const FULL_CHANNEL = 255;
const CHANNEL_TURNS = [0, 8, 4];
const HUE_STEPS = 12;

export const mixTone = ({ hue, lightness, saturation }: BackdropTone): number => {
  const light = lightness / FULL_CHANNEL;
  const contrast = (saturation / FULL_CHANNEL) * Math.min(light, 1 - light);
  return CHANNEL_TURNS.reduce((color, turn) => {
    const step = (turn + (hue / FULL_CHANNEL) * HUE_STEPS) % HUE_STEPS;
    const channel = light - contrast * Math.max(-1, Math.min(step - 3, 9 - step, 1));
    return color * (FULL_CHANNEL + 1) + Math.round(channel * FULL_CHANNEL);
  }, 0);
};
