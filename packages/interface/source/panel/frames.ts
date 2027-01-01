import { createEffect, createMemo, useContext } from 'solid-js';
import { PanelArtLoader } from '../panel-art.ts';

const FRAME_SHAPES = {
  blue: 'classic',
  yellow: 'classic',
  'music-blue': 'classic',
  black: 'classic',
  charcoal: 'classic',
  light: 'default',
  gray: 'default',
  teal: 'default',
  plum: 'default',
  'deep-blue': 'default',
  orange: 'default',
  amber: 'default',
  red: 'default',
  brick: 'default',
  'track-blue': 'default',
  'track-orange': 'default',
  'track-forest-green': 'default',
  'track-red': 'default',
  'track-cyan': 'default',
  'track-purple': 'default',
  'ranking-all': 'ranking',
  'ranking-achievement': 'ranking',
  'ranking-uncommon': 'ranking',
  'ranking-rare': 'ranking',
  'ranking-epic': 'ranking',
  'ranking-mythical': 'ranking',
  'ranking-legendary': 'ranking',
  'ranking-unique': 'ranking',
  illumina: 'illumina',
  'illumina-conversations': 'illumina',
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

const FRAME_COLORS: Partial<Record<Frame, { readonly title: string; readonly ground: string }>> = {
  'wired-dark': { title: '#eee', ground: '#1c1c1c' },
  'wired-midnight': { title: '#f0f6ff', ground: '#122132' },
  'wired-twilight': { title: '#fff5ff', ground: '#31253f' },
  'wired-forest': { title: '#f0fff2', ground: '#132d25' },
  'wired-crimson': { title: '#fff2ec', ground: '#47141b' },
  'wired-rose': { title: '#231d20', ground: '#fcdeeb' },
  'wired-frost': { title: '#192127', ground: '#dfedf7' },
};

const describeFrame = (frame: Frame) => ({
  shape: FRAME_SHAPES[frame],
  style: {
    '--frame': `var(--art-frame-${frame})`,
    '--frame-bar': `var(--icon-frame-${frame}-bar)`,
    '--frame-emblem': `var(--icon-frame-${frame}-emblem)`,
    '--frame-fill': `var(--icon-frame-${frame}-fill)`,
    '--frame-corner': `var(--icon-frame-${frame}-corner, var(--icon-corner))`,
    '--frame-title': FRAME_COLORS[frame]?.title,
    '--frame-ground': FRAME_COLORS[frame]?.ground,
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
