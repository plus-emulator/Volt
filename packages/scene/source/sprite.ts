import type { FurnitureReference } from '@volt/world';

export interface Frame {
  readonly sheetName: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type Blend = 'normal' | 'add' | 'subtract' | 'darken';

export type SpriteOwner = FurnitureReference | { readonly kind: 'avatar'; readonly roomIndex: number };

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
}
