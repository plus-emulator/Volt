import type { SkinIcon, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

type Color = SkinTint['color'];

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';
const CLASSIC_SHEET = 'habbo_blue_skin_png';
const TITLE_BAR_ROWS = 33;
const BUTTON_STATES = ['', '-hovered', '-pressed'];
const CLEAR_CLOSE = [0, 16, 32];
const WHITE_CLOSE = [216, 216, 216];
const ILLUMINA_CLOSE = [0, 52, 26];

interface ClassicFrame {
  readonly name: string;
  readonly color: Color;
  readonly closeRows: readonly number[];
}

const CLASSIC_FRAMES: readonly ClassicFrame[] = [
  { name: 'blue', color: [0x41, 0x8d, 0xb0], closeRows: CLEAR_CLOSE },
  { name: 'yellow', color: [0xfa, 0xc2, 0x00], closeRows: WHITE_CLOSE },
  { name: 'music-blue', color: [0x41, 0x8c, 0xaf], closeRows: CLEAR_CLOSE },
];

const DEFAULT_COLORS: Readonly<Record<string, Color>> = {
  light: [0x67, 0xa3, 0xbf],
  gray: [0x55, 0x55, 0x55],
  teal: [0x2d, 0x4f, 0x64],
  plum: [0x30, 0x2b, 0x39],
  orange: [0xff, 0x8d, 0x00],
};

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

const describeIllumina = (name: string): PanelArt => ({
  fileName: `frame-${name}.css`,
  bundle: WINDOW_BUNDLE,
  parts: [
    {
      name: `frame-${name}`,
      sheet: 'illumina_light_border_frame_png',
      region: [0, 0, 11, 13],
      slices: [4, 4, 7],
    },
  ],
  icons: BUTTON_STATES.map((state, index) => ({
    name: `frame-${name}-close${state}`,
    sheet: 'illumina_light_button_frame_close_png',
    region: [ILLUMINA_CLOSE[index] ?? 0, 0, 20, 20],
  })),
});

export const FRAME_ART: readonly PanelArt[] = [
  ...CLASSIC_FRAMES.map(describeClassic),
  ...Object.entries(DEFAULT_COLORS).map(describeDefault),
  ...['illumina', 'modal'].map(describeIllumina),
];
