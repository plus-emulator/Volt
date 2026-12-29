import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import { bits, check, choice, group, listOptions, note, number, when } from '../wired-fields/plain-fields.tsx';
import { furniture, holder, players } from '../wired-fields/source-fields.tsx';
import { longText, placeholders } from '../wired-fields/text-fields.tsx';
import { amount, variable } from '../wired-fields/variable-fields.tsx';
import { OPERATIONS, OPERATIONS_WITH_AMOUNT } from './operations.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const TARGETS = [FURNITURE_HOLDER, PLAYER_HOLDER];
const LONGEST_MOVE = 20_000;
const LONGEST_EFFECT = 60_000;
const LOOSE_TRAX_PACKS = [80, 81];
const TRAX_PACKS = [...Array.from({ length: 72 }, (_unused, position) => position + 1), ...LOOSE_TRAX_PACKS].map(
  (pack) => ({
    value: pack,
    title: `Pack ${pack}`,
  }),
);

const CAMERA_EFFECTS = [
  ...listOptions(['Damage', 'Poison', 'Dizzy', 'Blind', 'Heal', 'Shock', 'Low health']),
  { value: 8, title: 'Remove every effect' },
  { value: 9, title: 'Blur' },
];

const viewers = players(0, 'Whose camera');
const zoom = (at: number) => number(at, 'Zoom', { least: 50, most: 1600, scale: 0.01 });
const milliseconds = (at: number, title = 'Milliseconds') => number(at, title, { least: 0, most: LONGEST_MOVE });
const target = (title: string, at: number) => holder(title, { at, furniture: 0, player: 1, holders: TARGETS });

export const CAMERA_ACTION_BOXES: WiredDescriptions = {
  70: describe(
    'Give the camera back',
    milliseconds(0, 'Milliseconds to zoom back'),
    check(1, 'Also stop the effects'),
    viewers,
  ),
  71: describe(
    'Shake the camera',
    number(0, 'Milliseconds', { least: 0, most: LONGEST_EFFECT }),
    number(1, 'Strength in pixels', { least: 1, most: 20 }),
    viewers,
  ),
  72: describe(
    'Move the camera',
    target('To', 2),
    number(0, 'Milliseconds', { least: 100, most: LONGEST_MOVE }),
    choice(1, 'Movement', listOptions(['Even', 'Slow at the start', 'Slow at the end', 'Slow at both ends'], 1)),
    viewers,
  ),
  73: describe('Let the camera follow', target('Follow', 0), viewers),
  74: describe('Zoom the camera', zoom(1), milliseconds(0), viewers),
  75: describe(
    'Play a camera effect',
    choice(0, 'Effect', CAMERA_EFFECTS),
    number(1, 'Milliseconds', { least: 0, most: LONGEST_EFFECT }),
    when(0, [1, 2, 6, 9], [note('With 0 milliseconds this effect stays on.')]),
    number(2, 'Strength in percent', { least: 0, most: 100 }),
    check(3, 'Shake the camera too'),
    viewers,
  ),
  76: describe(
    'Take over the camera',
    zoom(3),
    milliseconds(4, 'Milliseconds to zoom'),
    group('Meanwhile the player can', [
      check(0, 'Walk'),
      check(2, 'Zoom'),
      check(6, 'Skip'),
      check(5, 'Use furniture'),
      check(8, 'Click avatars'),
      check(9, 'Click furniture'),
      check(7, 'See what others say'),
      when(7, [1], [check(1, 'Talk')]),
    ]),
    viewers,
  ),
  78: describe('Walk avatars to furniture', furniture(0, 'To which furniture'), players()),
  79: describe(
    'Darken the room',
    choice(0, 'Do this', listOptions(['Turn the darkness on', 'Turn the darkness off'])),
    when(
      0,
      [0],
      [
        amount('Darkness in percent', {
          optionAt: 1,
          numberAt: 2,
          at: 3,
          slot: 0,
          furniture: 0,
          player: 1,
          least: 0,
          most: 100,
        }),
        group('Spotlight', [
          holder('On', { at: 10, furniture: 2, player: 3, holders: TARGETS }),
          amount('Radius in tiles', {
            optionAt: 4,
            numberAt: 5,
            at: 6,
            slot: 1,
            furniture: 1,
            player: 2,
            least: 1,
            most: 25,
          }),
          choice(
            7,
            'Shape',
            listOptions(['Circle', 'Tiles', 'Tiles and what it points at', 'Tiles and everything on them']),
          ),
          choice(8, 'Edge', listOptions(['Hard', 'Soft', 'Very soft'])),
        ]),
      ],
    ),
    choice(9, 'Change', listOptions(['Fast', 'Slowly'])),
    players(0, 'Who sees it'),
  ),
  80: describe(
    'Show speech over the room',
    longText('Text', { longest: 400 }),
    placeholders,
    target('Spoken by', 0),
    choice(10, 'Side of the speaker', listOptions(['Left', 'Right'])),
    check(3, 'Show the text letter by letter'),
    check(4, 'Show a button to go on'),
    when(4, [1], [number(5, 'After milliseconds', { least: 0, most: LONGEST_EFFECT })]),
    check(1, 'Close by itself'),
    when(1, [1], [number(2, 'After milliseconds', { least: 1000, most: LONGEST_EFFECT })]),
    group('Change a variable of the viewer', [
      variable('Variable', { slot: 0, holder: PLAYER_HOLDER, need: 'canBeWritten' }),
      choice(6, 'Operation', OPERATIONS),
      when(6, OPERATIONS_WITH_AMOUNT, [
        amount('With', { optionAt: 7, numberAt: 8, at: 9, slot: 1, furniture: 1, player: 2 }),
      ]),
      bits(
        11,
        'When the speech ends because',
        listOptions([
          'The player went on',
          'The time was up',
          'Other speech came',
          'Wired closed it',
          'The speaker left',
        ]),
      ),
    ]),
    players(0, 'Who sees it'),
  ),
  85: describe(
    'Play a Trax sound',
    choice(4, 'Take the pack from', listOptions(['This list', 'Trax furniture'])),
    when(4, [0], [choice(0, 'Pack', TRAX_PACKS)]),
    when(4, [1], [furniture(0, 'Which Trax furniture')]),
    amount('Sample', { optionAt: 1, numberAt: 2, at: 3, slot: 0, furniture: 1, player: 1, least: 1, most: 9 }),
    choice(5, 'Heard by', listOptions(['Everyone', 'The avatars you choose'])),
    when(5, [1], [players(0, 'Who hears it')]),
  ),
  86: describe('Close speech over the room', target('Spoken by', 0), players(0, 'Who saw it')),
};
