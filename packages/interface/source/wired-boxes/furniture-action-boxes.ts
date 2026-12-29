import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import { check, choice, group, listOptions, number, when } from '../wired-fields/plain-fields.tsx';
import { furniture, holder, players } from '../wired-fields/source-fields.tsx';
import { snapshotButton } from '../wired-fields/special-fields.tsx';
import { amount, variable } from '../wired-fields/variable-fields.tsx';
import { CHANGES, clockTime, DIRECTIONS } from './shared-choices.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const TARGETS = [FURNITURE_HOLDER, PLAYER_HOLDER];
const FAR = 64;
const HIGHEST = 8000;
const HUNDREDTH = 0.01;

const MOVES = [
  { value: 0, title: 'Not at all' },
  { value: 4, title: '↗ Up right', icon: 'move-0' },
  { value: 8, title: '→ Right', icon: 'move-1' },
  { value: 5, title: '↘ Down right', icon: 'move-2' },
  { value: 9, title: '↓ Down', icon: 'move-3' },
  { value: 6, title: '↙ Down left', icon: 'move-4' },
  { value: 10, title: '← Left', icon: 'move-5' },
  { value: 7, title: '↖ Up left', icon: 'move-6' },
  { value: 11, title: '↑ Up', icon: 'move-7' },
  { value: 2, title: '↘ or ↖', icon: 'move-diag' },
  { value: 3, title: '↗ or ↙', icon: 'move-vrt' },
  { value: 1, title: 'In a random direction', icon: 'move-rnd' },
];

const TURNS = [
  { value: 0, title: 'Not at all' },
  { value: 1, title: 'Clockwise', icon: 'turn-cw' },
  { value: 2, title: 'Counterclockwise', icon: 'turn-ccw' },
  { value: 3, title: 'In a random direction' },
];

const signalFields = [
  check(0, 'Send a signal for each piece of furniture'),
  check(1, 'Send a signal for each avatar'),
  furniture(0, 'To which antennas'),
  furniture(1, 'Furniture to send along'),
  players(0, 'Avatars to send along'),
];

const moving = 'Furniture to move';

export const FURNITURE_ACTION_BOXES: WiredDescriptions = {
  0: describe(
    'Switch furniture',
    choice(0, 'Switch to', listOptions(['The next state', 'The previous state'])),
    furniture(),
  ),
  1: describe('Restart the timers'),
  3: describe(
    'Put furniture back',
    check(0, 'State'),
    check(1, 'Direction'),
    check(2, 'Position'),
    check(3, 'Height'),
    furniture(),
    snapshotButton,
  ),
  4: describe('Move and turn furniture', choice(0, 'Move', MOVES), choice(1, 'Turn', TURNS), furniture()),
  11: describe('Furniture chases avatars', furniture()),
  12: describe('Furniture flees from avatars', furniture()),
  13: describe(
    'Furniture moves in a direction',
    choice(0, 'Start towards', DIRECTIONS),
    choice(
      1,
      'When something is in the way',
      listOptions([
        'Wait',
        'Turn right a little',
        'Turn right',
        'Turn left a little',
        'Turn left',
        'Turn back',
        'Turn in a random direction',
      ]),
    ),
    check(2, 'Avatars block the furniture'),
    furniture(),
  ),
  15: describe('Switch furniture to a random state', furniture()),
  16: describe(
    'Move furniture beside furniture',
    choice(
      0,
      'Direction',
      DIRECTIONS.filter(({ value }) => value % 2 === 0),
    ),
    number(1, 'Tiles between them', { least: 1, most: 5 }),
    furniture(0, moving),
    furniture(1, 'Beside which furniture'),
  ),
  18: describe('Run other stacks', furniture(0, 'Which stacks')),
  28: describe(
    'Control a counter',
    choice(0, 'Do this', listOptions(['Start', 'Stop', 'Reset', 'Pause', 'Resume'])),
    furniture(0, 'Which counters'),
  ),
  29: describe(
    'Change the height of furniture',
    choice(1, 'Change', CHANGES),
    number(0, 'Height', { least: 0, most: HIGHEST, scale: HUNDREDTH }),
    furniture(),
  ),
  30: describe('Send a signal', ...signalFields),
  33: describe(
    'Move furniture by tiles',
    number(0, 'Tiles towards ↘', { least: -20, most: 20 }),
    number(1, 'Tiles towards ↙', { least: -20, most: 20 }),
    furniture(),
  ),
  34: describe('Move furniture to furniture', furniture(0, moving), furniture(1, 'To which furniture')),
  35: describe('Move furniture to an avatar', furniture(0, moving), players(0, 'To which avatar')),
  36: describe('Run other stacks if the conditions fail', furniture(0, 'Which stacks')),
  37: describe('Send a signal if the conditions fail', ...signalFields),
  38: describe(
    'Change the time of a counter',
    choice(3, 'Change', CHANGES),
    ...clockTime(0),
    furniture(0, 'Which counters'),
  ),
  53: describe(
    'Pretend furniture has another height',
    choice(1, 'Do this', listOptions(['Set the height', 'Give back its own height'])),
    when(1, [0], [number(0, 'Height', { least: 0, most: HIGHEST, scale: HUNDREDTH })]),
    furniture(),
  ),
  55: describe(
    'Place a copy of furniture',
    furniture(0, 'Furniture to copy'),
    choice(1, 'Place it', listOptions(['Where the original stands', 'Somewhere else'])),
    when(1, [1], [holder('At', { at: 0, furniture: 1, player: 0, holders: TARGETS })]),
    choice(2, 'Height', listOptions(['On top of what is there', 'The height of the original', 'Your own height'])),
    group('Shift', [
      number(3, 'Tiles towards ↘', { least: -FAR, most: FAR }),
      number(4, 'Tiles towards ↙', { least: -FAR, most: FAR }),
      number(5, 'Height', { least: -HIGHEST, most: HIGHEST, scale: HUNDREDTH }),
    ]),
    check(6, 'Give the copy a variable'),
    when(
      6,
      [1],
      [
        variable('Variable', { slot: 0, holder: FURNITURE_HOLDER, need: 'canBeGiven' }),
        amount('Value', { optionAt: 7, numberAt: 8, at: 9, slot: 1, furniture: 2, player: 1 }),
      ],
    ),
  ),
  56: describe('Remove copies of furniture', furniture()),
  57: describe(
    'Move furniture as a group',
    furniture(0, moving),
    holder('To', { at: 0, furniture: 1, player: 0, holders: TARGETS }),
    number(1, 'Tiles towards ↘', { least: -FAR, most: FAR }),
    number(2, 'Tiles towards ↙', { least: -FAR, most: FAR }),
  ),
  81: describe(
    'Move furniture towards something',
    furniture(0, moving),
    holder('Towards', { at: 0, furniture: 1, player: 0, holders: TARGETS }),
    number(1, 'Tiles', { least: 1, most: 100 }),
  ),
};
