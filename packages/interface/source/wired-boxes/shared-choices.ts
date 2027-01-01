import type { AmountRow } from '../wired-fields/amount-row.ts';
import { type FieldText, ownWords } from '../wired-fields/field-text.ts';
import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import { STACK_HOLDER } from '../wired-fields/holder-choice.tsx';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { check, checks, radioRows, radios, titled } from '../wired-fields/plain-fields.tsx';
import { section } from '../wired-fields/section.tsx';
import { slider, sliderOf } from '../wired-fields/number-fields.tsx';
import { usesVariable } from '../wired-fields/variable-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { describeWith } from './wired-description.ts';

export const LONGEST_NAME = 32;
export const LONGEST_VARIABLE_NAME = 40;

export const TARGET_HOLDERS: readonly number[] = [FURNITURE_HOLDER, PLAYER_HOLDER];
export const RUN_HOLDERS: readonly number[] = [...TARGET_HOLDERS, STACK_HOLDER];
export const EVERY_HOLDER: readonly number[] = [...TARGET_HOLDERS, ROOM_HOLDER, STACK_HOLDER];

export const REFERENCE_TITLE = 'wiredfurni.params.sources.merged.title.variables_reference';

export const referTo = (row: Omit<AmountRow, 'title'> & { readonly title?: FieldText }): AmountRow => ({
  title: REFERENCE_TITLE,
  holders: EVERY_HOLDER,
  isUsed: usesVariable(row),
  ...row,
});

export const AVATAR_KINDS = titled([1, 2, 4], (value) => `wiredfurni.params.usertype.${value}`);
export const TEAMS = titled([1, 2, 3, 4], (value) => `wiredfurni.params.team.${value}`);
export const ANY_TEAM: readonly FieldOption[] = [
  { value: 0, title: 'wiredfurni.params.team.any', isWholeRow: true },
  ...TEAMS,
];
export const OWN_TEAM: readonly FieldOption[] = [
  { value: 0, title: 'wiredfurni.params.team.triggerer', isWholeRow: true },
  ...TEAMS,
];

export const DIRECTIONS: readonly FieldOption[] = [
  '↗ Up right',
  '→ Right',
  '↘ Down right',
  '↓ Down',
  '↙ Down left',
  '← Left',
  '↖ Up left',
  '↑ Up',
].map((title, value) => ({ value, title: ownWords(title), icon: `move-${value}` }));

export const ALTITUDE = { least: 0, most: 8000, scale: 0.01 };
export const LONGEST_EFFECT = 60_000;
export const SHORTEST_EFFECT = 1000;

export const SNAPSHOT = describeWith(
  { link: 'snapshot' },
  checks('wiredfurni.params.conditions', [
    check(0, 'wiredfurni.params.condition.state'),
    check(1, 'wiredfurni.params.condition.direction'),
    check(2, 'wiredfurni.params.condition.position'),
    check(3, 'wiredfurni.params.condition.altitude'),
  ]),
);

const COMPARISONS = titled([0, 1, 2], (value) => `wiredfurni.params.comparison.${value}`);

const SIGNS = ['<', '=', '>', '≤', '≠', '≥'];
const SIGN_ORDER = [2, 5, 1, 3, 0, 4];
const COMPARISON_SIGNS: readonly FieldOption[] = SIGN_ORDER.map((value) => ({
  value,
  title: ownWords(SIGNS[value] ?? ''),
}));

export const compare = (at: number): WiredField => radios('wiredfurni.params.comparison_selection', at, COMPARISONS);
export const compareSigns = (at: number): WiredField =>
  section('wiredfurni.params.comparison_selection', [radioRows(at, COMPARISON_SIGNS, 6)]);

export const BUBBLE_WIDTHS = titled([-1, 0, 1, 2], (value) => `wiredfurni.params.show_message.bubble_width.${value}`);

const MOST_MINUTES = 99;
const MOST_HALF_SECONDS = 119;

interface ClockTitles {
  readonly minutes: FieldText;
  readonly seconds: FieldText;
}

export const ELAPSED: ClockTitles = {
  minutes: 'wiredfurni.params.clock_minutes_elapsed',
  seconds: 'wiredfurni.params.clock_seconds_elapsed',
};
export const EXACT: ClockTitles = {
  minutes: 'wiredfurni.params.clock_minutes',
  seconds: 'wiredfurni.params.clock_seconds',
};

export const clockTime = (at: number, titles: ClockTitles): readonly WiredField[] => [
  slider(titles.minutes, at + 1, { least: 0, most: MOST_MINUTES, name: 'minutes' }),
  sliderOf(
    titles.seconds,
    { least: 0, most: MOST_HALF_SECONDS, scale: 0.5, name: 'seconds' },
    {
      read: (form) => form.readNumber(at) * 2 + form.readNumber(at + 2),
      write: (form, halves) => {
        form.writeNumber(at, Math.floor(halves / 2));
        form.writeNumber(at + 2, halves % 2);
      },
    },
  ),
];

export const CARRIED_ITEMS = [0, 2, 5, 7, 8, 9, 10, 27];
