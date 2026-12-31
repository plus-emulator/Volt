import type { BubbleImage, BubbleStyle } from './read-bubble-styles.ts';
import { readPng } from './read-png.ts';
import { traceOutline } from './trace-outline.ts';

const PIXELS_PER_REM = 16;
const TEXT_INSET = 2;
const TEXT_OUTSET = 3;
const FACE_SINK = 10;

type Declarations = Readonly<Record<string, string>>;

const SHARED_BUBBLE: Declarations = {
  border: '0 solid transparent',
  'border-radius': '0',
  background: 'none',
  'box-shadow': 'none',
  'line-height': 'round(1.2em,1px)',
  'image-rendering': 'pixelated',
};
const SHARED_FACE: Declarations = {
  display: 'grid',
  'align-content': 'start',
  'justify-items': 'center',
  border: '0',
  'border-radius': '0',
  background: 'none',
};
const HIDDEN: Declarations = { display: 'none' };
const TINTED_FACE: Declarations = { overflow: 'visible' };
const SHARED_TINT: Declarations = {
  position: 'absolute',
  'z-index': '-1',
  'inset-block': '0',
  'inset-inline-start': '0',
  content: '""',
};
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
    padding: writePixels(top + TEXT_INSET, right, bottom - TEXT_OUTSET, left + TEXT_INSET),
    color: textColor,
    'font-size': `calc(${fontSize / PIXELS_PER_REM}rem*var(--text-scale))`,
  };
};

const describeFace = ({ base, measures }: BubbleStyle): Declarations => {
  const [x = 0, y = 0] = measures('faceXY');
  const canSink = base.height <= y * 2;
  return {
    'inline-size': writePixels(x * 2),
    'grid-template-rows': `minmax(0,${writePixels(canSink ? y * 2 + FACE_SINK : y * 2)})`,
    'align-items': canSink ? 'end' : 'center',
  };
};

const describePreview = ({ id, preview }: BubbleStyle): Declarations => ({
  'inline-size': writePixels(preview.width),
  'block-size': writePixels(preview.height),
  background: `url(${id}-preview.png)`,
});

const describePointer = ({ base, id, measures, pointer }: BubbleStyle): Declarations => {
  const [top = base.height] = measures('pointerY');
  return {
    'inset-block-start': `calc(100% - ${writePixels(base.height - top)})`,
    'inline-size': writePixels(pointer?.width ?? 0),
    'block-size': writePixels(pointer?.height ?? 0),
    background: `url(${id}-pointer.png)`,
  };
};

const describeTintArt = ({ base, id, measures, tint }: BubbleStyle): Declarations => {
  const [, top = 0] = measures('9sliceXY');
  const [, middleHeight = 1] = measures('9sliceWH');
  const bottom = base.height - top - middleHeight;
  return {
    'inline-size': writePixels(tint?.width ?? 0),
    border: '0 solid transparent',
    'border-image': `url(${id}-tint.png) ${top} 0 ${bottom} fill/${writePixels(top, 0, bottom)}`,
    'mix-blend-mode': 'darken',
  };
};

const describeTint = ({ base, measures, tint }: BubbleStyle): Declarations => {
  const [, top = 0] = measures('9sliceXY');
  const corners = tint ? traceOutline(readPng(tint.content)) : [];
  const outline = corners.map(([column, row]) =>
    row > top ? `${column}px calc(100% - ${base.height - row}px)` : writePixels(column, row),
  );
  return {
    'inline-size': writePixels(tint?.width ?? 0),
    background: 'var(--shirt-color)',
    'clip-path': `polygon(${outline.join()})`,
    'mix-blend-mode': 'multiply',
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
  const tintedStyles = styles.filter(({ tint }) => tint);
  const symbolStyles = styles.filter(findSymbol);
  return [
    writeRule(listSelectors(styles), SHARED_BUBBLE),
    writeRule(`${listSelectors(pointedStyles)}::after`, SHARED_POINTER),
    writeRule(`${listSelectors(styles.filter((style) => !hasPointer(style)))}::after`, HIDDEN),
    writeRule(`${listSelectors(facedStyles)} [data-face]`, SHARED_FACE),
    writeRule(`${listSelectors(styles.filter((style) => !hasFace(style)))} [data-face]`, HIDDEN),
    writeRule(`${listSelectors(styles.filter(({ isAnonymous }) => isAnonymous))} [data-name]`, HIDDEN),
    writeRule(`${listSelectors(styles.filter(({ isNotice }) => isNotice))} [data-ignore]`, HIDDEN),
    writeRule(`${listSelectors(symbolStyles)}::before`, SHARED_SYMBOL),
    ...styles.map((style) => writeRule(`[data-bubble-preview="${style.id}"]`, describePreview(style))),
    ...styles.map((style) => writeRule(select(style), { ...describeArt(style), ...describeText(style) })),
    ...facedStyles.map((style) => writeRule(`${select(style)} [data-face]`, describeFace(style))),
    ...tintedStyles.flatMap((style) => [
      writeRule(`${select(style)} [data-face]`, TINTED_FACE),
      writeRule(`${select(style)} [data-face]::before,${select(style)} [data-face]::after`, SHARED_TINT),
      writeRule(`${select(style)} [data-face]::before`, describeTintArt(style)),
      writeRule(`${select(style)} [data-face]::after`, describeTint(style)),
    ]),
    ...pointedStyles.map((style) => writeRule(`${select(style)}::after`, describePointer(style))),
    ...symbolStyles.map((style) => writeRule(`${select(style)}::before`, describeSymbol(style))),
  ].join('\n');
};
