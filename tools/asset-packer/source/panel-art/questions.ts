import type { Region, SkinPart } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

interface ButtonCuts {
  readonly name: string;
  readonly sheet: string;
  readonly slices: SkinPart['slices'];
  readonly regions: Readonly<Record<'' | '-pressed', Region> & Partial<Record<'-hovered' | '-off', Region>>>;
}

const listStates = ({ name, regions, sheet, slices }: ButtonCuts): readonly SkinPart[] =>
  Object.entries(regions).map(([suffix, region]) => ({ name: `${name}${suffix}`, sheet, region, slices }));

export const PLAIN_BUTTONS_ART: PanelArt = {
  fileName: 'plain-buttons.css',
  bundle: WINDOW_BUNDLE,
  parts: [
    ...listStates({
      name: 'plain-button',
      sheet: 'habbo_blue_skin_png',
      slices: [3],
      regions: { '': [89, 0, 9, 22], '-hovered': [89, 46, 9, 22], '-pressed': [109, 0, 9, 22], '-off': [99, 0, 9, 22] },
    }),
    ...listStates({
      name: 'plain-thick-button',
      sheet: 'habbo_blue_skin_png',
      slices: [4],
      regions: {
        '': [120, 0, 12, 24],
        '-hovered': [120, 46, 12, 24],
        '-pressed': [148, 0, 12, 24],
        '-off': [134, 0, 12, 24],
      },
    }),
  ],
  icons: [],
};

const ETCHED_SHEET = 'illumina_light_button_default_png';
const ETCHED_BUTTON = { sheet: ETCHED_SHEET, slices: [8, 4, 8, 6] } as const;

export const ETCHED_BUTTONS_ART: PanelArt = {
  fileName: 'etched-buttons.css',
  bundle: WINDOW_BUNDLE,
  parts: [
    { ...ETCHED_BUTTON, name: 'etched-button', region: [0, 0, 11, 28], cover: { region: [0, 31, 11, 5], top: 11 } },
    {
      ...ETCHED_BUTTON,
      name: 'etched-button-hovered',
      region: [0, 86, 11, 28],
      cover: { region: [0, 117, 11, 5], top: 11 },
    },
    { ...ETCHED_BUTTON, name: 'etched-button-pressed', region: [0, 50, 11, 28] },
    {
      name: 'etched-button-glow',
      sheet: ETCHED_SHEET,
      region: [11, 0, 50, 50],
      slices: [19],
      tint: { color: [0xbb, 0xbb, 0xbb], rows: 50 },
    },
  ],
  icons: [],
};

export const SEED_ART: PanelArt = {
  fileName: 'seed.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: [
    { name: 'seed-ground', sheet: 'plant_seed_preview_bg_png' },
    { name: 'seed-plant', sheet: 'plant_seed_preview_png' },
  ],
};
