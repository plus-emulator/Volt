import { check, choice, group, listOptions, when } from '../wired-fields/plain-fields.tsx';
import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER } from '../wired-fields/source-fields.tsx';
import { text } from '../wired-fields/text-fields.tsx';
import { amount, variable } from '../wired-fields/variable-fields.tsx';
import { ALL_COMPARISONS, LONGEST_NAME } from './shared-choices.ts';
import { describe } from './wired-description.ts';

const NUMBERS_PER_RULE = 7;
const HOLDERS = [FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER];
const RULES = [0, 1, 2];
const COMPARED = 2;

const rule = (position: number, title: string) => {
  const at = 1 + NUMBERS_PER_RULE * position;
  const slot = 2 * position;
  return [
    check(at, title),
    when(
      at,
      [1],
      [
        variable('Variable', { slot, at: at + 2, furniture: slot, player: slot, holders: HOLDERS }),
        choice(at + 1, 'It must', listOptions(['Exist', 'Not exist', 'Have a value'])),
        when(
          at + 1,
          [COMPARED],
          [
            choice(at + 3, 'The value is', ALL_COMPARISONS),
            amount('Compare with', {
              optionAt: at + 4,
              numberAt: at + 5,
              at: at + 6,
              slot: slot + 1,
              furniture: slot + 1,
              player: slot + 1,
              holders: HOLDERS,
            }),
          ],
        ),
      ],
    ),
  ];
};

const listRules = (kind: number) => RULES.flatMap((place) => rule(2 * place + kind, `Rule ${place + 1}`));

export const CONTEXT_MENU_ITEM = describe(
  'Item in a menu',
  text('Name of the button', { longest: LONGEST_NAME }),
  text('Text on the button', { longest: 100, part: 1 }),
  choice(0, 'Menu of', listOptions(['Furniture', 'An avatar'])),
  when(0, [0], [check(43, 'Floor furniture'), check(44, 'Wall furniture')]),
  when(
    0,
    [1],
    [
      check(45, 'Players'),
      when(
        45,
        [1],
        [
          choice(
            48,
            'Which players',
            listOptions(['Everyone', 'Their own team', 'Everyone else', 'Only themselves', 'Other teams']),
          ),
        ],
      ),
      check(46, 'Pets'),
      when(46, [1], [choice(49, 'Which pets', listOptions(['All pets', 'Their own pets', 'Pets of others']))]),
      check(47, 'Bots'),
    ],
  ),
  group('Show the button only if', listRules(0)),
  group('Allow pressing it only if', listRules(1)),
);
