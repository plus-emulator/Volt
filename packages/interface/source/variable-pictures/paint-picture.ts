import type { ShownPicture } from '@volt/world';
import { frameIcon, nameIcon } from './frame-icon.ts';
import { paintLayer, type PictureArt, tintLayer } from './layers.ts';
import { findPictureColor } from './picture-color.ts';
import type { FillArea } from './picture-content.ts';
import { findPictureKind } from './picture-kinds.ts';

const STRIPE_STEP = 10;
const STRIPE = 'striped_bar_stripe';

interface PaintedPicture {
  readonly art: PictureArt;
  readonly shown: ShownPicture;
  readonly value: number;
}

export interface PictureCanvases {
  readonly picture: HTMLCanvasElement;
  readonly stripes: HTMLCanvasElement;
}

export interface PaintedSize {
  readonly width: number;
  readonly height: number;
}

const paintStripes = (canvas: HTMLCanvasElement, art: PictureArt, area: FillArea & { readonly color: string }) => {
  const stripe = art.get(STRIPE);
  if (!stripe) return;
  const tinted = tintLayer(stripe, area.color);
  paintLayer(
    { width: area.width + STRIPE_STEP + stripe.width, height: area.height },
    (context) => {
      for (let x = 0; x <= area.width + STRIPE_STEP; x += STRIPE_STEP) context.drawImage(tinted, x, 0);
    },
    canvas,
  );
};

export const paintPicture = (
  canvases: PictureCanvases,
  { art, shown, value }: PaintedPicture,
): FillArea | undefined => {
  const kind = findPictureKind(shown.picture.shape);
  const amount = kind.readAmount(value, shown);
  const icon = nameIcon(shown);
  const { layer, stripes } = frameIcon(kind.paint({ amount, art, shown }), icon ? art.get(icon) : undefined, shown);
  paintLayer(layer, (context) => context.drawImage(layer, 0, 0), canvases.picture);
  if (!stripes?.width) return undefined;
  const color = `color-mix(in srgb, ${findPictureColor(shown, amount)}, black)`;
  paintStripes(canvases.stripes, art, { ...stripes, color });
  return stripes;
};
