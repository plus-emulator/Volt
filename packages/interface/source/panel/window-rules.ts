type Length = number | 'auto';

export type Size = readonly [width: number, height: number];

export type Limits = readonly [least: number, most?: number];

export interface WindowRules {
  readonly size?: readonly [width: Length, height: Length];
  readonly place?: readonly [start: number, top: number];
  readonly margins?: readonly [top: number, side: number, bottom: number];
  readonly resize?: { readonly width?: Limits; readonly height: Limits };
  readonly dragArea?: 'title' | 'window' | 'none';
  readonly isKeptInside?: boolean;
}

const describeLength = (length: Length, chosenLength: number | undefined): string =>
  length === 'auto' ? length : `${chosenLength ?? length}px`;

export const describeSize = (rules: WindowRules | undefined, chosenSize: Size | undefined) => {
  const size = rules?.size;
  if (!size) return undefined;
  return {
    '--window-width': describeLength(size[0], chosenSize?.[0]),
    '--window-height': describeLength(size[1], chosenSize?.[1]),
  };
};

export const describeReach = (rules: WindowRules | undefined): 'edge' | 'inside' | undefined => {
  if (!rules?.size) return undefined;
  return rules.margins?.[1] === 0 ? 'edge' : 'inside';
};

export const describePlace = ({ place }: WindowRules) =>
  place && { '--window-start': `${place[0]}px`, '--window-top': `${place[1]}px` };

export const describeMargins = ({ margins }: WindowRules) =>
  margins && {
    '--margin-top': `${margins[0]}px`,
    '--margin-side': `${margins[1]}px`,
    '--margin-bottom': `${margins[2]}px`,
  };
