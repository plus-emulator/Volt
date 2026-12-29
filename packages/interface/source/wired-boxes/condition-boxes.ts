import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import { avatarAction } from '../wired-fields/avatar-action-field.tsx';
import { bits, check, choice, listOptions, number, when } from '../wired-fields/plain-fields.tsx';
import { furniture, players } from '../wired-fields/source-fields.tsx';
import { moment, snapshotButton } from '../wired-fields/special-fields.tsx';
import { text, textChoice } from '../wired-fields/text-fields.tsx';
import { amount, variable } from '../wired-fields/variable-fields.tsx';
import { effectFields } from './player-fields.ts';
import {
  ALL_COMPARISONS,
  CARRIED_ITEMS,
  clockTime,
  COMPARISONS,
  DIRECTIONS,
  LONGEST_NAME,
  TEAMS,
} from './shared-choices.ts';
import { describe, type WiredDescription, type WiredDescriptions } from './wired-description.ts';

const ONE_OR_ALL = listOptions(['One of the furniture', 'All of the furniture']);
const DURATIONS = listOptions(['Milliseconds', 'Seconds', 'Minutes', 'Hours', 'Days', 'Weeks', 'Months', 'Years']);
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const TEAMS_WITH_OWN = [{ value: 0, title: 'The team of the avatar' }, ...TEAMS];

const timeZone = textChoice('Time zone', [
  { value: '', title: 'The time of the hotel' },
  ...Intl.supportedValuesOf('timeZone').map((zone) => ({ value: zone, title: zone })),
]);

const range = (at: number, least: number, most: number) => [
  number(at, 'From', { least, most }),
  number(at + 1, 'To', { least, most }),
];

const listFields = {
  snapshot: [
    check(0, 'State'),
    check(1, 'Direction'),
    check(2, 'Position'),
    check(3, 'Height'),
    furniture(),
    snapshotButton,
  ],
  count: [number(0, 'At least', { least: 0, most: 125 }), number(1, 'At most', { least: 0, most: 125 })],
  crowd: [choice(0, 'Check', ONE_OR_ALL), furniture()],
  group: [text('Number of the group, empty for the group of this room', { longest: 10 }), players()],
  badge: [text('Badge code', { longest: 100 }), players()],
  effect: [number(0, 'Effect', { least: 0, most: 10_000 }), players()],
  item: [choice(0, 'Item', CARRIED_ITEMS), players()],
  avatar: [
    bits(0, 'Kind', [
      { value: 0, title: 'Player' },
      { value: 1, title: 'Pet' },
      { value: 2, title: 'Bot' },
    ]),
    text('Name, empty for anyone', { longest: LONGEST_NAME }),
    players(0, 'Which avatars'),
    players(1, 'Compare with'),
  ],
  variable: [variable('Variable', { slot: 0, at: 0, furniture: 0, player: 0 })],
  window: [check(0, 'Any window of the same group counts'), furniture(0, 'Which windows'), players()],
};

const timer = number(0, 'Seconds', { least: 1, most: 1200, scale: 0.5 });

const chest = (title: string, ...sources: readonly ReturnType<typeof furniture>[]): WiredDescription =>
  describe(
    title,
    ...sources,
    choice(3, 'The amount is', COMPARISONS),
    amount('Amount', {
      optionAt: 1,
      numberAt: 0,
      at: 2,
      slot: 0,
      furniture: sources.length,
      player: 0,
      least: 0,
    }),
  );

export const CONDITION_BOXES: WiredDescriptions = {
  0: describe('Furniture is as saved', ...listFields.snapshot),
  1: describe('Avatars stand on furniture', ...listFields.crowd),
  2: describe('The avatar stands on furniture', furniture(), players()),
  3: describe('More time has passed', timer),
  4: describe('Less time has passed', timer),
  5: describe('So many players are in the room', ...listFields.count),
  6: describe('The avatar is in a team', choice(0, 'Team', [{ value: 0, title: 'Any team' }, ...TEAMS]), players()),
  7: describe('Furniture stands on furniture', ...listFields.crowd),
  8: describe('Furniture is of a kind', furniture(), furniture(1, 'Compare with')),
  10: describe('The avatar is in a group', ...listFields.group),
  11: describe('The avatar wears a badge', ...listFields.badge),
  12: describe('The avatar has an effect by number', ...listFields.effect),
  13: describe('Furniture is not as saved', ...listFields.snapshot),
  14: describe('No avatars stand on furniture', ...listFields.crowd),
  15: describe('The avatar does not stand on furniture', furniture(), players()),
  16: describe('Another number of players is in the room', ...listFields.count),
  17: describe(
    'The avatar is not in a team',
    choice(0, 'Team', [{ value: 0, title: 'Any team' }, ...TEAMS]),
    players(),
  ),
  18: describe('No furniture stands on furniture', ...listFields.crowd),
  19: describe('Furniture is of another kind', furniture(), furniture(1, 'Compare with')),
  21: describe('The avatar is not in a group', ...listFields.group),
  22: describe('The avatar does not wear a badge', ...listFields.badge),
  23: describe('The avatar lacks an effect by number', ...listFields.effect),
  24: describe('It is between two dates', moment(0, 'From'), moment(1, 'Until')),
  25: describe('The avatar carries an item', ...listFields.item),
  26: describe('The avatar is of a kind', ...listFields.avatar),
  27: describe('The avatar is not of a kind', ...listFields.avatar),
  28: describe(
    'It is a certain time',
    check(2, 'Check the hours'),
    when(2, [1], range(7, 0, 23)),
    check(1, 'Check the minutes'),
    when(1, [1], range(5, 0, 59)),
    check(0, 'Check the seconds'),
    when(0, [1], range(3, 0, 59)),
    timeZone,
  ),
  29: describe(
    'It is a certain date',
    bits(2, 'Days of the week', listOptions(WEEKDAYS)),
    bits(5, 'Months', listOptions(MONTHS)),
    check(0, 'Check the day of the month'),
    when(0, [1], range(3, 1, 31)),
    check(1, 'Check the year'),
    when(1, [1], range(6, 1970, 9999)),
    timeZone,
  ),
  30: describe('The avatar does not carry an item', ...listFields.item),
  31: describe(
    'A team has a place',
    choice(0, 'Team', TEAMS_WITH_OWN),
    choice(1, 'Place', listOptions(['First', 'Second', 'Third', 'Fourth'], 1)),
    players(),
  ),
  32: describe('The avatar does something', avatarAction, players()),
  33: describe('The avatar does not do something', avatarAction, players()),
  34: describe(
    'A team has a score',
    choice(0, 'Team', TEAMS_WITH_OWN),
    choice(2, 'The score is', COMPARISONS),
    number(1, 'Score', { least: 0, most: 1000 }),
    players(),
  ),
  35: describe(
    'A counter shows a time',
    choice(3, 'The time is', COMPARISONS),
    ...clockTime(0),
    furniture(0, 'Which counters'),
  ),
  36: describe(
    'Furniture has a height',
    choice(1, 'The height is', ALL_COMPARISONS.slice(0, 4)),
    number(0, 'Height', { least: 0, most: 8000, scale: 0.01 }),
    furniture(),
  ),
  37: describe('The avatar faces a direction', bits(0, 'Direction', DIRECTIONS), players()),
  38: describe(
    'So many things were selected',
    choice(0, 'Count', listOptions(['Furniture', 'Avatars'])),
    choice(2, 'The number is', COMPARISONS),
    number(1, 'Number', { least: 0, most: 100 }),
    when(0, [FURNITURE_HOLDER], [furniture()]),
    when(0, [PLAYER_HOLDER], [players()]),
  ),
  39: describe('Every move is possible'),
  40: describe('Something has a variable', ...listFields.variable),
  41: describe('Something lacks a variable', ...listFields.variable),
  42: describe(
    'A variable has a value',
    variable('Variable', { slot: 0, at: 0, furniture: 0, player: 0, need: 'hasValue' }),
    choice(1, 'The value is', ALL_COMPARISONS),
    amount('Compare with', {
      optionAt: 2,
      highAt: 3,
      numberAt: 4,
      at: 5,
      slot: 1,
      furniture: 1,
      player: 1,
      sameHolderAt: 6,
    }),
  ),
  43: describe(
    'A variable has an age',
    variable('Variable', { slot: 0, at: 0, furniture: 0, player: 0 }),
    choice(2, 'Count from', listOptions(['Its creation', 'Its last change'])),
    choice(1, 'The age is', ALL_COMPARISONS),
    amount('Age', { optionAt: 6, highAt: 3, numberAt: 4, at: 7, slot: 1, furniture: 1, player: 1, least: 0 }),
    choice(5, 'Unit', DURATIONS),
  ),
  44: describe(
    'The avatar has a level',
    choice(1, 'The level is', COMPARISONS),
    number(0, 'Level', { least: 1, most: 30 }),
    players(),
  ),
  45: chest('A chest holds so many things', furniture(0, 'Which chests')),
  46: chest(
    'A chest holds a kind of furniture',
    furniture(0, 'Which kinds of furniture'),
    furniture(1, 'Which chests'),
  ),
  47: describe('A window is open', ...listFields.window),
  48: describe('Wired controls the camera', players(0, 'Whose camera')),
  49: describe('The avatar has an effect', ...effectFields, players()),
  50: describe('A window is not open', ...listFields.window),
  51: describe('Wired does not control the camera', players(0, 'Whose camera')),
  52: describe('The avatar lacks an effect', ...effectFields, players()),
};
