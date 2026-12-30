type Length = number | 'auto';

export type Size = readonly [width: number, height: number];

type OpeningSize = readonly [width: Length, height: Length];

export interface ChosenSize {
  readonly openedAt: OpeningSize;
  readonly size: Size;
}

export type Limits = readonly [least: number, most?: number];

export type Position = number | 'center' | { readonly end: number } | { readonly middle: number };

export type Place = 'center' | readonly [x: Position, y: Position];

export interface WindowRules {
  readonly size?: OpeningSize;
  readonly place?: Place | 'press';
  readonly margins?: readonly [top: number, side: number, bottom: number];
  readonly resize?: { readonly width?: Limits; readonly height: Limits };
  readonly dragArea?: 'title' | 'window' | 'none';
  readonly isKeptInside?: boolean;
  readonly isRefitted?: boolean;
}

const describeLength = (length: Length): string => (length === 'auto' ? length : `${length}px`);

export const describeSize = (rules: WindowRules | undefined, chosen: ChosenSize | undefined) => {
  const opening = rules?.size;
  if (!opening) return undefined;
  const isChosen = opening.every((length, side) => length === 'auto' || length === chosen?.openedAt[side]);
  const describe = (side: 0 | 1): string =>
    describeLength(isChosen && chosen && opening[side] !== 'auto' ? chosen.size[side] : opening[side]);
  return { '--window-width': describe(0), '--window-height': describe(1) };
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
