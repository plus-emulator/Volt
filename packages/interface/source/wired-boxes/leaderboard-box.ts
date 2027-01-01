import { ownWords } from '../wired-fields/field-text.ts';
import { RANKING_LENGTHS } from '@volt/world';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { type FormOptions, named, select } from '../wired-fields/plain-fields.tsx';
import { refusedWhen, section } from '../wired-fields/section.tsx';
import { namedText } from '../wired-fields/text-fields.tsx';
import { hasLeaderboardValue, leaderboardColumns, readColumns } from './leaderboard-columns.ts';
import { leaderboardDraft } from './leaderboard-draft.ts';
import { filterFaults, leaderboardFilter } from './leaderboard-filter.tsx';
import { leaderboardNames } from './leaderboard-names.tsx';
import { leaderboardPlace } from './leaderboard-place.tsx';
import { NUMBERS, PARTS } from './leaderboard-record.ts';
import { leaderboardState } from './leaderboard-state.tsx';
import { describeWith } from './wired-description.ts';

const SHORTEST_COLUMN_NAME = 2;
const PAGE_LENGTHS = RANKING_LENGTHS.map((length, value) => ({ value, title: ownWords(`${length}`) }));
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
    ({ value }) =>
      hasLeaderboardValue(form) || !VALUE_SORTINGS.has(value) || value === form.readNumber(NUMBERS.sorting),
  );

export const LEADERBOARD = describeWith(
  { width: 1.35 },
  leaderboardState,
  section('wiredfurni.params.variable_leaderboard.section.general', [
    namedText('wiredfurni.params.variable_leaderboard.title', { longest: 50, part: PARTS.title }),
    namedText('wiredfurni.params.variable_leaderboard.description', { longest: 80, part: PARTS.description }),
    named(
      'wiredfurni.params.variable_leaderboard.section.sorting',
      select(NUMBERS.sorting, 'wiredfurni.params.variable_leaderboard.section.sorting', listSortings),
    ),
    named(
      'wiredfurni.params.variable_leaderboard.entries_per_page',
      select(NUMBERS.pageLength, 'wiredfurni.params.variable_leaderboard.entries_per_page', PAGE_LENGTHS),
    ),
  ]),
  leaderboardColumns,
  leaderboardNames,
  leaderboardFilter,
  leaderboardPlace,
  leaderboardDraft,
  refusedWhen(({ box }) => !box.suggestions.leaderboard, 'wiredfurni.error.variable_leaderboard.missing_context'),
  refusedWhen((form) => form.readPart(PARTS.title) === '', 'wiredfurni.error.variable_leaderboard.title_required'),
  refusedWhen(
    (form) => readColumns(form).some(({ name }) => name.length < SHORTEST_COLUMN_NAME),
    'wiredfurni.error.variable_leaderboard.column_name_length',
  ),
  ...filterFaults,
);
