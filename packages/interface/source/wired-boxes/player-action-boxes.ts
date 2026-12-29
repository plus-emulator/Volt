import { LARGEST_INTEGER } from '../integer-limits.ts';
import { check, choice, listOptions, note, number, when } from '../wired-fields/plain-fields.tsx';
import { MOST_ROWS, rows, rowText } from '../wired-fields/row-fields.tsx';
import { furniture, players } from '../wired-fields/source-fields.tsx';
import { ownFigureButton } from '../wired-fields/special-fields.tsx';
import { longText, placeholders, text } from '../wired-fields/text-fields.tsx';
import { amount, variable } from '../wired-fields/variable-fields.tsx';
import { effectFields, groupNumber } from './player-fields.ts';
import { BUBBLE_WIDTHS, CARRIED_ITEMS, DIRECTIONS, LONGEST_NAME, TEAMS } from './shared-choices.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const LONGEST_MESSAGE = 400;
const LONGEST_CODE = 100;
const LONGEST_ROW_TEXT = 200;

const NOTICE_STYLES = [
  { value: 34, title: 'Plain notice' },
  { value: 200, title: 'Red notice' },
  { value: 201, title: 'Green notice' },
  { value: 202, title: 'Blue notice' },
  { value: 210, title: 'Alert' },
  { value: 211, title: 'Information' },
  { value: 212, title: 'Warning' },
  { value: 220, title: 'Wrong' },
  { value: 221, title: 'Wrong, in a circle' },
  { value: 222, title: 'Right' },
  { value: 223, title: 'Right, in a circle' },
  { value: 224, title: 'Question mark' },
  { value: 225, title: 'Question mark, in a circle' },
  { value: 226, title: 'Arrow up' },
  { value: 227, title: 'Arrow up, in a circle' },
  { value: 228, title: 'Arrow down' },
  { value: 229, title: 'Arrow down, in a circle' },
  { value: 250, title: 'Skull' },
  { value: 251, title: 'Other skull' },
  { value: 252, title: 'Magnifying glass' },
];

const TURNS = [
  { value: -1, title: 'Not at all' },
  ...DIRECTIONS,
  { value: 9, title: 'Clockwise', icon: 'turn-cw' },
  { value: 10, title: 'Counterclockwise', icon: 'turn-ccw' },
];

const LOG_LEVELS = listOptions(['Information', 'Warning', 'Error', 'Debugging']);

const botName = text('Name of the bot', { longest: LONGEST_NAME });
const whichBot = players(0, 'Which bot');
const points = number(0, 'Points, below zero to take them', { least: -1000, most: 1000 });
const timesPerGame = number(1, 'Times per game, 0 for no limit', { least: 0, most: 10 });
const logFields = [longText('Message', { longest: LONGEST_MESSAGE }), choice(0, 'Kind', LOG_LEVELS)];

const botSpeech = (secondVolume: string) => [
  botName,
  longText('What the bot says', { longest: LONGEST_MESSAGE, part: 1 }),
  placeholders,
  choice(0, 'Volume', listOptions(['Talk', secondVolume])),
  choice(1, 'Width of the bubble', BUBBLE_WIDTHS),
  check(2, 'Hide the name of the bot'),
];

export const PLAYER_ACTION_BOXES: WiredDescriptions = {
  6: describe('Give points', points, timesPerGame, players()),
  7: describe(
    'Show a message',
    longText('Message', { longest: LONGEST_MESSAGE }),
    placeholders,
    choice(0, 'Shown to', listOptions(['Only these avatars', 'Everyone'])),
    choice(1, 'Style', NOTICE_STYLES),
    choice(2, 'Width of the bubble', BUBBLE_WIDTHS),
    players(),
  ),
  8: describe('Teleport avatars', check(0, 'Teleport fast'), furniture(0, 'To which furniture'), players()),
  9: describe(
    'Join a team',
    choice(0, 'Team', TEAMS),
    choice(1, 'Game', listOptions(['Wired', 'Battle Banzai', 'Freeze'])),
    players(),
  ),
  10: describe('Leave the team', players()),
  14: describe('Give points to a team', points, timesPerGame, choice(2, 'Team', TEAMS)),
  17: describe(
    'Give a reward',
    longText('Rewards', { longest: 2000 }),
    note('Write kind,code,chance and put ; between rewards. Kind 0 is a badge and kind 1 is furniture.'),
    choice(
      0,
      'A player can win',
      listOptions(['Once', 'Every so many days', 'Every so many hours', 'Every so many minutes']),
    ),
    when(0, [1, 2, 3], [number(3, 'How many', { least: 1, most: 1000 })]),
    check(1, 'Give every reward only once to a player'),
    number(2, 'Rewards in total, 0 for no limit', { least: 0, most: 1000 }),
    players(),
  ),
  19: describe('Kick avatars', text('Message', { longest: 200 }), players()),
  20: describe(
    'Mute avatars',
    number(0, 'Minutes', { least: 0, most: 10 }),
    text('Message', { longest: 100 }),
    players(),
  ),
  21: describe('Teleport a bot', botName, furniture(0, 'To which furniture'), whichBot),
  22: describe('Walk a bot to furniture', botName, furniture(0, 'To which furniture'), whichBot),
  23: describe('A bot talks', ...botSpeech('Shout'), whichBot),
  24: describe(
    'A bot hands over an item',
    botName,
    choice(0, 'Item', CARRIED_ITEMS),
    whichBot,
    players(1, 'To which avatars'),
  ),
  25: describe(
    'A bot follows an avatar',
    botName,
    choice(0, 'Do this', listOptions(['Stop following', 'Start following'])),
    whichBot,
    players(1, 'Which avatar'),
  ),
  26: describe(
    'Change the clothes of a bot',
    botName,
    text('Figure', { longest: 500, part: 1 }),
    ownFigureButton,
    whichBot,
  ),
  27: describe('A bot talks to avatars', ...botSpeech('Whisper'), whichBot, players(1, 'To which avatars')),
  31: describe(
    'Freeze avatars',
    choice(0, 'Effect', listOptions(['Wired freeze', 'Frozen', 'X-ray', 'Easter chick', 'Sand trap'])),
    check(1, 'Teleporting frees the avatar'),
    players(),
  ),
  32: describe('Free frozen avatars', players()),
  42: describe(
    'Move and turn avatars',
    choice(0, 'Move', [{ value: -1, title: 'Not at all' }, ...DIRECTIONS]),
    choice(1, 'Turn', TURNS),
    players(),
  ),
  43: describe(
    'Move avatars to furniture',
    choice(
      0,
      'An avatar that was walking',
      listOptions(['Keeps walking if it got closer', 'Keeps walking', 'Stops walking']),
    ),
    furniture(0, 'To which furniture'),
    players(),
  ),
  44: describe('Teleport avatars to another room', furniture(0, 'Through which room linker'), players()),
  49: describe('Write to the log', ...logFields),
  50: describe('Write to the log if the conditions fail', ...logFields),
  51: describe(
    'Progress an achievement',
    text('Achievement', { longest: LONGEST_CODE }),
    choice(0, 'Do this', listOptions(['Set the progress', 'Add to the progress'])),
    amount('Progress', { optionAt: 1, numberAt: 2, at: 3, slot: 0, furniture: 0, player: 1, least: 0 }),
    players(),
  ),
  52: describe(
    'Give an effect by number',
    choice(2, 'Do this', listOptions(['Put the effect on', 'Take the effect off'])),
    number(0, 'Effect', { least: 0, most: 10_000 }),
    number(1, 'Priority', { least: 0, most: 2 }),
    players(),
  ),
  54: describe(
    'Change what a click does',
    choice(0, 'A click on an avatar', listOptions(['Works as usual', 'Also walks behind it', 'Passes through it'])),
    choice(1, 'A click on furniture', listOptions(['Works as usual', 'Passes through it'])),
    players(),
  ),
  58: describe(
    'Progress a reward track',
    text('Track', { longest: LONGEST_CODE }),
    text('Task', { longest: LONGEST_CODE, part: 1 }),
    check(0, 'Add to the score it has'),
    amount('Score', { optionAt: 1, numberAt: 2, at: 3, slot: 0, furniture: 0, player: 1, least: 1 }),
    players(),
  ),
  59: describe('Restart a reward track', text('Track', { longest: LONGEST_CODE }), players()),
  63: describe(
    'Send a message to a link',
    choice(0, 'Send', listOptions(['What started the stack', 'Your own message'])),
    when(0, [1], [longText('Message', { longest: 1000 }), placeholders]),
    furniture(0, 'Which links'),
  ),
  64: describe(
    'Send named values to a link',
    furniture(0, 'Which links'),
    rows((row) => [
      choice(
        1 + row * 3,
        'Value',
        listOptions(['A number', 'The value of a variable', 'The text of a variable', 'A message']),
      ),
      when(1 + row * 3, [0], [number(2 + row * 3, 'Number', { least: -LARGEST_INTEGER, most: LARGEST_INTEGER })]),
      when(
        1 + row * 3,
        [1, 2],
        [variable('Variable', { slot: row, at: 3 + row * 3, furniture: 1 + row, player: row, need: 'hasValue' })],
      ),
      when(1 + row * 3, [3], [rowText(row, 'Message', LONGEST_ROW_TEXT)]),
    ]),
    note(`At most ${MOST_ROWS} rows.`),
  ),
  65: describe('Invite avatars to a group', groupNumber, players()),
  66: describe('Remove avatars from a group', groupNumber, check(1, 'Also withdraw an invitation'), players()),
  67: describe('Open a window', check(0, 'Close a window that is open'), furniture(0, 'Which window'), players()),
  68: describe(
    'Close a window',
    check(0, 'Close any window of the same group'),
    furniture(0, 'Which window'),
    players(),
  ),
  77: describe(
    'Walk a pet to furniture',
    text('Name of the pet', { longest: LONGEST_NAME }),
    furniture(0, 'To which furniture'),
    players(0, 'Which pet'),
  ),
  82: {
    ...describe(
      'Choose who reads a message',
      note('Put this in a stack that starts when someone says something. It does not work for whispers.'),
      choice(
        0,
        'Colour of the sign',
        listOptions(['Blue', 'Green', 'Yellow', 'Purple', 'Red', 'Orange', 'Pink', 'Cyan', 'Grey']),
      ),
      players(0, 'Who can read it'),
    ),
    isImmediate: true,
  },
  83: describe('Give an effect', ...effectFields, players()),
};
