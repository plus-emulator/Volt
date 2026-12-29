import { bits, check, choice, group, linkedChoice, listOptions, number, when } from '../wired-fields/plain-fields.tsx';
import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER } from '../wired-fields/source-fields.tsx';
import { longNumber } from '../wired-fields/special-fields.tsx';
import { textChoice } from '../wired-fields/text-fields.tsx';
import { variable } from '../wired-fields/variable-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { ICONS } from './picture-icons.ts';
import {
  COLOR,
  listStyles,
  nameColors,
  nameShapes,
  nameSizes,
  PICTURE_STYLES,
  SHAPE,
  SIZE,
  STYLE,
} from './picture-styles.ts';
import { LARGEST_INTEGER } from './shared-choices.ts';
import { describe, type WiredDescription, type WiredDescriptions } from './wired-description.ts';

const WITH_VALUE = 4;
const LEVEL_WITH_BAR = 0;

const override = (title: string, at: number, slot: number) => [
  check(at, title),
  when(
    at,
    [1],
    [
      variable('Variable', {
        slot,
        at: at + 2,
        holders: [FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER],
        need: 'hasValue',
      }),
    ],
  ),
];

const audience = [
  choice(
    1,
    'Seen by',
    listOptions(['Only the avatar', 'Its team', 'Everyone', 'Players with a variable', 'Players with a value']),
  ),
  when(1, [3, WITH_VALUE], [variable('Variable', { slot: 2, holder: PLAYER_HOLDER })]),
  when(1, [WITH_VALUE], [longNumber(18, 19, 'Value')]),
];

const moments = [
  choice(2, 'Shown', listOptions(['Always', 'When the variable changes', 'When the mouse is over it'])),
  when(
    2,
    [1],
    [
      bits(3, 'When the variable', listOptions(['Is created', 'Goes up', 'Goes down', 'Is set to what it was'])),
      number(5, 'Milliseconds', { least: 1500, most: 20_000 }),
      check(4, 'Also when the mouse is over it'),
    ],
  ),
];

const range = [
  group('Values', [
    longNumber(10, 11, 'Lowest value'),
    longNumber(12, 13, 'Highest value'),
    ...override('Read the lowest value from a variable', 14, 0),
    ...override('Read the highest value from a variable', 15, 1),
  ]),
];

const picture = (title: string, kind: string, ...extras: readonly WiredField[]): WiredDescription => {
  const styles = PICTURE_STYLES[kind] ?? [];
  return describe(
    title,
    choice(0, 'Shown at', listOptions(['Furniture', 'Avatars'])),
    ...audience,
    ...moments,
    linkedChoice(STYLE, 'Style', listStyles(styles)),
    choice(COLOR, 'Colour', (form) => nameColors(styles[form.readNumber(STYLE)])),
    choice(SIZE, 'Size', (form) => nameSizes(styles[form.readNumber(STYLE)])),
    choice(SHAPE, 'Shape', (form) => nameShapes(styles[form.readNumber(STYLE)])),
    ...extras,
    number(22, 'Order below others', { least: -LARGEST_INTEGER, most: LARGEST_INTEGER }),
  );
};

const segments = number(20, 'Number of pieces, 0 for the usual', { least: 0, most: 100 });

export const PICTURE_BOXES: WiredDescriptions = {
  1200: picture('Picture of health', 'health', segments, ...range),
  1201: picture('Picture of progress', 'progress', segments, ...range),
  1202: picture(
    'Picture of a level',
    'level',
    segments,
    when(
      STYLE,
      [LEVEL_WITH_BAR],
      [
        choice(21, 'Look of the bar', [
          { value: 2, title: 'Blocks' },
          { value: 3, title: 'Stripes' },
          { value: 4, title: 'Arrows' },
        ]),
      ],
    ),
  ),
  1203: picture('Picture of a condition', 'status', segments, ...range),
  1204: picture('Picture of a boss', 'boss', segments, ...range),
  1205: picture(
    'Picture of a number',
    'number',
    textChoice('Icon', ICONS),
    choice(21, 'Side of the icon', listOptions(['Left', 'Right', 'Both sides'])),
  ),
};
