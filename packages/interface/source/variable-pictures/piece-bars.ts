import {
  type BarDesign,
  drawAcross,
  EXTRA_LARGE,
  EXTRA_SMALL,
  LARGE,
  paintColor,
  shadeWith,
  SMALL,
} from './bar-design.ts';
import { drawBlended } from './layers.ts';

const PIECES = new Map([
  [EXTRA_SMALL, 3],
  [SMALL, 4],
  [LARGE, 8],
  [EXTRA_LARGE, 10],
]);
const WHOLE = { start: 0, end: 0 };
const TILES = { ...WHOLE, isTiled: true };

const BLOCK_LENGTH = 8;
const BLOCK_INSET = 3;
const shadeBlocks = shadeWith(TILES);

export const BLOCKS: BarDesign = {
  art: 'block_bar',
  layers: ['background', 'darkening', 'lighting', 'splitters'],
  metallicLayers: ['metallic'],
  lengths: PIECES,
  usualLength: 6,
  pieceLength: BLOCK_LENGTH,
  spareLength: 2 * BLOCK_INSET - 1,
  inset: BLOCK_INSET,
  backgroundEnd: 6,
  paintFill: (context, bar) => {
    paintColor(context, bar);
    drawAcross(context, bar, ['metallic', 'source-over', TILES]);
    shadeBlocks(context, bar);
  },
  paintMarks: (context, { find, height, width }) => {
    const splitters = find('splitters');
    if (!splitters) return;
    for (let x = BLOCK_LENGTH - 1; x <= width; x += BLOCK_LENGTH) {
      context.drawImage(splitters, 0, BLOCK_INSET, 1, height, x, 0, 1, height);
    }
  },
};

const ARROW_LENGTH = 9;
const FIRST_ARROW_LENGTH = 7;
const ARROW_SHADE_WIDTH = 10;
const shadeArrow = shadeWith(WHOLE);

export const ARROWS: BarDesign = {
  art: 'arrow_bar',
  layers: ['background', 'chunk', 'darkening', 'lighting', 'splitter', 'splitter_left'],
  metallicLayers: ['metallic'],
  lengths: PIECES,
  usualLength: 6,
  pieceLength: ARROW_LENGTH,
  spareLength: 6,
  inset: 3,
  backgroundEnd: 6,
  paintFill: (context, bar) => {
    const chunk = bar.find('chunk');
    if (!chunk) return;
    const arrow = bar.shelf.repaint('arrow', chunk, (piece) => {
      piece.drawImage(bar.shelf.tint('chunk', chunk, bar.color), 0, 0);
      const metallic = bar.find('metallic');
      if (metallic) drawBlended(piece, 'lighter', () => piece.drawImage(metallic, 0, 0));
      shadeArrow(piece, { ...bar, width: ARROW_SHADE_WIDTH });
    });
    for (let x = 0; x < bar.width; x += ARROW_LENGTH) context.drawImage(arrow, x, 0);
  },
  paintMarks: (context, { find, width }) => {
    const first = find('splitter_left');
    const splitter = find('splitter');
    if (!(first && splitter)) return;
    context.drawImage(first, 0, 0);
    for (let x = FIRST_ARROW_LENGTH; x < width; x += ARROW_LENGTH) {
      const drawnWidth = Math.min(splitter.width, width - x);
      context.drawImage(splitter, 0, 0, drawnWidth, splitter.height, x, 0, drawnWidth, splitter.height);
    }
  },
};

const MARK_LENGTH = 5;
const MARK_WIDTH = 2;
const THERMOMETER_INSET = 2;
const DARK_ENDS = { start: 4, end: 4 };
const SHINE_INSET = 3;

export const THERMOMETER: BarDesign = {
  art: 'thermometer_health_points',
  layers: ['background', 'darkening', 'fill', 'lighting', 'splitters', 'top'],
  metallicLayers: [],
  lengths: new Map([
    [EXTRA_SMALL, 4],
    [SMALL, 6],
    [LARGE, 12],
    [EXTRA_LARGE, 15],
  ]),
  usualLength: 9,
  pieceLength: MARK_LENGTH,
  spareLength: 2 * THERMOMETER_INSET + 1,
  inset: THERMOMETER_INSET,
  backgroundEnd: 5,
  paintFill: (context, bar) => {
    drawAcross(context, bar, ['fill', 'source-over', WHOLE]);
    const lighting = bar.find('lighting');
    const width = bar.width - 2 * SHINE_INSET;
    if (!lighting || width <= 0) return;
    drawBlended(context, 'lighter', () => context.drawImage(lighting, SHINE_INSET, 1, 1, 1, SHINE_INSET, 1, width, 1));
  },
  paintMarks: (context, bar) => {
    const { find, height, width } = bar;
    const splitters = find('splitters');
    const top = find('top');
    drawAcross(context, bar, ['darkening', 'multiply', DARK_ENDS]);
    if (!(top && splitters)) return;
    for (const [from, to] of [
      [THERMOMETER_INSET, 0],
      [top.width - THERMOMETER_INSET - 1, width - 1],
    ] as const) {
      context.drawImage(top, from, THERMOMETER_INSET, 1, height, to, 0, 1, height);
    }
    for (let x = MARK_LENGTH; x < width - MARK_LENGTH; x += MARK_LENGTH) {
      context.drawImage(splitters, 0, THERMOMETER_INSET, MARK_WIDTH, height, x, 0, MARK_WIDTH, height);
    }
  },
};
