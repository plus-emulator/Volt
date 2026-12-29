import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import { LARGEST_INTEGER } from '../integer-limits.ts';
import {
  bits,
  check,
  choice,
  group,
  linkedChoice,
  listOptions,
  note,
  number,
  type Options,
  when,
} from '../wired-fields/plain-fields.tsx';
import { furniture, players, STACK_HOLDER } from '../wired-fields/source-fields.tsx';
import { manyDeletions, shareButton, webKey } from '../wired-fields/special-fields.tsx';
import { longText, text } from '../wired-fields/text-fields.tsx';
import { amount, variable } from '../wired-fields/variable-fields.tsx';
import { CONTEXT_MENU_ITEM } from './context-menu-box.ts';
import { LEADERBOARD } from './leaderboard-box.ts';
import { PROJECTILE } from './projectile-box.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const TIME_PARTS: Options<number> = [
  ...listOptions(
    [
      'Milliseconds of the second',
      'Second',
      'Minute',
      'Hour',
      'Day of the week',
      'Day of the month',
      'Day of the year',
      'Week of the year',
      'Month',
      'Year',
    ],
    1,
  ),
  ...listOptions(
    ['All milliseconds', 'All seconds', 'All minutes', 'All hours', 'All days', 'All weeks', 'All months'],
    20,
  ),
];

const LEVEL_PARTS = [
  'Level',
  'Points',
  'Points in this level',
  'Percent of this level',
  'Points for the next level',
  'Points still needed',
  'Whether it is the last level',
  'Last level',
];

const SORTINGS = listOptions([
  'Highest value first',
  'Lowest value first',
  'Oldest first',
  'Newest first',
  'Longest unchanged first',
  'Last changed first',
]);

const placeholder = text('Name of the placeholder', { longest: 40 });
const severalValues = [
  placeholder,
  choice(0, 'Show', listOptions(['One name', 'All names'])),
  when(0, [1], [text('Text between them', { longest: 16, part: 1 })]),
];

const amountAt = (at: number, most: number) => ({ optionAt: at, at: at + 1, furniture: 0, player: 0, least: 1, most });
const keepSome = amount('Keep at most', { ...amountAt(1, 1000), numberAt: 0, slot: 0 });
const keepSorted = (holder: number) => [
  variable('Sort by', { slot: 0, holder }),
  choice(1, 'Order', SORTINGS),
  amount('Keep at most', { ...amountAt(2, 1000), numberAt: 0, slot: 1 }),
];

const contractSide = (at: number, side: number) => [
  choice(at + 1, 'Kind', listOptions(['Credits', 'Furniture'])),
  amount('Amount', {
    optionAt: at + 2,
    numberAt: at + 3,
    at: at + 4,
    slot: side,
    furniture: 2 + side,
    player: side,
    least: 1,
  }),
  when(at + 1, [1], [furniture(side, 'Which kinds of furniture')]),
];

const sharedKinds = [check(0, 'Texts of values'), check(1, 'Parts of variables'), check(2, 'Pictures of variables')];

const level = number(4, 'Last level', { least: 2, most: 10_000 });

export const ADDON_BOXES: WiredDescriptions = {
  0: describe(
    'Choose how many conditions must be true',
    choice(0, 'The stack runs if', [
      ...listOptions(['All are true', 'At least one is true', 'Not all are true', 'None is true']),
      { value: -1, title: 'A number of them is true' },
    ]),
    when(
      0,
      [-1],
      [
        choice(1, 'The number is', listOptions(['Lower than', 'Equal to', 'Higher than'])),
        number(2, 'Number', { least: 0, most: 1000 }),
      ],
    ),
    furniture(0, 'Which conditions'),
  ),
  1: describe(
    'Run random actions',
    number(1, 'Number of actions', { least: 1, most: 100 }),
    number(0, 'Runs before an action may repeat', { least: 0, most: 100 }),
  ),
  2: describe('Run actions that did not run yet'),
  5: describe(
    'Limit the runs',
    number(0, 'Runs', { least: 1, most: 100 }),
    number(1, 'In seconds', { least: 1, most: 120, scale: 0.5 }),
  ),
  6: describe('Move without animation'),
  7: describe(
    'Physics of moving furniture',
    check(0, 'Furniture keeps its height'),
    check(1, 'It moves through furniture'),
    when(1, [1], [furniture(0, 'Through which furniture')]),
    check(2, 'It moves through avatars'),
    when(2, [1], [players(0, 'Through which avatars')]),
    check(3, 'Furniture blocks it'),
    when(3, [1], [furniture(1, 'Which furniture blocks it')]),
  ),
  8: describe(
    'Moving furniture carries avatars',
    choice(0, 'Carry avatars', listOptions(['On the furniture', 'On the same tile'])),
    players(),
  ),
  9: describe('Length of the animation', number(0, 'Milliseconds', { least: 50, most: 2000 })),
  10: describe('Keep some furniture', keepSome),
  11: describe('Keep some avatars', keepSome),
  12: describe('Keep furniture by a variable', ...keepSorted(FURNITURE_HOLDER)),
  13: describe('Keep avatars by a variable', ...keepSorted(PLAYER_HOLDER)),
  14: describe('Names of avatars as a placeholder', ...severalValues, players()),
  15: describe(
    'A variable as a placeholder',
    ...severalValues,
    variable('Variable', { slot: 0, at: 1, furniture: 0, player: 0 }),
    choice(2, 'Write it as', listOptions(['A number', 'Its text'])),
  ),
  16: describe(
    'Read a variable from the message',
    text('Name in the keyword', { longest: 40 }),
    variable('Variable', { slot: 0, holder: STACK_HOLDER, need: 'canBeWritten' }),
    choice(0, 'Read it as', listOptions(['A number', 'Its text'])),
  ),
  17: describe('Run actions in order'),
  18: describe(
    'Count furniture in a chest',
    furniture(0, 'Which kinds of furniture'),
    furniture(1, 'Which chests'),
    choice(0, 'Count', listOptions(['Everything', 'Only what the chest shows'])),
    variable('Keep the number in', { slot: 0, holder: STACK_HOLDER, need: 'canBeWritten' }),
  ),
  19: describe('Names of furniture as a placeholder', ...severalValues, furniture()),
  20: describe(
    'Contract of your own',
    check(0, 'The player pays'),
    when(0, [1], [group('Payment', contractSide(0, 0))]),
    check(5, 'The player gets a reward'),
    when(5, [1], [group('Reward', contractSide(5, 1))]),
  ),
  21: PROJECTILE,
  22: describe(
    'Curve of the movement',
    amount('Strength', { optionAt: 0, numberAt: 1, at: 2, slot: 0, furniture: 0, player: 0, least: -1000, most: 1000 }),
  ),
  1000: describe('Texts of values', longText('Texts, such as 0=red, one on each line', { longest: 1000 })),
  1001: describe(
    'Levels',
    linkedChoice(1, 'Levels', [
      { value: 0, title: 'Written by you', follow: ([parts = 0]) => [parts, 0] },
      { value: 1, title: 'Of the same size', follow: ([parts = 0]) => [parts, 1, 100, 50] },
      { value: 2, title: 'That keep growing', follow: ([parts = 0]) => [parts, 2, 100, 50, 50] },
    ]),
    when(1, [0], [longText('Points, such as 5=100, one level on each line', { longest: 1000 })]),
    when(
      1,
      [1],
      [
        number(2, 'Points for each level', { least: 1, most: 100_000 }),
        number(3, 'Last level', { least: 2, most: 10_000 }),
      ],
    ),
    when(
      1,
      [2],
      [
        number(2, 'Points for the first level', { least: 1, most: 100_000 }),
        number(3, 'Growth in percent', { least: 0, most: 1000 }),
        level,
      ],
    ),
    bits(0, 'Make parts', listOptions(LEVEL_PARTS)),
  ),
  1002: describe(
    'Parts of a time',
    choice(1, 'Read the time from', listOptions(['The value', 'The creation', 'The last change'])),
    bits(0, 'Make parts', TIME_PARTS),
  ),
  1003: describe('Share add-ons with other rooms', ...sharedKinds, shareButton),
  1004: describe('Use add-ons from another room', ...sharedKinds),
  1005: LEADERBOARD,
  2000: describe(
    'Placeholder for the whole room',
    placeholder,
    linkedChoice(0, 'Text from', [
      { value: 0, title: 'Here', follow: (numbers) => numbers.with(2, 0) },
      { value: 1, title: 'Another room', follow: (numbers) => numbers },
    ]),
    when(0, [0], [longText('Text', { longest: 1000, part: 1 })]),
    when(0, [1], [number(2, 'Number of the room', { least: 0, most: LARGEST_INTEGER })]),
  ),
  2001: describe('Achievements for this room', longText('Achievements, one on each line', { longest: 2000 })),
  2002: describe(
    'Variables on the web',
    webKey('Key to read', true),
    webKey('Key to write', false),
    manyDeletions,
    note('Anyone with a key can use the variables of this room. Save to keep new keys.'),
  ),
  2003: {
    ...describe('Speak for links', check(0, 'Send messages'), check(1, 'Send named values')),
    hasPicks: () => true,
  },
  2004: CONTEXT_MENU_ITEM,
};
