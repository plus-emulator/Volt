type Length = number | 'auto';

export type Size = readonly [width: number, height: number];

type OpeningSize = readonly [width: Length, height: Length];

export interface ChosenSize {
  readonly openedAt: OpeningSize;
  readonly size: Size;
}

export type Limits = readonly [least: number, most?: number];

export type Position = number | 'center' | { readonly end: number };

export type Place = 'center' | readonly [x: Position, y: Position];

export interface WindowRules {
  readonly size?: OpeningSize;
  readonly place?: Place;
  readonly margins?: readonly [top: number, side: number, bottom: number];
  readonly resize?: { readonly width?: Limits; readonly height: Limits };
  readonly dragArea?: 'title' | 'window' | 'none';
  readonly isKeptInside?: boolean;
  readonly isRefitted?: boolean;
}

export const describeSize = (rules: WindowRules | undefined, chosen: ChosenSize | undefined) => {
  const opening = rules?.size;
  if (!opening) return undefined;
  const describeLength = (side: 0 | 1): string => {
    const length = opening[side];
    if (length === 'auto') return length;
    return `${chosen?.openedAt[side] === length ? chosen.size[side] : length}px`;
  };
  return { '--window-width': describeLength(0), '--window-height': describeLength(1) };
};

export const describeReach = (rules: WindowRules | undefined): 'edge' | 'inside' | undefined => {
  if (!rules?.size) return undefined;
  return rules.margins?.[1] === 0 ? 'edge' : 'inside';
};

export const describeMargins = ({ margins }: WindowRules) =>
  margins && {
    '--margin-top': `${margins[0]}px`,
    '--margin-side': `${margins[1]}px`,
    '--margin-bottom': `${margins[2]}px`,
  };
