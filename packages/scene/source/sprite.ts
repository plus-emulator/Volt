export interface Frame {
  readonly sheetName: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type Blend = 'normal' | 'add' | 'subtract' | 'darken';

export type SpriteOwner =
  { readonly kind: 'floorFurniture'; readonly id: number } | { readonly kind: 'avatar'; readonly roomIndex: number };

export interface Sprite {
  readonly frame: Frame;
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly isFlipped: boolean;
  readonly tint: number;
  readonly alpha: number;
  readonly blend: Blend;
  readonly owner: SpriteOwner | undefined;
}
