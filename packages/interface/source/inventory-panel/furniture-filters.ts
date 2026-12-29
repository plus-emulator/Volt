import type { OwnedFurniture } from '@volt/world';
import type { SelectOption } from '../select-field/select-field.tsx';

type FurnitureFilter = (furniture: OwnedFurniture) => boolean;

const WALLPAPER_CATEGORY = 2;
const FLOOR_CATEGORY = 3;
const LANDSCAPE_CATEGORY = 4;
const DECORATION_CATEGORIES: ReadonlySet<number> = new Set([WALLPAPER_CATEGORY, FLOOR_CATEGORY, LANDSCAPE_CATEGORY]);

const isDecoration: FurnitureFilter = ({ category }) => DECORATION_CATEGORIES.has(category);

const keepCategory =
  (wanted: number): FurnitureFilter =>
  ({ category }) =>
    category === wanted;

export const PLACE_FILTERS = {
  all: () => true,
  floor: ({ kind }) => kind === 'floor',
  wall: (furniture) => furniture.kind === 'wall' && !isDecoration(furniture),
  decoration: isDecoration,
} as const satisfies Readonly<Record<string, FurnitureFilter>>;

export const TYPE_FILTERS = {
  any: () => true,
  floors: keepCategory(FLOOR_CATEGORY),
  wallpapers: keepCategory(WALLPAPER_CATEGORY),
  landscapes: keepCategory(LANDSCAPE_CATEGORY),
  tradable: ({ canTrade }) => canTrade,
  untradable: ({ canTrade }) => !canTrade,
  recyclable: ({ canRecycle = false }) => canRecycle,
} as const satisfies Readonly<Record<string, FurnitureFilter>>;

export const PLACE_OPTIONS = [
  { value: 'all', title: 'All' },
  { value: 'floor', title: 'Floor items' },
  { value: 'wall', title: 'Wall items' },
  { value: 'decoration', title: 'Room Layout' },
] as const;

const ANY_TYPE = { value: 'any', title: 'Any type' } as const;
const USE_OPTIONS = [
  ANY_TYPE,
  { value: 'tradable', title: 'Tradable' },
  { value: 'untradable', title: 'Non-tradable' },
  { value: 'recyclable', title: 'Recyclable' },
] as const;

export const TYPE_OPTIONS = {
  all: USE_OPTIONS,
  floor: USE_OPTIONS,
  wall: USE_OPTIONS,
  decoration: [
    ANY_TYPE,
    { value: 'floors', title: 'Floors' },
    { value: 'wallpapers', title: 'Wallpapers' },
    { value: 'landscapes', title: 'Landscape' },
  ],
} as const satisfies Readonly<Record<keyof typeof PLACE_FILTERS, readonly SelectOption<keyof typeof TYPE_FILTERS>[]>>;
