import {
  type BarDesign,
  drawAcross,
  EXTRA_LARGE,
  EXTRA_SMALL,
  HUGE,
  LARGE,
  paintColor,
  shadeWith,
  SMALL,
} from './bar-design.ts';
import { drawStrip } from './layers.ts';

const LAYERS = ['background', 'fill', 'darkening', 'lighting'];
const PROGRESS_LENGTHS = new Map([
  [EXTRA_SMALL, 29],
  [SMALL, 45],
  [LARGE, 77],
  [EXTRA_LARGE, 93],
]);

const describeSmooth = (end: number): Pick<BarDesign, 'layers' | 'metallicLayers' | 'paintFill' | 'shade'> => {
  const ends = { start: end, end };
  const shade = shadeWith(ends);
  return {
    layers: LAYERS,
    metallicLayers: ['metallic'],
    shade,
    paintFill: (context, bar) => {
      const fill = bar.find('fill');
      drawStrip(context, fill && bar.shelf.tint('fill', fill, bar.color), { ...ends, x: 0, y: 0, width: bar.width });
      drawAcross(context, bar, ['metallic', 'lighter', ends]);
      shade(context, bar);
    },
  };
};

const PROGRESS = {
  ...describeSmooth(3),
  lengths: PROGRESS_LENGTHS,
  usualLength: 61,
  inset: 1,
  backgroundEnd: 3,
  cap: { length: 2, least: 4 },
};

export const CLASSIC: BarDesign = { ...PROGRESS, art: 'classic_bar' };

export const MINI: BarDesign = { ...PROGRESS, art: 'classic_mini_bar' };

export const HEALTH: BarDesign = {
  ...describeSmooth(1),
  art: 'health_bar',
  metallicLayers: [],
  lengths: new Map([
    [SMALL, 32],
    [LARGE, 64],
  ]),
  usualLength: 48,
  inset: 1,
  backgroundEnd: 3,
  cap: { length: 1, least: 1, isShadedAgain: true },
};

export const BOSS: BarDesign = {
  ...describeSmooth(2),
  art: 'boss_health_bar',
  lengths: new Map([
    [LARGE, 100],
    [HUGE, 200],
  ]),
  usualLength: 150,
  inset: 4,
  backgroundEnd: 6,
};

const STRIPE_ENDS = { start: 3, end: 3, isTiled: true };
const STRIPE_SHINE_ENDS = { start: 9, end: 3, isTiled: true };

export const STRIPES: BarDesign = {
  art: 'striped_bar',
  layers: ['background', 'darkening', 'lighting', 'stripe'],
  metallicLayers: ['metallic', 'darkening_metallic', 'lighting_metallic'],
  lengths: new Map([
    [EXTRA_SMALL, 29],
    [SMALL, 37],
    [LARGE, 69],
    [EXTRA_LARGE, 85],
  ]),
  usualLength: 53,
  inset: 3,
  backgroundEnd: 6,
  cap: { length: 2, least: 4 },
  hasStripes: true,
  paintFill: (context, bar) => {
    const kind = bar.isMetallic ? '_metallic' : '';
    paintColor(context, bar);
    drawAcross(context, bar, ['metallic', 'lighter', STRIPE_SHINE_ENDS]);
    drawAcross(context, bar, [`darkening${kind}`, 'multiply', STRIPE_ENDS]);
    drawAcross(context, bar, [`lighting${kind}`, 'lighter', STRIPE_SHINE_ENDS]);
  },
};
