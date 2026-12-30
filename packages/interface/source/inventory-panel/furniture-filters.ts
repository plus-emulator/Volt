import type { OwnedFurniture } from '@volt/world';
import type {
  FurnitureClass,
  FurnitureClassifier,
  FurnitureTrait,
  FurnitureTraitFinder,
} from '../building-controls.ts';
import type { StackOrder } from './sort-stacks.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

type FurnitureFilter = (furniture: OwnedFurniture, hasTrait?: FurnitureTraitFinder) => boolean;

type FurniturePlace = keyof typeof PLACE_FILTERS;

export interface FurnitureQuery {
  readonly place: FurniturePlace;
  readonly type: string;
  readonly order: StackOrder;
}

interface KeyedOption<Value> {
  readonly value: Value;
  readonly key: WindowTextKey;
}

export type FurnitureOption<Value> = KeyedOption<Value> | SelectOption<Value>;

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
  { value: 'all', key: 'inventory.furni.filter.main.all' },
  { value: 'floor', key: 'inventory.furni.filter.main.floor_items' },
  { value: 'wall', key: 'inventory.furni.filter.main.wall_items' },
  { value: 'decoration', key: 'inventory.furni.filter.main.room_layout' },
  { value: 'furnitureType', key: 'inventory.filter.furnitype' },
  { value: 'clothingType', key: 'inventory.filter.clothingtype' },
  { value: 'design', key: 'inventory.filter.design' },
  { value: 'environment', key: 'inventory.filter.environment' },
  { value: 'others', title: 'Other' },
] as const;

const ANY_TYPE = { value: 'any', key: 'inventory.furni.filter.type.any' } as const;
const USE_OPTIONS = [
  { value: 'collectibles', key: 'inventory.furni.filter.type.collectibles' },
  { value: 'tradable', key: 'inventory.furni.filter.type.tradable' },
  { value: 'untradable', key: 'inventory.furni.filter.type.non_tradable' },
  { value: 'recyclable', key: 'inventory.furni.filter.type.recyclable' },
] as const;
const FLOOR_OPTIONS = [
  ANY_TYPE,
  { value: 'seats', key: 'inventory.furni.filter.type.sittable' },
  { value: 'beds', key: 'inventory.furni.filter.type.layable' },
  { value: 'rugs', key: 'inventory.furni.filter.type.tiles_or_rugs' },
  { value: 'limited', key: 'inventory.furni.filter.type.ltd' },
  { value: 'wired', key: 'inventory.furni.filter.type.wired' },
  { value: 'credits', key: 'inventory.furni.filter.type.credit_furni' },
  { value: 'clothes', key: 'inventory.furni.filter.type.clothes' },
  { value: 'petFood', key: 'inventory.furni.filter.type.pet_food' },
  ...USE_OPTIONS,
] as const;

const TYPE_OPTIONS = {
  all: FLOOR_OPTIONS,
  floor: FLOOR_OPTIONS,
  wall: [
    ANY_TYPE,
    { value: 'windows', key: 'inventory.furni.filter.type.windows' },
    { value: 'moodLights', key: 'inventory.furni.filter.type.dimmers' },
    { value: 'notes', key: 'inventory.furni.filter.type.stickies' },
    { value: 'paintings', key: 'inventory.furni.filter.type.paintings' },
    ...USE_OPTIONS,
  ],
  decoration: [
    ANY_TYPE,
    { value: 'floors', key: 'inventory.furni.filter.type.floors' },
    { value: 'wallpapers', key: 'inventory.furni.filter.type.wallpapers' },
    { value: 'landscapes', key: 'inventory.furni.filter.type.landscape' },
  ],
  others: [
    ANY_TYPE,
    { value: 'sellable', key: 'inventory.filter.sellable' },
    { value: 'unsellable', title: 'Not sellable' },
    { value: 'recyclable', key: 'inventory.furni.filter.type.recyclable' },
    { value: 'unrecyclable', title: 'Not recyclable' },
    { value: 'tradable', key: 'inventory.furni.filter.type.tradable' },
    { value: 'untradable', title: 'Not tradable' },
    { value: 'collectibles', key: 'inventory.furni.filter.type.collectibles' },
    { value: 'uncollectible', title: 'No collectibles' },
    { value: 'limited', title: 'Limited editions' },
    { value: 'unlimited', title: 'No limited editions' },
    { value: 'clothes', key: 'inventory.furni.filter.type.clothes' },
    { value: 'unclothed', title: 'No clothes' },
  ],
} as const satisfies Readonly<
  Record<Exclude<FurniturePlace, FurnitureClass>, readonly FurnitureOption<keyof typeof TYPE_FILTERS>[]>
>;

export const isClassPlace = (place: FurniturePlace): place is FurnitureClass => !Object.hasOwn(TYPE_OPTIONS, place);

const isTypeFilter = (type: string): type is keyof typeof TYPE_FILTERS => Object.hasOwn(TYPE_FILTERS, type);

export const listTypeOptions = (
  place: FurniturePlace,
  furniture: Iterable<OwnedFurniture>,
  classifier: FurnitureClassifier | undefined,
): readonly FurnitureOption<string>[] => {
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
