import { createEffect, useContext } from 'solid-js';
import { PanelArtLoader } from '../panel-art.ts';

const FRAME_SHAPES = {
  blue: 'classic',
  yellow: 'classic',
  'music-blue': 'classic',
  light: 'default',
  gray: 'default',
  teal: 'default',
  plum: 'default',
  orange: 'default',
  red: 'default',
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

const describeFrame = (frame: Frame) => ({
  shape: FRAME_SHAPES[frame],
  style: {
    '--frame': `var(--art-frame-${frame})`,
    '--frame-bar': `var(--icon-frame-${frame}-bar)`,
    '--frame-emblem': `var(--icon-frame-${frame}-emblem)`,
    '--frame-fill': `var(--icon-frame-${frame}-fill)`,
    '--frame-close': `var(--icon-frame-${frame}-close, var(--icon-close))`,
    '--frame-close-hovered': `var(--icon-frame-${frame}-close-hovered, var(--icon-close-hovered))`,
    '--frame-close-pressed': `var(--icon-frame-${frame}-close-pressed, var(--icon-close-pressed))`,
  },
});

export const followFrame = (frame: () => Frame | undefined) => {
  const loadArt = useContext(PanelArtLoader);
  createEffect(frame, (shown) => {
    if (shown) loadArt(`frame-${shown}`);
  });
  return () => {
    const shown = frame();
    return shown && describeFrame(shown);
  };
};
