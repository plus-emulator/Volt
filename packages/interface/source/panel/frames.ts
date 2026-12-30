import { createEffect, createMemo, useContext } from 'solid-js';
import { PanelArtLoader } from '../panel-art.ts';

const FRAME_SHAPES = {
  blue: 'classic',
  yellow: 'classic',
  'music-blue': 'classic',
  black: 'classic',
  light: 'default',
  gray: 'default',
  teal: 'default',
  plum: 'default',
  orange: 'default',
  red: 'default',
  'track-blue': 'default',
  illumina: 'illumina',
  modal: 'modal',
  wired: 'wired',
  'wired-dark': 'wired-dark',
  'wired-midnight': 'wired-dark',
  'wired-twilight': 'wired-dark',
  'wired-forest': 'wired-dark',
  'wired-crimson': 'wired-dark',
  'wired-rose': 'wired',
  'wired-frost': 'wired',
  'dialog-confirmation': 'dialog',
  'dialog-keyboard': 'dialog',
  'dialog-notification': 'dialog',
  'dialog-warning': 'dialog-bright',
} as const;

export type Frame = keyof typeof FRAME_SHAPES;

const TITLE_COLORS: Partial<Record<Frame, string>> = {
  'wired-dark': '#eee',
  'wired-midnight': '#f0f6ff',
  'wired-twilight': '#fff5ff',
  'wired-forest': '#f0fff2',
  'wired-crimson': '#fff2ec',
  'wired-rose': '#231d20',
  'wired-frost': '#192127',
};

interface BannerLook {
  readonly left: number;
  readonly shade: number;
  readonly right: number;
}

const CLEAR_BANNER: BannerLook = { left: 1, shade: 0, right: 1 };
const BANNER_LOOKS: Partial<Record<Frame, BannerLook>> = {
  wired: { left: 0.1, shade: 0x1b / 0xff, right: 0.12 },
  'wired-dark': { left: 0.96, shade: 0x7a / 0xff, right: 1 },
};

const describeBanner = (frame: Frame) => {
  const { left, right, shade } = BANNER_LOOKS[frame] ?? CLEAR_BANNER;
  return {
    '--banner-left': `var(--icon-frame-${frame}-banner-left)`,
    '--banner-right': `var(--icon-frame-${frame}-banner-right)`,
    '--banner-left-strength': left,
    '--banner-right-strength': right,
    '--banner-shade': `rgb(0 0 0 / ${shade})`,
  };
};

const describeFrame = (frame: Frame) => ({
  shape: FRAME_SHAPES[frame],
  style: {
    '--frame': `var(--art-frame-${frame})`,
    '--frame-bar': `var(--icon-frame-${frame}-bar)`,
    '--frame-emblem': `var(--icon-frame-${frame}-emblem)`,
    '--frame-fill': `var(--icon-frame-${frame}-fill)`,
    '--frame-corner': `var(--icon-frame-${frame}-corner, var(--icon-corner))`,
    '--frame-menu': `var(--icon-frame-${frame}-menu)`,
    '--frame-menu-hovered': `var(--icon-frame-${frame}-menu-hovered)`,
    '--frame-menu-pressed': `var(--icon-frame-${frame}-menu-pressed)`,
    '--frame-title': TITLE_COLORS[frame],
    ...(FRAME_SHAPES[frame].startsWith('wired') && describeBanner(frame)),
    '--frame-close': `var(--icon-frame-${frame}-close, var(--icon-close))`,
    '--frame-close-hovered': `var(--icon-frame-${frame}-close-hovered, var(--icon-close-hovered))`,
    '--frame-close-pressed': `var(--icon-frame-${frame}-close-pressed, var(--icon-close-pressed))`,
  },
});

export const followFrame = (frame: () => Frame | undefined, hasCorner: () => boolean = () => false) => {
  const loadArt = useContext(PanelArtLoader);
  createEffect(frame, (shown) => {
    if (shown) loadArt(`frame-${shown}`);
  });
  createEffect(hasCorner, (isShown) => {
    if (isShown) loadArt('corner');
  });
  return createMemo(() => {
    const shown = frame();
    return shown && describeFrame(shown);
  });
};
