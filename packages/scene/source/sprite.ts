import type { FurnitureReference } from '@volt/world';

export const WHITE = 0xffffff;

export interface PixelSheet {
  readonly width: number;
  readonly colorIndexes: ArrayLike<number>;
  readonly palette: ArrayLike<number>;
}

export interface Frame {
  readonly sheet: PixelSheet;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type Blend = 'normal' | 'add' | 'subtract' | 'darken';

export type HighlightLook =
  'picked' | 'firstPicks' | 'secondPicks' | 'opened' | 'marked' | 'chosen' | 'pointed' | 'pointedPlayer';

export interface TouchedFurniture extends FurnitureReference {
  readonly layerTag: string;
}

export type SpriteOwner = TouchedFurniture | { readonly kind: 'avatar'; readonly roomIndex: number };

export interface SpriteImage {
  readonly frame: Frame;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly isFlipped: boolean;
  readonly tint: number;
  readonly alpha: number;
  readonly blend: Blend;
}

export interface Sprite {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly images: readonly SpriteImage[];
  readonly owner: SpriteOwner | undefined;
  readonly isClickThrough?: boolean;
  readonly opacity?: number;
  readonly ownLight?: number;
  readonly isMark?: boolean;
}
