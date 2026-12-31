import type { SkinPart, SkinTint } from './skin-parts.ts';

export const GARMENT_TABS = {
  hr: 'head_hair',
  ha: 'head_hats',
  he: 'head_accessories',
  ea: 'head_eyewear',
  fa: 'head_face_accessories',
  ch: 'top_shirt',
  cp: 'top_prints',
  cc: 'top_jacket',
  ca: 'top_accessories',
  lg: 'bottom_trousers',
  sh: 'bottom_shoes',
  wa: 'bottom_accessories',
  pt: 'icon_misc_pets',
  mc: 'icon_misc_misc',
};

export const EARNING_SHEETS: Readonly<Record<string, string>> = {
  dailyGift: 'dailygift',
  achievements: 'achievements',
  marketplace: 'marketplace',
  club: 'hcpayday',
  levels: 'levelprogression',
  bonusBag: 'bonusbag',
  donations: 'donations',
  surpriseBoxes: 'surprise',
  snowstorm: 'snowstorm',
  games: 'games',
  wiredChests: 'chests',
  agencies: 'rpgs',
};

const tintWhole = (color: SkinTint['color'] | undefined): Pick<SkinPart, 'tint'> =>
  color ? { tint: { color, rows: Number.POSITIVE_INFINITY } } : {};

const THICK_BUTTON_STATES = [
  { suffix: '', region: [32, 50, 11, 24] },
  { suffix: '-hovered', region: [44, 50, 12, 24] },
  { suffix: '-pressed', region: [57, 50, 11, 24] },
  { suffix: '-off', region: [69, 50, 11, 24] },
] as const;

export const cutThickButtons = (name: string, color?: SkinTint['color']): readonly SkinPart[] =>
  THICK_BUTTON_STATES.map(({ region, suffix }) => ({
    name: `${name}${suffix}`,
    sheet: 'habbo_blue_skin_png',
    region,
    slices: [5],
    ...tintWhole(color),
  }));

const LARGE_BUTTON_COLUMNS = { '': 110, '-hovered': 170, '-pressed': 140 };

export const cutLargeButtons = (name: string, color?: SkinTint['color']): readonly SkinPart[] =>
  Object.entries(LARGE_BUTTON_COLUMNS).map(([suffix, left]) => ({
    name: `${name}${suffix}`,
    sheet: 'habbo_skin_ubuntu_png',
    region: [left, 190, 20, 34],
    slices: [6, 6, 7],
    ...tintWhole(color),
  }));
