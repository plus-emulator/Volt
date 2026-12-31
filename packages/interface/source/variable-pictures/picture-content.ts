import type { ShownPicture } from '@volt/world';
import type { LayerShelf } from './layer-shelf.ts';
import type { Layer, PictureArt } from './layers.ts';
import type { ShownAmount } from './picture-color.ts';

export interface PictureToPaint {
  readonly art: PictureArt;
  readonly shown: ShownPicture;
  readonly amount: ShownAmount;
  readonly shelf: LayerShelf;
}

export interface FillArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface PaintedContent {
  readonly layer: Layer;
  readonly stripes?: FillArea | undefined;
}
