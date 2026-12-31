import { levelPreview } from '../wired-fields/level-preview.tsx';
import { note, usage } from '../wired-fields/note.tsx';
import { namedNumber } from '../wired-fields/number-fields.tsx';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { bitRows, check, checks, linkedRows, menu, titled } from '../wired-fields/plain-fields.tsx';
import { section, when } from '../wired-fields/section.tsx';
import { shareButton } from '../wired-fields/special-fields.tsx';
import { longText, longTextBox, nameTag } from '../wired-fields/text-fields.tsx';
import { LEADERBOARD } from './leaderboard-box.ts';
import { PICTURE_BOXES } from './picture-boxes.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const LONGEST_TEXTS = 1000;
const HIGHEST_LEVEL = 10_000;
const POINTS = { least: 1, most: 100_000, width: 43 };

const tagged = (parts: readonly FieldOption[], names: readonly string[]): readonly FieldOption[] =>
  parts.map((part, position) => ({ ...part, beside: [nameTag(names[position] ?? '')] }));

const LEVEL_PARTS = tagged(
  titled([0, 1, 2, 3, 4, 5, 6, 7], (part) => `wiredfurni.params.levelup.subvariable.${part}`),
  [
    'current_level',
    'current_xp',
    'progress',
    'progress_percentage',
    'xp_required',
    'xp_remaining',
    'is_maxed',
    'max_level',
  ],
);

const TIME_PARTS = tagged(
  titled([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], (part) => `wiredfurni.params.time_util.subvariable.${part}`),
  [
    'milliseconds_of_seconds',
    'seconds_of_minute',
    'minute_of_hour',
    'hour_of_day',
    'day_of_week',
    'day_of_month',
    'day_of_year',
    'week_of_year',
    'month_of_year',
    'year',
  ],
);

const LONG_TIME_PARTS = tagged(
  titled([20, 21, 22, 23, 24, 25, 26], (part) => `wiredfurni.params.time_util.subvariable.${part}`),
  ['millisecond', 'second', 'minute', 'hour', 'day', 'week', 'month'],
);

const maxLevel = (at: number) =>
  namedNumber(at, 'wiredfurni.params.levelup.max_level', { least: 2, most: HIGHEST_LEVEL, width: 28 });

const progression = section(
  'wiredfurni.params.levelup.mode',
  [
    linkedRows(1, [
      {
        value: 1,
        title: 'wiredfurni.params.levelup.mode.1',
        follow: ([parts = 0]) => [parts, 1, 100, 50],
        below: [when(1, [1], [namedNumber(2, 'wiredfurni.params.levelup.step_size', POINTS), maxLevel(3)])],
      },
      {
        value: 2,
        title: 'wiredfurni.params.levelup.mode.2',
        follow: ([parts = 0]) => [parts, 2, 100, 20, 50],
        below: [
          when(
            1,
            [2],
            [
              namedNumber(2, 'wiredfurni.params.levelup.first_level_xp', POINTS),
              namedNumber(3, 'wiredfurni.params.levelup.increase_factor', POINTS),
              maxLevel(4),
            ],
          ),
        ],
      },
      {
        value: 0,
        title: 'wiredfurni.params.levelup.mode.0',
        follow: ([parts = 0]) => [parts, 0],
        below: [
          longTextBox('wiredfurni.params.levelup.mode.0', {
            longest: LONGEST_TEXTS,
            height: 60,
            hint: 'wiredfurni.params.levelup.interpolation_placeholder',
          }),
        ],
      },
    ]),
  ],
  'expanded',
);

const sharedKinds = checks('wiredfurni.params.variables.addon_sharing.categories', [
  check(0, 'wiredfurni.params.variables.addon_sharing.text_connectors'),
  check(1, 'wiredfurni.params.variables.addon_sharing.subvariable_creators'),
  check(2, 'wiredfurni.params.variables.addon_sharing.variable_fx'),
]);

export const VARIABLE_ADDON_BOXES: WiredDescriptions = {
  ...PICTURE_BOXES,
  1000: describe(
    longText('wiredfurni.params.variables.connect_text.title', {
      longest: LONGEST_TEXTS,
      height: 100,
      hint: 'wiredfurni.params.variables.connect_text.caption',
    }),
  ),
  1001: describe(
    progression,
    levelPreview,
    section('wiredfurni.params.create_subvariables', [bitRows(0, LEVEL_PARTS)], 'expanded'),
  ),
  1002: describe(
    menu(
      'wiredfurni.params.choose_type',
      1,
      titled([0, 1, 2], (value) => `wiredfurni.params.time_util.mode.${value}`),
    ),
    section('wiredfurni.params.create_subvariables', [bitRows(0, TIME_PARTS)], 'expanded'),
    section(
      'wiredfurni.params.create_subvariables.advanced',
      [note('wiredfurni.params.time_util.advanced_info'), bitRows(0, LONG_TIME_PARTS)],
      'folded',
    ),
  ),
  1003: describe(usage('wiredfurni.params.variables.addon_share.usage_info'), sharedKinds, shareButton),
  1004: describe(usage('wiredfurni.params.variables.addon_import.usage_info'), sharedKinds),
  1005: LEADERBOARD,
};
