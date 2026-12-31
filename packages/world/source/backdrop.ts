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

const measure = (share: number): number => Math.round(share * FULL_CHANNEL);

export const mixTone = ({ hue, lightness, saturation }: BackdropTone): number => {
  const light = lightness / FULL_CHANNEL;
  const contrast = (saturation / FULL_CHANNEL) * Math.min(light, 1 - light);
  return CHANNEL_TURNS.reduce((color, turn) => {
    const step = (turn + (hue / FULL_CHANNEL) * HUE_STEPS) % HUE_STEPS;
    const channel = light - contrast * Math.max(-1, Math.min(step - 3, 9 - step, 1));
    return color * (FULL_CHANNEL + 1) + Math.round(channel * FULL_CHANNEL);
  }, 0);
};

export const findTone = (color: number): BackdropTone => {
  const channels = [color >> 16, color >> 8, color].map((channel) => (channel & FULL_CHANNEL) / FULL_CHANNEL);
  const [red = 0, green = 0, blue = 0] = channels;
  const brightest = Math.max(...channels);
  const spread = brightest - Math.min(...channels);
  const light = brightest - spread / 2;
  const measureHue = (): number => {
    if (spread === 0) return 0;
    if (brightest === red) return ((green - blue) / spread + 6) % 6;
    return brightest === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  };
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * light - 1));
  return { hue: measure(measureHue() / 6), saturation: measure(saturation), lightness: measure(light) };
};
