import type { BubbleImage, BubbleStyle } from './read-bubble-styles.ts';
import { readPng } from './read-png.ts';
import { type Declarations, listSelectors, select, writePixels, writeRule } from './style-rules.ts';
import { traceOutline } from './trace-outline.ts';
import { writeWordRules } from './write-word-rules.ts';

const PIXELS_PER_REM = 16;
const TEXT_INSET = 2;
const TEXT_OUTSET = 3;
const FACE_SINK = 10;
const STACKING_OVERLAP = 10;
const LINE_OVERLAP = 8;
const PLAIN_LIFT = 2;
const LINE_HEIGHT = 1.2;
const LINES_BEFORE_TALL = 1.5;
const EMBLEM_SHIFT = 10;
const SHARED_BUBBLE: Declarations = {
  isolation: 'isolate',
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
const SHARED_POINTER: Declarations = { border: '0', rotate: 'none', translate: 'none' };
const ANONYMOUS_BUBBLE: Declarations = { 'font-style': 'normal', '-webkit-text-fill-color': 'currentcolor' };
const SHARED_SYMBOL: Declarations = { position: 'absolute', content: '""' };

const AUDIENCE_MARK: Declarations = {
  inset: '-2px auto auto -3px',
  'inline-size': '9px',
  'block-size': '9px',
  border: '0',
  'border-radius': '0',
  background: 'url(audience.png) var(--audience-color)',
  'background-blend-mode': 'multiply',
  mask: 'url(audience.png)',
};
const AUDIENCE_SHINE: Declarations = {
  position: 'absolute',
  inset: '0',
  background: 'url(audience_shine.png)',
  'mix-blend-mode': 'plus-lighter',
  content: '""',
};

const findSymbol = ({ emblem, icon }: BubbleStyle): BubbleImage | undefined => icon ?? emblem;

const hasPointer = ({ isAnonymous, pointer }: BubbleStyle): boolean => pointer !== undefined && !isAnonymous;

const hasFace = ({ icon, isAnonymous, measures }: BubbleStyle): boolean =>
  !isAnonymous && !icon && measures('faceXY').length > 0;

const describeStacking = ({ base, isAnonymous, measures, pointer }: BubbleStyle): Declarations => {
  const [left = 0, top = 0, width = 0, height = 0] = measures('overlapRect');
  const [pointerTop = base.height] = measures('pointerY');
  const tail = isAnonymous || !pointer ? 0 : Math.max(0, pointer.height - base.height + pointerTop);
  return {
    '--stacking': [left, top, left + width, top + height + STACKING_OVERLAP - tail].join(' '),
    '--line-spacing': writePixels(-top - PLAIN_LIFT, tail - LINE_OVERLAP + PLAIN_LIFT),
  };
};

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
  const [start, end] = measures('pointerXMargins');
  return {
    ...(start !== undefined &&
      end !== undefined && {
        'inset-inline-start': `clamp(${start}px,var(--pointer,0px),100% - ${end}px)`,
      }),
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

const describeTallEmblem = ({ base, id, measures }: BubbleStyle): Declarations => {
  const [, top = 0, , bottom = 0] = measures('textFieldMargins');
  const [fontSize = 0] = measures('fontSize');
  const lineShift = Math.round(fontSize * LINE_HEIGHT * LINES_BEFORE_TALL * EMBLEM_SHIFT);
  const restShift = (base.height - top - bottom) * EMBLEM_SHIFT;
  return {
    'block-size': 'auto',
    'inset-block-end': '0',
    background: `url(${id}-symbol.png) 0 min(0px,${lineShift}px*var(--text-scale) - ${restShift}px - ${EMBLEM_SHIFT * 100}%) no-repeat,url(${id}-tall.png) no-repeat`,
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
    writeRule(listSelectors(styles.filter(({ isAnonymous }) => isAnonymous)), ANONYMOUS_BUBBLE),
    writeRule(`${listSelectors(styles)} [data-audience]`, AUDIENCE_MARK),
    writeRule('[data-audience]::after', AUDIENCE_SHINE),
    ...writeWordRules(styles),
    ...styles.map((style) => writeRule(`[data-bubble-preview="${style.id}"]`, describePreview(style))),
    ...styles.map((style) =>
      writeRule(select(style), { ...describeArt(style), ...describeText(style), ...describeStacking(style) }),
    ),
    ...facedStyles.map((style) => writeRule(`${select(style)} [data-face]`, describeFace(style))),
    ...tintedStyles.flatMap((style) => [
      writeRule(`${select(style)} [data-face]`, TINTED_FACE),
      writeRule(`${select(style)} [data-face]::before,${select(style)} [data-face]::after`, SHARED_TINT),
      writeRule(`${select(style)} [data-face]::before`, describeTintArt(style)),
      writeRule(`${select(style)} [data-face]::after`, describeTint(style)),
    ]),
    ...pointedStyles.map((style) => writeRule(`${select(style)}::after`, describePointer(style))),
    ...symbolStyles.map((style) => writeRule(`${select(style)}::before`, describeSymbol(style))),
    ...styles
      .filter(({ tallEmblem }) => tallEmblem)
      .map((style) => writeRule(`${select(style)}::before`, describeTallEmblem(style))),
  ].join('\n');
};
