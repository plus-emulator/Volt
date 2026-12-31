import type { VariablePicture } from '@volt/world';
import type { BarDesign, BarPaint } from './bar-design.ts';
import { drawStrip, type Layer } from './layers.ts';
import { ARROWS, BLOCKS, THERMOMETER } from './piece-bars.ts';
import { findPictureColor, isMetallic } from './picture-color.ts';
import type { FillArea, PictureToPaint } from './picture-content.ts';
import { BOSS, CLASSIC, HEALTH, MINI, STRIPES } from './smooth-bars.ts';

const DESIGNS: ReadonlyMap<number, BarDesign> = new Map([
  [0, CLASSIC],
  [1, MINI],
  [2, BLOCKS],
  [3, STRIPES],
  [4, ARROWS],
  [10, HEALTH],
  [13, THERMOMETER],
  [100, BOSS],
]);
const MOST_PIECES = 100;

export const findBarDesign = (shape: number): BarDesign => DESIGNS.get(shape) ?? CLASSIC;

export const listBarArt = ({ art, layers, metallicLayers }: BarDesign, picture: VariablePicture): readonly string[] =>
  [...layers, ...(isMetallic(picture) ? metallicLayers : [])].map((layer) => `${art}_${layer}`);

const countPieces = ({ lengths, usualLength }: BarDesign, { options, size }: VariablePicture): number => {
  const wanted = Math.trunc(Number(options.get('segments')));
  return wanted > 0 ? Math.min(MOST_PIECES, wanted) : (lengths.get(size) ?? usualLength);
};

const measureBar = (design: BarDesign, picture: VariablePicture): number => {
  const { lengths, pieceLength, spareLength = 0, usualLength } = design;
  if (pieceLength === undefined) return lengths.get(picture.size) ?? usualLength;
  return countPieces(design, picture) * pieceLength + spareLength;
};

const measureFill = (design: BarDesign, picture: VariablePicture, filled: number): number =>
  Math.trunc((measureBar(design, picture) - 2 * design.inset) * filled);

const paintCap = (fill: Layer, bar: BarPaint, { cap, shade }: BarDesign): Layer | undefined =>
  cap &&
  bar.shelf.keep('cap', bar.color, {
    size: { width: cap.length, height: bar.height },
    paint: (context) => {
      context.translate(cap.length - bar.width, 0);
      context.drawImage(fill, 0, 0);
      if (cap.isShadedAgain) shade?.(context, bar);
    },
  });

const paintFilled = (bar: BarPaint, design: BarDesign, filledWidth: number): Layer => {
  const { color, height, shelf } = bar;
  const fill = shelf.keep('whole fill', color, { size: bar, paint: (context) => design.paintFill(context, bar) });
  const cap = filledWidth >= (design.cap?.least ?? 0) ? paintCap(fill, bar, design) : undefined;
  return shelf.repaint('filled', { width: filledWidth, height }, (context) => {
    context.drawImage(fill, 0, 0);
    if (cap) context.drawImage(cap, filledWidth - cap.width, 0);
  });
};

export const paintBar = (design: BarDesign, { amount, art, shelf, shown }: PictureToPaint): Layer => {
  const { picture } = shown;
  const color = findPictureColor(shown, amount);
  const { backgroundEnd, inset, paintMarks } = design;
  const find = (layer: string) => art.get(`${design.art}_${layer}`);
  const background = find('background');
  const width = measureBar(design, picture);
  const height = background?.height ?? 0;
  const inner = { width: width - 2 * inset, height: height - 2 * inset };
  const bar = { ...inner, color, find, isMetallic: isMetallic(picture), shelf };
  const filledWidth = measureFill(design, picture, amount.filled);
  return shelf.repaint('bar', { width, height }, (context) => {
    drawStrip(context, background, { x: 0, y: 0, width, start: backgroundEnd, end: backgroundEnd });
    context.translate(inset, inset);
    if (filledWidth > 0) context.drawImage(paintFilled(bar, design, filledWidth), 0, 0);
    paintMarks?.(context, bar);
  });
};

export const placeStripes = (design: BarDesign, { amount, art, shown }: PictureToPaint): FillArea | undefined => {
  if (!design.hasStripes) return undefined;
  const { inset } = design;
  const height = (art.get(`${design.art}_background`)?.height ?? 0) - 2 * inset;
  return { x: inset, y: inset, width: measureFill(design, shown.picture, amount.filled), height };
};
