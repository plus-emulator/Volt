import type { SkinIcon, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

type Color = SkinTint['color'];

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';
const CLASSIC_SHEET = 'habbo_blue_skin_png';
const TITLE_BAR_ROWS = 33;
const DIALOG_HEADER_ROWS = 47;
const BUTTON_STATES = ['', '-hovered', '-pressed'];
const CLEAR_CLOSE = [0, 16, 32];
const WHITE_CLOSE = [216, 216, 216];
const BLACK_CLOSE = [116, 116, 116];
const ILLUMINA_BUTTONS = [0, 52, 26];

interface ClassicFrame {
  readonly name: string;
  readonly color: Color;
  readonly closeRows: readonly number[];
}

const CLASSIC_FRAMES: readonly ClassicFrame[] = [
  { name: 'blue', color: [0x41, 0x8d, 0xb0], closeRows: CLEAR_CLOSE },
  { name: 'yellow', color: [0xfa, 0xc2, 0x00], closeRows: WHITE_CLOSE },
  { name: 'music-blue', color: [0x41, 0x8c, 0xaf], closeRows: CLEAR_CLOSE },
  { name: 'black', color: [0x4c, 0x4c, 0x4c], closeRows: BLACK_CLOSE },
  { name: 'charcoal', color: [0x3d, 0x3d, 0x3d], closeRows: CLEAR_CLOSE },
];

const DEFAULT_COLORS: Readonly<Record<string, Color>> = {
  light: [0x67, 0xa3, 0xbf],
  gray: [0x55, 0x55, 0x55],
  teal: [0x2d, 0x4f, 0x64],
  plum: [0x30, 0x2b, 0x39],
  'deep-blue': [0x37, 0x7f, 0x99],
  orange: [0xff, 0x8d, 0x00],
  red: [0xd4, 0x3d, 0x59],
  brick: [0xc4, 0x2f, 0x3d],
  'track-blue': [0x35, 0x76, 0xb9],
  'track-orange': [0xc9, 0x79, 0x18],
  'track-forest-green': [0x3f, 0x8a, 0x45],
  'track-red': [0xb8, 0x4b, 0x4b],
  'track-cyan': [0x1f, 0x9e, 0xb3],
  'track-purple': [0x7b, 0x3f, 0xa1],
};

interface Dialog {
  readonly name: string;
  readonly color: Color;
  readonly emblem: string;
}

const DIALOGS: readonly Dialog[] = [
  { name: 'confirmation', color: [0x4d, 0xa7, 0xd1], emblem: 'confirmation' },
  { name: 'keyboard', color: [0x4d, 0xa7, 0xd1], emblem: 'keyboard' },
  { name: 'notification', color: [0x72, 0xc6, 0x81], emblem: 'information' },
  { name: 'warning', color: [0xff, 0xcc, 0x48], emblem: 'warning' },
];

const ILLUMINA_PALETTES: Readonly<Record<string, string>> = {
  illumina: 'light',
  'illumina-conversations': 'light',
  modal: 'light',
  wired: 'light',
  'wired-dark': 'dark_wired',
  'wired-midnight': 'midnight_wired',
  'wired-twilight': 'twilight_wired',
  'wired-forest': 'forest_wired',
  'wired-crimson': 'crimson_wired',
  'wired-rose': 'rose_wired',
  'wired-frost': 'frost_wired',
};

const KEEPING_FRAME = 'illumina-conversations';

const RANKING_SHEETS: Readonly<Record<string, string>> = {
  all: 'all',
  achievement: 'ach',
  uncommon: 'rarity_uncommon',
  rare: 'rarity_1',
  epic: 'rarity_2',
  mythical: 'rarity_3',
  legendary: 'rarity_4',
  unique: 'rarity_5',
};
const RANKING_BUTTONS = [0, 18, 37];

const describeClassic = ({ name, color, closeRows }: ClassicFrame): PanelArt => {
  const tint = { color, rows: Number.POSITIVE_INFINITY };
  return {
    fileName: `frame-${name}.css`,
    bundle: WINDOW_BUNDLE,
    parts: [
      {
        name: `frame-${name}`,
        sheet: CLASSIC_SHEET,
        region: [0, 0, 27, 27],
        slices: [13],
        tint,
        shine: [58, 0, 27, 27],
      },
    ],
    icons: [
      {
        name: `frame-${name}-bar`,
        sheet: CLASSIC_SHEET,
        region: [393, 0, 6, 15],
        tint,
        shine: [401, 16, 6, 15],
      },
      {
        name: `frame-${name}-corner`,
        sheet: CLASSIC_SHEET,
        region: [41, 32, 15, 15],
        tint,
        shine: [59, 32, 15, 15],
      },
      { name: `frame-${name}-fill`, sheet: CLASSIC_SHEET, region: [13, 13, 1, 1], tint },
      ...BUTTON_STATES.map(
        (state, index): SkinIcon => ({
          name: `frame-${name}-close${state}`,
          sheet: CLASSIC_SHEET,
          region: [377, closeRows[index] ?? 0, 15, 15],
        }),
      ),
    ],
  };
};

const describeDefault = ([name, color]: readonly [string, Color]): PanelArt => ({
  fileName: `frame-${name}.css`,
  bundle: WINDOW_BUNDLE,
  parts: [
    {
      name: `frame-${name}`,
      sheet: 'habbo_skin_ubuntu_png',
      region: [10, 10, 26, 55],
      slices: [TITLE_BAR_ROWS, 10, 10],
      tint: { color, rows: TITLE_BAR_ROWS },
    },
  ],
  icons: [],
});

const describeDialog = ({ name, color, emblem }: Dialog): PanelArt => ({
  fileName: `frame-dialog-${name}.css`,
  bundle: WINDOW_BUNDLE,
  parts: [
    {
      name: `frame-dialog-${name}`,
      sheet: 'ubuntu_frame_dialog_png',
      region: [0, 0, 80, 78],
      slices: [DIALOG_HEADER_ROWS, 10, 10, 64],
      tint: { color, rows: DIALOG_HEADER_ROWS },
    },
  ],
  icons: [{ name: `frame-dialog-${name}-emblem`, sheet: `dialog_icons_${emblem}` }],
});

const describeIlluminaClose = (name: string, palette: string): readonly SkinIcon[] =>
  BUTTON_STATES.map((state, index) => ({
    name: `frame-${name}-close${state}`,
    sheet: `illumina_${palette}_button_frame_${name === KEEPING_FRAME ? 'minimize' : 'close'}_png`,
    region: [ILLUMINA_BUTTONS[index] ?? 0, 0, 20, 20],
  }));

const describeIllumina = ([name, palette]: readonly [string, string]): PanelArt => ({
  fileName: `frame-${name}.css`,
  bundle: WINDOW_BUNDLE,
  parts: [
    {
      name: `frame-${name}`,
      sheet: `illumina_${palette}_border_frame_png`,
      region: [0, 0, 11, 13],
      slices: [4, 4, 7],
    },
  ],
  icons: describeIlluminaClose(name, palette),
});

const describeRanking = ([name, sheet]: readonly [string, string]): PanelArt => ({
  fileName: `frame-ranking-${name}.css`,
  bundle: WINDOW_BUNDLE,
  parts: [
    {
      name: `frame-ranking-${name}`,
      sheet: `ubuntu_frame_leaderboard_${sheet}_png`,
      region: [0, 0, 193, 130],
      slices: [87, 96, 42],
    },
  ],
  icons: BUTTON_STATES.map((state, index) => ({
    name: `frame-ranking-${name}-close${state}`,
    sheet: 'leaderboard_button_close_png',
    region: [RANKING_BUTTONS[index] ?? 0, 0, 15, 16],
  })),
});

const CORNER_ART: PanelArt = {
  fileName: 'corner.css',
  bundle: WINDOW_BUNDLE,
  icons: [{ name: 'corner', sheet: 'habbo_skin_ubuntu_png', region: [120, 100, 20, 20] }],
};

export const FRAME_ART: readonly PanelArt[] = [
  CORNER_ART,
  ...CLASSIC_FRAMES.map(describeClassic),
  ...Object.entries(DEFAULT_COLORS).map(describeDefault),
  ...DIALOGS.map(describeDialog),
  ...Object.entries(ILLUMINA_PALETTES).map(describeIllumina),
  ...Object.entries(RANKING_SHEETS).map(describeRanking),
];
