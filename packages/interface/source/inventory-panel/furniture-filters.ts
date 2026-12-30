import type { OwnedFurniture } from '@volt/world';
import type {
  FurnitureClass,
  FurnitureClassifier,
  FurnitureTrait,
  FurnitureTraitFinder,
} from '../building-controls.ts';
import type { StackOrder } from './sort-stacks.ts';
import type { SelectOption } from '../select-field/select-field.tsx';

type FurnitureFilter = (furniture: OwnedFurniture, hasTrait?: FurnitureTraitFinder) => boolean;

type FurniturePlace = keyof typeof PLACE_FILTERS;

export interface FurnitureQuery {
  readonly place: FurniturePlace;
  readonly type: string;
  readonly order: StackOrder;
}

interface FurnitureFacts {
  readonly classifier: FurnitureClassifier | undefined;
  readonly hasTrait: FurnitureTraitFinder | undefined;
}

const WALLPAPER_CATEGORY = 2;
const FLOOR_CATEGORY = 3;
const LANDSCAPE_CATEGORY = 4;
const DECORATION_CATEGORIES: ReadonlySet<number> = new Set([WALLPAPER_CATEGORY, FLOOR_CATEGORY, LANDSCAPE_CATEGORY]);

const isDecoration: FurnitureFilter = ({ category }) => DECORATION_CATEGORIES.has(category);

const keepCategory =
  (wanted: number): FurnitureFilter =>
  ({ category }) =>
    category === wanted;

const keepTrait =
  (trait: FurnitureTrait): FurnitureFilter =>
  (furniture, hasTrait) =>
    hasTrait?.(furniture, trait) ?? false;

const lackTrait = (trait: FurnitureTrait): FurnitureFilter => {
  const keep = keepTrait(trait);
  return (furniture, hasTrait) => hasTrait !== undefined && !keep(furniture, hasTrait);
};

const PLACE_FILTERS = {
  all: () => true,
  floor: ({ kind }) => kind === 'floor',
  wall: (furniture) => furniture.kind === 'wall' && !isDecoration(furniture),
  decoration: isDecoration,
  furnitureType: () => true,
  clothingType: () => true,
  design: () => true,
  environment: () => true,
  others: () => true,
} as const satisfies Readonly<Record<string, FurnitureFilter>>;

const TYPE_FILTERS = {
  any: () => true,
  seats: keepTrait('seat'),
  beds: keepTrait('bed'),
  rugs: keepTrait('rug'),
  limited: ({ limitedEdition }) => limitedEdition !== undefined,
  wired: keepTrait('wired'),
  credits: keepTrait('credits'),
  clothes: keepTrait('clothes'),
  petFood: keepTrait('petFood'),
  windows: keepTrait('window'),
  moodLights: keepTrait('moodLight'),
  notes: keepTrait('note'),
  paintings: keepTrait('painting'),
  floors: keepCategory(FLOOR_CATEGORY),
  wallpapers: keepCategory(WALLPAPER_CATEGORY),
  landscapes: keepCategory(LANDSCAPE_CATEGORY),
  tradable: ({ canTrade }) => canTrade,
  untradable: ({ canTrade }) => !canTrade,
  recyclable: ({ canRecycle = false }) => canRecycle,
  unrecyclable: ({ canRecycle = false }) => !canRecycle,
  sellable: ({ canSell }) => canSell,
  unsellable: ({ canSell }) => !canSell,
  collectibles: keepTrait('collectible'),
  uncollectible: lackTrait('collectible'),
  unlimited: ({ limitedEdition }) => limitedEdition === undefined,
  unclothed: lackTrait('clothes'),
} as const satisfies Readonly<Record<string, FurnitureFilter>>;

export const PLACE_OPTIONS = [
  { value: 'all', title: 'All' },
  { value: 'floor', title: 'Floor items' },
  { value: 'wall', title: 'Wall items' },
  { value: 'decoration', title: 'Room Layout' },
  { value: 'furnitureType', title: 'Furniture type' },
  { value: 'clothingType', title: 'Clothing type' },
  { value: 'design', title: 'Design' },
  { value: 'environment', title: 'Environment' },
  { value: 'others', title: 'Other' },
] as const;

const ANY_TYPE = { value: 'any', title: 'Any type' } as const;
const USE_OPTIONS = [
  { value: 'collectibles', title: 'Collectibles' },
  { value: 'tradable', title: 'Tradable' },
  { value: 'untradable', title: 'Non-tradable' },
  { value: 'recyclable', title: 'Recyclable' },
] as const;
const FLOOR_OPTIONS = [
  ANY_TYPE,
  { value: 'seats', title: 'Sittable' },
  { value: 'beds', title: 'Layable' },
  { value: 'rugs', title: 'Tiles/rugs' },
  { value: 'limited', title: 'Ltd' },
  { value: 'wired', title: 'Wired' },
  { value: 'credits', title: 'Credit furni' },
  { value: 'clothes', title: 'Clothes' },
  { value: 'petFood', title: 'Pet food' },
  ...USE_OPTIONS,
] as const;

const TYPE_OPTIONS = {
  all: FLOOR_OPTIONS,
  floor: FLOOR_OPTIONS,
  wall: [
    ANY_TYPE,
    { value: 'windows', title: 'Windows' },
    { value: 'moodLights', title: 'Dimmers' },
    { value: 'notes', title: 'Stickies' },
    { value: 'paintings', title: 'Paintings' },
    ...USE_OPTIONS,
  ],
  decoration: [
    ANY_TYPE,
    { value: 'floors', title: 'Floors' },
    { value: 'wallpapers', title: 'Wallpapers' },
    { value: 'landscapes', title: 'Landscape' },
  ],
  others: [
    ANY_TYPE,
    { value: 'sellable', title: 'Sellable' },
    { value: 'unsellable', title: 'Not sellable' },
    { value: 'recyclable', title: 'Recyclable' },
    { value: 'unrecyclable', title: 'Not recyclable' },
    { value: 'tradable', title: 'Tradable' },
    { value: 'untradable', title: 'Not tradable' },
    { value: 'collectibles', title: 'Collectibles' },
    { value: 'uncollectible', title: 'No collectibles' },
    { value: 'limited', title: 'Limited editions' },
    { value: 'unlimited', title: 'No limited editions' },
    { value: 'clothes', title: 'Clothes' },
    { value: 'unclothed', title: 'No clothes' },
  ],
} as const satisfies Readonly<
  Record<Exclude<FurniturePlace, FurnitureClass>, readonly SelectOption<keyof typeof TYPE_FILTERS>[]>
>;

export const isClassPlace = (place: FurniturePlace): place is FurnitureClass => !Object.hasOwn(TYPE_OPTIONS, place);

const isTypeFilter = (type: string): type is keyof typeof TYPE_FILTERS => Object.hasOwn(TYPE_FILTERS, type);

export const listTypeOptions = (
  place: FurniturePlace,
  furniture: Iterable<OwnedFurniture>,
  classifier: FurnitureClassifier | undefined,
): readonly SelectOption<string>[] => {
  if (!isClassPlace(place)) return TYPE_OPTIONS[place];
  if (!classifier) return [ANY_TYPE];
  const values = new Set(Array.from(furniture, (owned) => classifier.classify(owned, place)));
  values.delete('');
  return [
    ANY_TYPE,
    ...[...values]
      .toSorted((first, second) => first.localeCompare(second))
      .map((value) => ({ value, title: classifier.nameClass(place, value) })),
  ];
};

export const isWantedFurniture = (
  furniture: OwnedFurniture,
  { place, type }: Pick<FurnitureQuery, 'place' | 'type'>,
  { classifier, hasTrait }: FurnitureFacts,
): boolean => {
  if (type === ANY_TYPE.value) return PLACE_FILTERS[place](furniture);
  if (isClassPlace(place)) return classifier?.classify(furniture, place) === type;
  return PLACE_FILTERS[place](furniture) && isTypeFilter(type) && TYPE_FILTERS[type](furniture, hasTrait);
};
