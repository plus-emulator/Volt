import type { Point } from '../projection.ts';

const BEAMER_VISUALIZATION = 'furniture_party_beamer';
const REACH = 31;
const TICKS_BY_LAYER: Readonly<Record<number, number>> = { 2: 2, 3: 1 };
const SWING_HEIGHTS = [0.3, 0.2, 0.42, 0.15, 0.36];

export const swingBeam = (visualization: string, layerIndex: number, elapsedFrames: number): Point | undefined => {
  const speed = TICKS_BY_LAYER[layerIndex];
  if (visualization !== BEAMER_VISUALIZATION || speed === undefined) return undefined;
  const distance = elapsedFrames * speed;
  const swingNumber = Math.floor(distance / (2 * REACH));
  const direction = (swingNumber + layerIndex) % 2 === 0 ? 1 : -1;
  const x = direction * ((distance % (2 * REACH)) - REACH);
  const height = (REACH - Math.abs(x)) * (SWING_HEIGHTS[swingNumber % SWING_HEIGHTS.length] ?? 0);
  return { x, y: Math.round(direction * height * (Math.sin(Math.abs(x) / 4) - 1)) };
};
