import { PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import {
  choice,
  group,
  type LinkedChoice,
  linkedChoice,
  listOptions,
  number,
  when,
} from '../wired-fields/plain-fields.tsx';
import { longText, text } from '../wired-fields/text-fields.tsx';
import { variable } from '../wired-fields/variable-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { describe } from './wired-description.ts';

const COUNT = 1;
const TYPES = 2;
const WIDTHS = 14;
const UNUSED = -1;
const COLUMN_TYPES = listOptions(['Value', 'Last change', 'Creation', 'Level', 'Text of the value'], 1);
const COLUMN_WIDTHS = listOptions(['Small', 'Medium', 'Large', 'Extra large']);
const COLUMNS = [0, 1, 2, 3];
const MOST_NAMES = 10;
const FIRST_NAME = 7;
const NAME_COUNT = 9;

const setColumnCount = (numbers: readonly number[], count: number): readonly number[] => {
  const types = numbers.slice(TYPES, TYPES + COLUMNS.length);
  const kept = types.slice(0, count).filter((type) => type !== UNUSED);
  const free = COLUMN_TYPES.map(({ value }) => value).filter((type) => !kept.includes(type));
  const used = [...kept, ...free].slice(0, count);
  return numbers.map((value, at) => {
    if (at === COUNT) return count;
    if (COLUMNS.includes(at - TYPES)) return used[at - TYPES] ?? UNUSED;
    return at - WIDTHS >= count && COLUMNS.includes(at - WIDTHS) ? 0 : value;
  });
};

const COLUMN_COUNTS: readonly LinkedChoice[] = COLUMNS.map((column) => ({
  value: column + 1,
  title: `${column + 1}`,
  follow: (numbers) => setColumnCount(numbers, column + 1),
}));

const listCountsFrom = (first: number): readonly number[] =>
  Array.from({ length: MOST_NAMES - first }, (_unused, position) => first + position + 1);

const column = (position: number): WiredField =>
  when(
    COUNT,
    COLUMNS.slice(position).map((last) => last + 1),
    [
      group(position === 0 ? 'Column with the player' : `Column ${position + 1}`, [
        ...(position === 0 ? [] : [choice(TYPES + position, 'Shows', COLUMN_TYPES)]),
        text('Title', {
          longest: 12,
          part: 2 + position,
          readHint: (readText) =>
            position === 0 ? '' : readText('wiredfurni.params.variable_leaderboard.column_name'),
        }),
        choice(WIDTHS + position, 'Width', COLUMN_WIDTHS),
      ]),
    ],
  );

const variableName = (position: number): WiredField =>
  when(NAME_COUNT, listCountsFrom(position), [
    variable(`Variable ${position + 1}`, { slot: 2 + position, holder: PLAYER_HOLDER }),
    text('Shown as', { longest: 40, part: FIRST_NAME + position }),
  ]);

export const LEADERBOARD = describe(
  'Leaderboard',
  text('Title', { longest: 50 }),
  longText('Description', { longest: 80, part: 1 }),
  choice(
    0,
    'Order',
    listOptions([
      'Highest value first',
      'Lowest value first',
      'Oldest first',
      'Newest first',
      'Longest unchanged first',
      'Last changed first',
    ]),
  ),
  choice(18, 'Players on a page', listOptions(['10', '15', '20'])),
  linkedChoice(COUNT, 'Columns', COLUMN_COUNTS),
  ...COLUMNS.map(column),
  group('Place', [
    number(10, 'Tile towards ↘', { least: 0, most: 1000 }),
    number(11, 'Tile towards ↙', { least: 0, most: 1000 }),
    number(12, 'Shift in pixels', { least: -32, most: 32 }),
    number(13, 'Height', { least: -100_000, most: 100_000 }),
  ]),
  group('Players', [
    linkedChoice(6, 'Show', [
      { value: 0, title: 'Everyone', follow: (numbers) => numbers.with(7, 0).with(8, 0) },
      { value: 1, title: 'Only players with a variable', follow: (numbers) => numbers },
    ]),
    when(
      6,
      [1],
      [
        variable('Variable', { slot: 0, holder: PLAYER_HOLDER }),
        linkedChoice(7, 'Its value', [
          { value: 0, title: 'Can be anything', follow: (numbers) => numbers.with(8, 0) },
          { value: 1, title: 'Must be equal to', follow: (numbers) => numbers },
        ]),
        when(
          7,
          [1],
          [
            choice(8, 'Compare with', listOptions(['A number', 'A variable of the room'])),
            when(8, [0], [text('Number', { longest: 20, part: 6 })]),
            when(8, [1], [variable('Variable of the room', { slot: 1, holder: ROOM_HOLDER, need: 'hasValue' })]),
          ],
        ),
      ],
    ),
  ]),
  group('Names of several variables', [
    number(NAME_COUNT, 'How many', { least: 0, most: MOST_NAMES }),
    ...Array.from({ length: MOST_NAMES }, (_unused, position) => variableName(position)),
  ]),
);
