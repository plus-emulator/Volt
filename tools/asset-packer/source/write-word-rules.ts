import type { BubbleStyle } from './read-bubble-styles.ts';
import { type Declarations, listSelectors, select, writeRule } from './style-rules.ts';

const HIGHEST_BUBBLE = 108;
const COLUMN_GAP = 8;
const WHITE = '#ffffff';
const MARKS: Readonly<Record<string, Declarations>> = {
  b: { 'font-weight': 'bold' },
  i: { 'font-style': 'italic' },
  u: { 'text-decoration': 'underline' },
};
const DARK_COLORS: Readonly<Record<string, string>> = {
  red: '#8b1919',
  orange: '#9c3b00',
  yellow: '#6f5b00',
  green: '#008000',
  cyan: '#007f7f',
  blue: '#004c99',
  purple: '#4c004c',
  pink: '#9c145b',
};
const LIGHT_COLORS: Readonly<Record<string, string>> = {
  red: '#ff8585',
  orange: '#ff9b55',
  yellow: '#ffe066',
  green: '#66d36a',
  cyan: '#4fdada',
  blue: '#6baeff',
  purple: '#c19aff',
  pink: '#ff85bf',
};

const SHARED_WORDS: Declarations = { display: 'block', 'white-space': 'pre-wrap' };
const SHARED_COLUMNS: Declarations = {
  display: 'grid',
  'grid-template-columns': 'repeat(var(--tabs),auto) minmax(0,1fr)',
  'column-gap': `round(${COLUMN_GAP}px*var(--text-scale),1px)`,
};
const SHARED_CELL: Declarations = { 'min-block-size': '1lh' };

const limitWords = (style: BubbleStyle): string => {
  const [, , , bottom = 0] = style.measures('textFieldMargins');
  return writeRule(`${select(style)} [data-words]`, {
    'overflow-y': 'clip',
    'max-block-size': `calc(${HIGHEST_BUBBLE}px*var(--text-scale) - ${bottom}px)`,
  });
};

const writeMarks = (selector: string, colors: Readonly<Record<string, string>>): readonly string[] =>
  Object.entries(colors).map(([mark, color]) => writeRule(`${selector} [data-mark~="${mark}"]`, { color }));

export const writeWordRules = (styles: readonly BubbleStyle[]): readonly string[] => {
  const choosableStyles = styles.filter(({ isChoosable }) => isChoosable);
  const whiteStyles = styles.filter(({ textColor }) => textColor === WHITE);
  return [
    writeRule('[data-bubble] [data-words]', SHARED_WORDS),
    writeRule('[data-bubble] [data-columns]', SHARED_COLUMNS),
    writeRule('[data-bubble] [data-cell]', SHARED_CELL),
    ...Object.entries(MARKS).map(([mark, look]) => writeRule(`[data-bubble] [data-mark~="${mark}"]`, look)),
    ...writeMarks('[data-bubble]', DARK_COLORS),
    ...writeMarks(listSelectors(whiteStyles), LIGHT_COLORS),
    writeRule(listSelectors(choosableStyles), { 'max-block-size': `calc(${HIGHEST_BUBBLE}px*var(--text-scale))` }),
    ...choosableStyles.map(limitWords),
  ];
};
