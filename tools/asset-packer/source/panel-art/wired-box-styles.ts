import type { SkinTint } from '../skin-parts.ts';

type Color = SkinTint['color'];

interface TintedButton {
  readonly name: string;
  readonly chosen: Color;
  readonly hovered: Color;
}

interface Tints {
  readonly sharedArt: string;
  readonly holders: readonly TintedButton[];
  readonly picks: readonly TintedButton[];
}

interface StyleArt {
  readonly banner: string;
  readonly pictures: string;
  readonly fold: string;
  readonly chooser: string;
  readonly sliderTrack: string;
  readonly sliderThumb: string;
  readonly tint?: Color;
  readonly leftOpacity?: number;
  readonly rightOpacity?: number;
}

export interface BoxStyle extends Tints {
  readonly name: string;
  readonly skin: string;
  readonly stepArrow: Color;
  readonly chooserArrow: Color;
  readonly art: StyleArt;
  readonly select: { readonly sheet: string; readonly left: number; readonly top: number };
}

const DIM_TINTS: Tints = {
  sharedArt: 'wired_styles_dark_illumina',
  holders: [
    { name: 'furni', chosen: [0xed, 0xd1, 0x63], hovered: [0xeb, 0xcd, 0x57] },
    { name: 'users', chosen: [0x52, 0xd0, 0x55], hovered: [0x48, 0xce, 0x4b] },
    { name: 'global', chosen: [0x3b, 0xca, 0xd7], hovered: [0x31, 0xc7, 0xd5] },
    { name: 'context', chosen: [0xe5, 0x9f, 0x67], hovered: [0xe3, 0x98, 0x5b] },
  ],
  picks: [
    { name: '1', chosen: [0xc2, 0xca, 0x68], hovered: [0xd0, 0xd7, 0x8b] },
    { name: '2', chosen: [0xad, 0xb3, 0xdf], hovered: [0xdb, 0xde, 0xf1] },
  ],
};

const BRIGHT_TINTS: Tints = {
  sharedArt: 'wired_styles_illumina',
  holders: [
    { name: 'furni', chosen: [0xe5, 0xbe, 0x21], hovered: [0xeb, 0xcd, 0x57] },
    { name: 'users', chosen: [0x30, 0xb2, 0x33], hovered: [0x48, 0xce, 0x4b] },
    { name: 'global', chosen: [0x25, 0xa6, 0xb1], hovered: [0x31, 0xc7, 0xd5] },
    { name: 'context', chosen: [0xda, 0x78, 0x28], hovered: [0xe3, 0x98, 0x5b] },
  ],
  picks: [
    { name: '1', chosen: [0x93, 0x98, 0x44], hovered: [0xab, 0xb1, 0x4f] },
    { name: '2', chosen: [0x61, 0x68, 0xad], hovered: [0x7d, 0x83, 0xbb] },
  ],
};

const DARK_BANNER_OPACITY = 0.96;

const describeStyle = (name: string, stepArrow: Color, chooserArrow: Color): Omit<BoxStyle, keyof Tints> => {
  const skin = `illumina_${name}_wired`;
  const own = `wired_styles_${name}_illumina`;
  return {
    name,
    skin,
    stepArrow,
    chooserArrow,
    art: {
      banner: own,
      pictures: own,
      fold: own,
      chooser: `${own}_var_picker`,
      sliderTrack: `${own}_slider_bg`,
      sliderThumb: `${own}_slider_obj`,
    },
    select: { sheet: `${skin}_dropmenu_png`, left: 0, top: 0 },
  };
};

const PLAIN_STYLE: Omit<BoxStyle, keyof Tints> = {
  name: 'light',
  skin: 'illumina_light',
  stepArrow: [0x7f, 0x7f, 0x7f],
  chooserArrow: [0x77, 0x77, 0x77],
  art: {
    banner: 'illumina_wired',
    pictures: 'wired',
    fold: 'wired_volter',
    chooser: 'var_picker',
    sliderTrack: 'wired_styles_volter_slider_bg',
    sliderThumb: 'wired_styles_illumina_slider_obj',
    tint: [0x99, 0x99, 0x99],
    leftOpacity: 0.1,
    rightOpacity: 0.12,
  },
  select: { sheet: 'habbo_skin_illumina_light_png', left: 5, top: 184 },
};

const DARK_STYLE = describeStyle('dark', [0xd8, 0xd8, 0xd8], [0xce, 0xce, 0xce]);

export const DIM_BOX_STYLES: readonly BoxStyle[] = [
  { ...DARK_STYLE, art: { ...DARK_STYLE.art, leftOpacity: DARK_BANNER_OPACITY } },
  describeStyle('midnight', [0xdf, 0xe6, 0xf1], [0xca, 0xd2, 0xdc]),
  describeStyle('twilight', [0xf1, 0xe6, 0xf3], [0xdb, 0xd1, 0xde]),
  describeStyle('forest', [0xdf, 0xf0, 0xe3], [0xca, 0xdb, 0xcf]),
  describeStyle('crimson', [0xf6, 0xe1, 0xdd], [0xdd, 0xcc, 0xc8]),
].map((style) => ({ ...style, ...DIM_TINTS }));

export const BRIGHT_BOX_STYLES: readonly BoxStyle[] = [
  PLAIN_STYLE,
  describeStyle('rose', [0xa3, 0x74, 0x87], [0xa5, 0x76, 0x89]),
  describeStyle('frost', [0x72, 0x8e, 0xa1], [0x74, 0x8f, 0xa1]),
].map((style) => ({ ...style, ...BRIGHT_TINTS }));
