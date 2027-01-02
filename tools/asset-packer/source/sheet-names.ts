import { listButtonParts, type SkinPart, type SkinTint } from './skin-parts.ts';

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

const THICK_BUTTON_TOP = 50;
const THICK_BUTTON_HEIGHT = 24;

export const cutThickButtons = (name: string, color?: SkinTint['color']): readonly SkinPart[] =>
  listButtonParts(name, THICK_BUTTON_TOP, color && { color }).map(({ region: [left, top, width], ...part }) => ({
    ...part,
    region: [left, top, width, THICK_BUTTON_HEIGHT],
  }));

const LARGE_BUTTON_COLUMNS = { '': 110, '-hovered': 170, '-pressed': 140, '-off': 200 };

export const cutLargeButtons = (name: string, color?: SkinTint['color']): readonly SkinPart[] =>
  Object.entries(LARGE_BUTTON_COLUMNS).map(([suffix, left]) => ({
    name: `${name}${suffix}`,
    sheet: 'habbo_skin_ubuntu_png',
    region: [left, 190, 20, 34],
    slices: [6, 6, 7],
    ...(color && { tint: { color } }),
  }));
