import type { FloorFurniture } from './furniture.ts';

export type RecolorScope = 'one' | 'sameColor' | 'sameType' | 'sameTypeAndColor';

export const RECOLOR_SCOPES: readonly RecolorScope[] = ['one', 'sameColor', 'sameType', 'sameTypeAndColor'];

const FULL_CHANNEL = 255;
const CHANNEL = /^\d{1,3}$/;
const CHANNEL_NAMES = ['r', 'g', 'b'];

export const readChosenColor = ({ properties }: Pick<FloorFurniture, 'properties'>): number =>
  CHANNEL_NAMES.reduce((color, name) => {
    const channel = properties.get(name) ?? '';
    return (
      color * (FULL_CHANNEL + 1) + (CHANNEL.test(channel) ? Math.min(FULL_CHANNEL, Number(channel)) : FULL_CHANNEL)
    );
  }, 0);

export const splitColor = (color: number): { readonly red: number; readonly green: number; readonly blue: number } => ({
  red: (color >> 16) & FULL_CHANNEL,
  green: (color >> 8) & FULL_CHANNEL,
  blue: color & FULL_CHANNEL,
});

export const writeColorProperties = (color: number): ReadonlyMap<string, string> => {
  const { red, green, blue } = splitColor(color);
  return new Map([
    ['r', String(red)],
    ['g', String(green)],
    ['b', String(blue)],
  ]);
};

export const hasChosenColor = ({ properties }: Pick<FloorFurniture, 'properties'>): boolean =>
  CHANNEL_NAMES.every((name) => properties.has(name));

export const findColorVariant = (properties: FloorFurniture['properties']): string | undefined =>
  hasChosenColor({ properties }) ? CHANNEL_NAMES.map((name) => properties.get(name)).join() : undefined;

export const readColorVariant = (variant: string): ReadonlyMap<string, string> => {
  const channels = variant.split(',');
  const isColor = channels.length === CHANNEL_NAMES.length && channels.every((channel) => CHANNEL.test(channel));
  return new Map(isColor ? CHANNEL_NAMES.map((name, index) => [name, channels[index] ?? '']) : []);
};
