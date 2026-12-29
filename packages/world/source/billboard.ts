import type { FloorFurniture } from './furniture.ts';

export interface Billboard {
  readonly imageUrl: string;
  readonly linkUrl: string;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly offsetZ: number;
  readonly scale: number;
  readonly opacity: number;
  readonly isMirrored: boolean;
  readonly isUpsideDown: boolean;
}

const FULL_PERCENTAGE = 100;
const SMALLEST_SCALE = 0.1;
const MIRRORED_STATES = new Set(['1', '2']);
const UPSIDE_DOWN_STATES = new Set(['2', '3']);

export const readBillboard = ({ properties }: Pick<FloorFurniture, 'properties'>): Billboard => {
  const measure = (name: string, fallback = 0): number => {
    const value = Number.parseInt(properties.get(name) ?? '', 10);
    return Number.isNaN(value) ? fallback : value;
  };
  const state = properties.get('state') ?? '';
  return {
    imageUrl: properties.get('imageUrl') ?? '',
    linkUrl: properties.get('clickUrl') ?? '',
    offsetX: measure('offsetX'),
    offsetY: measure('offsetY'),
    offsetZ: measure('offsetZ'),
    scale: Math.max(SMALLEST_SCALE, measure('scale', FULL_PERCENTAGE) / FULL_PERCENTAGE),
    opacity: Math.min(1, Math.max(0, measure('alpha', FULL_PERCENTAGE) / FULL_PERCENTAGE)),
    isMirrored: MIRRORED_STATES.has(state),
    isUpsideDown: UPSIDE_DOWN_STATES.has(state),
  };
};
