import { frameIcon } from './frame-icon.ts';
import { paintLayer } from './layers.ts';
import { findPictureColor } from './picture-color.ts';
import type { FillArea, PictureToPaint } from './picture-content.ts';
import { findPictureKind } from './picture-kinds.ts';

const STRIPE_STEP = 10;
const STRIPE = 'striped_bar_stripe';

interface PaintedPicture extends Omit<PictureToPaint, 'amount'> {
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

const paintStripes = (canvas: HTMLCanvasElement, area: FillArea, { amount, art, shelf, shown }: PictureToPaint) => {
  const stripe = art.get(STRIPE);
  if (!stripe) return;
  const tinted = shelf.tint('stripe', stripe, `color-mix(in srgb, ${findPictureColor(shown, amount)}, black)`);
  paintLayer(canvas, { width: area.width + STRIPE_STEP + stripe.width, height: area.height }, (context) => {
    for (let x = 0; x <= area.width + STRIPE_STEP; x += STRIPE_STEP) context.drawImage(tinted, x, 0);
  });
};

export const paintPicture = (
  canvases: PictureCanvases,
  { value, ...painted }: PaintedPicture,
): FillArea | undefined => {
  const { shown } = painted;
  const kind = findPictureKind(shown.picture.shape);
  const toPaint = { ...painted, amount: kind.readAmount(value, shown) };
  const { layer, stripes } = frameIcon(kind.paint(toPaint), toPaint);
  paintLayer(canvases.picture, layer, (context) => context.drawImage(layer, 0, 0));
  if (!stripes?.width) return undefined;
  paintStripes(canvases.stripes, stripes, toPaint);
  return stripes;
};
