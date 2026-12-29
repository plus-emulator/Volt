import type { LightColor } from '@volt/scene';

export const OPAQUE = 0xff;

export const mixTint = (color: LightColor): number =>
  color.reduce((tint, channel) => (tint << 8) | Math.round(channel * OPAQUE), 0);

export const packTint = (tint: number, alpha: number): number => {
  const red = (tint >> 16) & 0xff;
  const green = tint & 0xff00;
  const blue = (tint & 0xff) << 16;
  return (red | green | blue | (Math.round(alpha * OPAQUE) << 24)) >>> 0;
};
