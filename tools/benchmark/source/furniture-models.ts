import type { FurnitureName, FurnitureNames } from '@volt/hotel/furniture-names.ts';

export interface FurnitureModel {
  readonly typeId: number;
  readonly artName: string;
  readonly width: number;
  readonly length: number;
  readonly state: string;
}

export interface FurnitureRange {
  readonly small: readonly FurnitureModel[];
  readonly large: readonly FurnitureModel[];
}

const STILL_SMALL =
  'chair_norja chair_plasto lodge_dark_stool throne ads_twi_chair hween_c26_readingchair table_plasto_square bar_polyfon shelves_norja divider_arm3 divider_nor3 divider_poly3 lamp_armas lodge_dark_minibar md_limukaappi plant_yukka plant_pineapple xmas_c15_poinsettia rare_parasol rare_icecream hween_c26_cage hween_c26_ivystatue hween_c26_skullvase hween_c26_glassdisplay nft_h26_candycane nft_h26_nutcrackerfrank nft_h26_xmastree_gold prizetrophy snst_block1 snst_iceblock snst_tree1 wall_china bc_block_0 sound_machine_pro jukebox present_gen CF_20_moneybag es_score_b';
const PLAYING_SMALL =
  'rare_dragonlamp rare_fountain jp_lantern hologram lamp2_armas ads_idol_trax nouvelle_trax hween_c26_gothcandle';
const LARGE: readonly (readonly [artName: string, width: number, length: number, state: string])[] = [
  ['couch_norja', 2, 1, '0'],
  ['sofa_silo', 2, 1, '0'],
  ['soft_sofa_norja', 2, 1, '0'],
  ['fireplace_armas', 2, 1, '1'],
  ['lodge_dark_bookcase', 2, 1, '0'],
  ['lodge_dark_fireplace', 2, 1, '1'],
  ['table_plasto_4leg', 2, 2, '0'],
  ['lodge_dark_diningtable', 2, 2, '0'],
  ['xmas_c15_decotree', 2, 2, '0'],
  ['hween_c26_wornfloorboards', 2, 2, '0'],
  ['es_skating_ice', 2, 2, '0'],
  ['hween_c26_bookshelf', 1, 2, '0'],
  ['jungle_c16_worktable', 1, 2, '0'],
];
const WALL: readonly (readonly [artName: string, state: string])[] = [
  ['window_basic', '0'],
  ['window_diner', '0'],
  ['hc_wall_lamp', '1'],
  ['poster', '1'],
  ['poster', '2'],
  ['poster', '4'],
  ['poster', '17'],
];

const describeSmall =
  (state: string, firstTypeId: number) =>
  (artName: string, position: number): FurnitureModel => ({
    typeId: firstTypeId + position,
    artName,
    width: 1,
    length: 1,
    state,
  });

const FURNITURE: FurnitureRange = {
  small: [
    ...STILL_SMALL.split(' ').map(describeSmall('0', 100)),
    ...PLAYING_SMALL.split(' ').map(describeSmall('1', 200)),
  ],
  large: LARGE.map(([artName, width, length, state], position) => ({
    typeId: 300 + position,
    artName,
    width,
    length,
    state,
  })),
};

export const WALL_FURNITURE: readonly FurnitureModel[] = WALL.map(([artName, state], position) => ({
  typeId: 1 + position,
  artName,
  width: 1,
  length: 1,
  state,
}));

const takeShare = (models: readonly FurnitureModel[], share: number, shareCount: number): readonly FurnitureModel[] =>
  models.filter((_model, position) => position % shareCount === share);

export const pickFurniture = (share = 0, shareCount = 1): FurnitureRange => ({
  small: takeShare(FURNITURE.small, share, shareCount),
  large: takeShare(FURNITURE.large, share, shareCount),
});

const nameModels = (models: readonly FurnitureModel[]): ReadonlyMap<number, FurnitureName> =>
  new Map(
    models.map(({ artName, typeId }) => [typeId, { artName, className: artName, colorNumber: 0, posture: undefined }]),
  );

export const FURNITURE_NAMES: FurnitureNames = {
  floor: nameModels([...FURNITURE.small, ...FURNITURE.large]),
  wall: nameModels(WALL_FURNITURE),
};
