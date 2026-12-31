import { ownWords } from '../wired-fields/field-text.ts';
import { PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import { number, type NumberRange } from '../wired-fields/number-fields.tsx';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { check, checks, type FormOptions, linkedRadios, named, select } from '../wired-fields/plain-fields.tsx';
import { row, section } from '../wired-fields/section.tsx';
import { namedText, textBox } from '../wired-fields/text-fields.tsx';
import { variableSelect } from '../wired-fields/variable-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { hasLeaderboardValue, leaderboardColumns } from './leaderboard-columns.ts';
import { leaderboardNames } from './leaderboard-names.tsx';
import { leaderboardState } from './leaderboard-state.tsx';
import { describeWith } from './wired-description.ts';

const LONGEST_LITERAL = 20;
const PAGE_LENGTHS = [10, 15, 20].map((length, value) => ({ value, title: ownWords(`${length}`) }));
const SORTINGS: readonly FieldOption[] = [
  { value: 0, title: 'wiredfurni.params.variable_leaderboard.sort.highest_value' },
  { value: 1, title: 'wiredfurni.params.variable_leaderboard.sort.lowest_value' },
  { value: 2, title: 'wiredfurni.params.variable_leaderboard.sort.oldest_creation' },
  { value: 3, title: 'wiredfurni.params.variable_leaderboard.sort.latest_creation' },
  { value: 4, title: 'wiredfurni.params.variable_leaderboard.sort.oldest_update' },
  { value: 5, title: 'wiredfurni.params.variable_leaderboard.sort.latest_update' },
];
const VALUE_SORTINGS: ReadonlySet<number> = new Set([0, 1]);

const listSortings: FormOptions<number> = (form) =>
  SORTINGS.filter(
    ({ value }) => hasLeaderboardValue(form) || !VALUE_SORTINGS.has(value) || value === form.readNumber(0),
  );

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

const place = (at: number, name: string, range: NumberRange): WiredField =>
  number(at, ownWords(name), { ...range, width: 40 });

const TILE = { least: 0, most: 1000 };

export const LEADERBOARD = describeWith(
  { width: 1.35 },
  leaderboardState,
  section('wiredfurni.params.variable_leaderboard.section.general', [
    namedText('wiredfurni.params.variable_leaderboard.title', { longest: 50 }),
    namedText('wiredfurni.params.variable_leaderboard.description', { longest: 80, part: 1 }),
    named(
      'wiredfurni.params.variable_leaderboard.section.sorting',
      select(0, 'wiredfurni.params.variable_leaderboard.section.sorting', listSortings),
    ),
    named(
      'wiredfurni.params.variable_leaderboard.entries_per_page',
      select(18, 'wiredfurni.params.variable_leaderboard.entries_per_page', PAGE_LENGTHS),
    ),
  ]),
  leaderboardColumns,
  leaderboardNames,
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
