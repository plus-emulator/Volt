import type { OwnedFurniture } from '@volt/world';

type FurnitureFilter = (furniture: OwnedFurniture) => boolean;

const DECORATION_CATEGORIES: ReadonlySet<number> = new Set([2, 3, 4]);

const isDecoration: FurnitureFilter = ({ category }) => DECORATION_CATEGORIES.has(category);

export const FURNITURE_FILTERS = {
  everything: () => true,
  floor: ({ kind }) => kind === 'floor',
  wall: (furniture) => furniture.kind === 'wall' && !isDecoration(furniture),
  decoration: isDecoration,
  tradable: ({ canTrade }) => canTrade,
  recyclable: ({ canRecycle }) => canRecycle,
} as const satisfies Readonly<Record<string, FurnitureFilter>>;

export const FURNITURE_FILTER_OPTIONS = [
  { value: 'everything', title: 'Everything' },
  { value: 'floor', title: 'On the floor' },
  { value: 'wall', title: 'On the wall' },
  { value: 'decoration', title: 'Wallpaper and floors' },
  { value: 'tradable', title: 'Can be traded' },
  { value: 'recyclable', title: 'Can be recycled' },
] as const;
