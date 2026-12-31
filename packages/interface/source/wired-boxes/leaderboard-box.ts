import { ownWords } from '../wired-fields/field-text.ts';
import { note } from '../wired-fields/note.tsx';
import { PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import { namedNumber, number, type NumberRange } from '../wired-fields/number-fields.tsx';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import {
  check,
  checks,
  fixedSelect,
  type LinkedChoice,
  linkedRadios,
  linkedSelect,
  named,
  select,
} from '../wired-fields/plain-fields.tsx';
import { row, section, shownWhen, when } from '../wired-fields/section.tsx';
import { namedText, textBox } from '../wired-fields/text-fields.tsx';
import { variableSelect } from '../wired-fields/variable-fields.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { describeWith } from './wired-description.ts';

const COUNT = 1;
const TYPES = 2;
const WIDTHS = 14;
const UNUSED = -1;
const COLUMN_TYPES = [
  { value: 1, title: 'wiredfurni.params.variable_leaderboard.column.value' },
  { value: 5, title: 'wiredfurni.params.variable_leaderboard.column.text_connection' },
  { value: 2, title: 'wiredfurni.params.variable_leaderboard.column.last_update' },
  { value: 3, title: 'wiredfurni.params.variable_leaderboard.column.creation' },
  { value: 4, title: 'wiredfurni.params.variable_leaderboard.column.level' },
] as const;
const TYPES_WITH_ADDON: ReadonlySet<number> = new Set([4, 5]);
const PLAYER_COLUMN = [{ value: 0, title: 'wiredfurni.params.variable_leaderboard.column.username' }] as const;
const COLUMN_WIDTHS = [
  { value: 0, title: 'wiredfurni.params.variable_leaderboard.column_width.small' },
  { value: 1, title: 'wiredfurni.params.variable_leaderboard.column_width.medium' },
  { value: 2, title: 'wiredfurni.params.variable_leaderboard.column_width.large' },
  { value: 3, title: 'wiredfurni.params.variable_leaderboard.column_width.xl' },
] as const;
const COLUMNS = [0, 1, 2, 3];
const MOST_NAMES = 10;
const FIRST_NAME = 7;
const NAME_COUNT = 9;
const LONGEST_LITERAL = 20;
const LONGEST_SHOWN_NAME = 22;
const PAGE_LENGTHS = [10, 15, 20].map((length, value) => ({ value, title: ownWords(`${length}`) }));
const SORTINGS: readonly FieldOption[] = [
  { value: 0, title: 'wiredfurni.params.variable_leaderboard.sort.highest_value' },
  { value: 1, title: 'wiredfurni.params.variable_leaderboard.sort.lowest_value' },
  { value: 2, title: 'wiredfurni.params.variable_leaderboard.sort.oldest_creation' },
  { value: 3, title: 'wiredfurni.params.variable_leaderboard.sort.latest_creation' },
  { value: 4, title: 'wiredfurni.params.variable_leaderboard.sort.oldest_update' },
  { value: 5, title: 'wiredfurni.params.variable_leaderboard.sort.latest_update' },
];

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
  title: ownWords(`${column + 1}`),
  follow: (numbers) => setColumnCount(numbers, column + 1),
}));

const listCountsFrom = (first: number): readonly number[] =>
  Array.from({ length: MOST_NAMES - first }, (_unused, position) => first + position + 1);

const column = (position: number): WiredField =>
  when(
    COUNT,
    COLUMNS.slice(position).map((last) => last + 1),
    [
      row(
        position === 0
          ? fixedSelect('wiredfurni.params.variable_leaderboard.column.username', PLAYER_COLUMN)
          : select(TYPES + position, 'wiredfurni.params.variable_leaderboard.section.columns', COLUMN_TYPES),
        textBox('wiredfurni.params.variable_leaderboard.column_name', {
          longest: 12,
          part: 2 + position,
          placeholder: 'wiredfurni.params.variable_leaderboard.column_name',
        }),
        select(WIDTHS + position, 'wiredfurni.params.variablefx.visualization.width', COLUMN_WIDTHS),
      ),
    ],
  );

const hasAddonColumn = (form: WiredForm): boolean =>
  COLUMNS.slice(1, form.readNumber(COUNT)).some((position) => TYPES_WITH_ADDON.has(form.readNumber(TYPES + position)));

const shownName = (position: number): WiredField =>
  when(NAME_COUNT, listCountsFrom(position), [
    variableSelect({ slot: 2 + position, holder: PLAYER_HOLDER }),
    namedText(ownWords('Shown as:'), { longest: LONGEST_SHOWN_NAME, part: FIRST_NAME + position }),
  ]);

const comparison = linkedRadios('wiredfurni.params.variable_leaderboard.filter.operand', 8, [
  {
    value: 0,
    title: 'wiredfurni.params.variables.reference_value.set_value',
    follow: (numbers) => numbers,
    beside: [textBox('wiredfurni.params.variables.reference_value.set_value', { longest: LONGEST_LITERAL, part: 6 })],
  },
  {
    value: 1,
    title: 'wiredfurni.params.variables.reference_value.from_variable',
    follow: (numbers) => numbers,
    below: [variableSelect({ slot: 1, holder: ROOM_HOLDER, need: 'hasValue' })],
  },
]);

const place = (at: number, name: string, range: NumberRange): WiredField => number(at, ownWords(name), range);

const TILE = { least: 0, most: 1000 };

export const LEADERBOARD = describeWith(
  { width: 1.35 },
  section('wiredfurni.params.variable_leaderboard.section.general', [
    namedText('wiredfurni.params.variable_leaderboard.title', { longest: 50 }),
    namedText('wiredfurni.params.variable_leaderboard.description', { longest: 80, part: 1 }),
    named(
      'wiredfurni.params.variable_leaderboard.section.sorting',
      select(0, 'wiredfurni.params.variable_leaderboard.section.sorting', SORTINGS),
    ),
    named(
      'wiredfurni.params.variable_leaderboard.entries_per_page',
      select(18, 'wiredfurni.params.variable_leaderboard.entries_per_page', PAGE_LENGTHS),
    ),
  ]),
  section('wiredfurni.params.variable_leaderboard.section.columns', [
    named(
      'wiredfurni.params.variable_leaderboard.columns.count',
      linkedSelect(COUNT, 'wiredfurni.params.variable_leaderboard.columns.count', COLUMN_COUNTS),
    ),
    ...COLUMNS.map(column),
    shownWhen(hasAddonColumn, [note('wiredfurni.params.variable_leaderboard.column_type_info')]),
  ]),
  section(
    'wiredfurni.params.variable_leaderboard.section.multi_variable',
    [
      note('wiredfurni.params.variable_leaderboard.multi_variable_info'),
      namedNumber(NAME_COUNT, ownWords('Number of variables:'), { least: 0, most: MOST_NAMES }),
      ...Array.from({ length: MOST_NAMES }, (_unused, position) => shownName(position)),
    ],
    'folded',
  ),
  checks(
    'wiredfurni.params.variable_leaderboard.section.filter',
    [
      check(6, 'wiredfurni.params.variable_leaderboard.filter.enabled', {
        below: [
          variableSelect({ slot: 0, holder: PLAYER_HOLDER }),
          check(7, 'wiredfurni.params.variable_leaderboard.filter.compare', { below: [comparison] }),
        ],
      }),
    ],
    'folded',
  ),
  section('wiredfurni.params.variable_leaderboard.section.location', [
    named('wiredfurni.params.variable_leaderboard.location.tile', row(place(10, 'X', TILE), place(11, 'Y', TILE))),
    named(
      'wiredfurni.params.variable_leaderboard.location.offset',
      row(place(12, 'X offset', { least: -32, most: 32 }), place(13, 'Altitude', { least: -100_000, most: 100_000 })),
    ),
  ]),
);
