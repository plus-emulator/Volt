import type { LayerShelf } from './layer-shelf.ts';
import { type Blending, drawBlended, drawStrip, type Layer, type Strip } from './layers.ts';

type Context = CanvasRenderingContext2D;

export interface BarPaint {
  readonly color: string;
  readonly isMetallic: boolean;
  readonly width: number;
  readonly height: number;
  readonly shelf: LayerShelf;
  readonly find: (layer: string) => Layer | undefined;
}

export type PaintBarPart = (context: Context, bar: BarPaint) => void;

export interface BarDesign {
  readonly art: string;
  readonly layers: readonly string[];
  readonly metallicLayers: readonly string[];
  readonly lengths: ReadonlyMap<number, number>;
  readonly usualLength: number;
  readonly pieceLength?: number;
  readonly spareLength?: number;
  readonly inset: number;
  readonly backgroundEnd: number;
  readonly cap?: { readonly length: number; readonly least: number; readonly isShadedAgain?: boolean };
  readonly hasStripes?: boolean;
  readonly paintFill: PaintBarPart;
  readonly shade?: PaintBarPart;
  readonly paintMarks?: PaintBarPart;
}

export type StripEnds = Pick<Strip, 'end' | 'isTiled' | 'start'>;

export const EXTRA_SMALL = 0;
export const SMALL = 1;
export const LARGE = 3;
export const EXTRA_LARGE = 4;
export const HUGE = 100;

export const DARKENING: readonly [string, Blending] = ['darkening', 'multiply'];
export const LIGHTING: readonly [string, Blending] = ['lighting', 'lighter'];

export const paintColor: PaintBarPart = (context, { color, height, width }) => {
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
};

export const drawAcross = (
  context: Context,
  { find, width }: BarPaint,
  [layer, blending, ends]: readonly [layer: string, blending: Blending, ends: StripEnds],
): void => drawBlended(context, blending, () => drawStrip(context, find(layer), { ...ends, x: 0, y: 0, width }));

export const shadeWith =
  (ends: StripEnds): PaintBarPart =>
  (context, bar) => {
    const layers = bar.isMetallic ? [LIGHTING, DARKENING, LIGHTING, DARKENING] : [DARKENING, LIGHTING];
    for (const [layer, blending] of layers) drawAcross(context, bar, [layer, blending, ends]);
  };
