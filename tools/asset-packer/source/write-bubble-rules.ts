import type { BubbleImage, BubbleStyle } from './read-bubble-styles.ts';

const PIXELS_PER_REM = 16;
const TEXT_INSET = 2;
const TEXT_OUTSET = 3;

type Declarations = Readonly<Record<string, string>>;

const SHARED_BUBBLE: Declarations = {
  border: '0 solid transparent',
  'border-radius': '0',
  background: 'none',
  'box-shadow': 'none',
  'line-height': '1.2',
  'image-rendering': 'pixelated',
};
const SHARED_FACE: Declarations = { 'align-items': 'center', border: '0', 'border-radius': '0', background: 'none' };
const HIDDEN: Declarations = { display: 'none' };
const SHARED_POINTER: Declarations = { border: '0', rotate: 'none', translate: '-50%' };
const SHARED_SYMBOL: Declarations = { position: 'absolute', content: '""' };

const writePixels = (...lengths: readonly number[]): string => lengths.map((length) => `${length}px`).join(' ');

const writeRule = (selector: string, declarations: Declarations): string =>
  `${selector}{${Object.entries(declarations)
    .map(([property, value]) => `${property}:${value}`)
    .join(';')}}`;

const select = ({ id }: BubbleStyle): string => `[data-bubble="${id}"]`;

const listSelectors = (styles: readonly BubbleStyle[]): string => `:is(${styles.map(select).join()})`;

const findSymbol = ({ emblem, icon }: BubbleStyle): BubbleImage | undefined => icon ?? emblem;

const hasPointer = ({ isAnonymous, pointer }: BubbleStyle): boolean => pointer !== undefined && !isAnonymous;

const hasFace = ({ icon, isAnonymous, measures }: BubbleStyle): boolean =>
  !isAnonymous && !icon && measures('faceXY').length > 0;

const describeArt = ({ base, id, measures }: BubbleStyle): Declarations => {
  const [left = 0, top = 0] = measures('9sliceXY');
  const [middleWidth = 1, middleHeight = 1] = measures('9sliceWH');
  const slices = [top, base.width - left - middleWidth, base.height - top - middleHeight, left];
  return {
    'min-inline-size': writePixels(base.width),
    'min-block-size': writePixels(base.height),
    'border-image': `url(${id}-base.png) ${slices.join(' ')} fill/${writePixels(...slices)}`,
  };
};

const describeText = ({ measures, textColor }: BubbleStyle): Declarations => {
  const [left = 0, top = 0, right = 0, bottom = 0] = measures('textFieldMargins');
  const [fontSize = 0] = measures('fontSize');
  return {
    padding: writePixels(top + TEXT_INSET, right - TEXT_INSET, bottom - TEXT_OUTSET, left + TEXT_INSET),
    color: textColor,
    'font-size': `calc(${fontSize / PIXELS_PER_REM}rem*var(--text-scale))`,
  };
};

const describeFace = ({ measures }: BubbleStyle): Declarations => {
  const [x = 0, y = 0] = measures('faceXY');
  return { 'inline-size': writePixels(x * 2), 'block-size': writePixels(y * 2) };
};

const describePointer = ({ base, id, measures, pointer }: BubbleStyle): Declarations => {
  const [top = base.height] = measures('pointerY');
  return {
    'inset-block-start': `calc(100% - ${writePixels(base.height - top)})`,
    'inline-size': writePixels(pointer?.width ?? 0),
    'block-size': writePixels(pointer?.height ?? 0),
    background: `url(${id}-pointer.png)`,
  };
};

const describeSymbol = (style: BubbleStyle): Declarations => {
  const { height, width } = findSymbol(style) ?? { height: 0, width: 0 };
  const [x = 0, y = 0] = style.icon ? style.measures('faceXY') : [width / 2, height / 2];
  return {
    'inset-block-start': style.isNotice
      ? `calc(50% - ${writePixels(height / 2)})`
      : writePixels(Math.trunc(y - height / 2)),
    'inset-inline-start': writePixels(Math.trunc(x - width / 2)),
    'inline-size': writePixels(width),
    'block-size': writePixels(height),
    background: `url(${style.id}-symbol.png)`,
  };
};

export const writeBubbleRules = (styles: readonly BubbleStyle[]): string => {
  const facedStyles = styles.filter(hasFace);
  const pointedStyles = styles.filter(hasPointer);
  const symbolStyles = styles.filter(findSymbol);
  return [
    writeRule(listSelectors(styles), SHARED_BUBBLE),
    writeRule(`${listSelectors(pointedStyles)}::after`, SHARED_POINTER),
    writeRule(`${listSelectors(styles.filter((style) => !hasPointer(style)))}::after`, HIDDEN),
    writeRule(`${listSelectors(facedStyles)} [data-face]`, SHARED_FACE),
    writeRule(`${listSelectors(styles.filter((style) => !hasFace(style)))} [data-face]`, HIDDEN),
    writeRule(`${listSelectors(styles.filter(({ isAnonymous }) => isAnonymous))} [data-name]`, HIDDEN),
    writeRule(`${listSelectors(symbolStyles)}::before`, SHARED_SYMBOL),
    ...styles.map((style) => writeRule(select(style), { ...describeArt(style), ...describeText(style) })),
    ...facedStyles.map((style) => writeRule(`${select(style)} [data-face]`, describeFace(style))),
    ...pointedStyles.map((style) => writeRule(`${select(style)}::after`, describePointer(style))),
    ...symbolStyles.map((style) => writeRule(`${select(style)}::before`, describeSymbol(style))),
  ].join('\n');
};
