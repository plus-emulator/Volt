import { LARGEST_INTEGER } from '../integer-limits.ts';
import { check, choice, listOptions, number, type Options, when } from '../wired-fields/plain-fields.tsx';
import { furniture, players } from '../wired-fields/source-fields.tsx';
import { longText } from '../wired-fields/text-fields.tsx';
import { amount, variable } from '../wired-fields/variable-fields.tsx';
import { OPERATIONS, OPERATIONS_WITH_AMOUNT } from './operations.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const CURRENCIES: Options<number> = [
  { value: 11, title: 'Games' },
  { value: 13, title: 'Agencies' },
];

const TAKING_ORDERS = listOptions(['Random furniture first', 'Oldest furniture first', 'Newest furniture first']);

const giveFromChest = (title: string, at5: string, options: Options<number>) =>
  describe(
    title,
    furniture(0, 'From which chests'),
    choice(0, 'Give', listOptions(['An amount', 'Everything'])),
    when(0, [0], [amount('Amount', { optionAt: 2, numberAt: 1, at: 3, slot: 0, furniture: 1, player: 1, least: 1 })]),
    choice(5, at5, options),
    check(4, 'Show a window to the player'),
    longText('Text in the window', { longest: 200 }),
    players(),
  );

export const VARIABLE_ACTION_BOXES: WiredDescriptions = {
  39: describe(
    'Give a variable',
    variable('Variable', { slot: 0, at: 0, furniture: 0, player: 0, need: 'canBeGiven' }),
    amount('Starting value', {
      optionAt: 4,
      highAt: 1,
      numberAt: 2,
      at: 5,
      slot: 1,
      furniture: 1,
      player: 1,
      sameHolderAt: 6,
    }),
    check(3, 'Replace the value it already has'),
  ),
  40: describe(
    'Take a variable away',
    variable('Variable', { slot: 0, at: 0, furniture: 0, player: 0, need: 'canBeGiven' }),
  ),
  41: describe(
    'Change the value of a variable',
    variable('Variable', { slot: 0, at: 0, furniture: 0, player: 0, need: 'canBeWritten' }),
    choice(1, 'Operation', OPERATIONS),
    when(1, OPERATIONS_WITH_AMOUNT, [
      amount('With', {
        optionAt: 2,
        highAt: 3,
        numberAt: 4,
        at: 5,
        slot: 1,
        furniture: 1,
        player: 1,
        sameHolderAt: 6,
      }),
    ]),
  ),
  45: giveFromChest('Give currency from a chest', 'Currency', CURRENCIES),
  46: giveFromChest('Give furniture from a chest', 'Order', TAKING_ORDERS),
  47: describe(
    'Start a transaction',
    furniture(0, 'Which chests'),
    furniture(1, 'Which contracts'),
    choice(0, 'Repeat the contract', listOptions(['Once', 'So many times', 'As often as the player can'])),
    when(
      0,
      [1, 2],
      [
        amount('Times at most', {
          optionAt: 2,
          numberAt: 1,
          at: 3,
          slot: 0,
          furniture: 2,
          player: 1,
          least: 1,
          most: LARGEST_INTEGER,
        }),
      ],
    ),
    check(4, 'Cancel it after some time'),
    when(4, [1], [number(5, 'Seconds', { least: 30, most: 3600 })]),
    players(),
  ),
  48: describe(
    'Cancel a transaction',
    choice(0, 'Cancel', listOptions(['A transaction of these contracts', 'Any transaction'])),
    when(0, [0], [furniture(0, 'Which contracts')]),
    players(),
  ),
};
