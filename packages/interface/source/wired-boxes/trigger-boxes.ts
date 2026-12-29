import { avatarAction } from '../wired-fields/avatar-action-field.tsx';
import { bits, check, choice, listOptions, note, number, when } from '../wired-fields/plain-fields.tsx';
import { MOST_ROWS, rows, rowText } from '../wired-fields/row-fields.tsx';
import { furniture, players, STACK_HOLDER } from '../wired-fields/source-fields.tsx';
import { inputNames } from '../wired-fields/special-fields.tsx';
import { text, textChoice } from '../wired-fields/text-fields.tsx';
import { variable } from '../wired-fields/variable-fields.tsx';
import { clockTime, LONGEST_NAME, TEAMS } from './shared-choices.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const LONGEST_KEYWORD = 100;
const LONGEST_PLACEHOLDER = 40;
const PICKED_BOXES = 1;

const playerName = text('Name of the player, empty for anyone', { longest: LONGEST_NAME });
const botName = text('Name of the bot', { longest: LONGEST_NAME });
const chests = 'Which contracts';

export const TRIGGER_BOXES: WiredDescriptions = {
  0: describe(
    'Someone says something',
    text('Keyword', { longest: LONGEST_KEYWORD }),
    choice(1, 'The text must', listOptions(['Contain the keyword', 'Be exactly the keyword', 'Be anything'])),
    check(2, 'Hide the message'),
    check(0, 'Only the owner of the room can start it'),
  ),
  1: describe('Someone walks onto furniture', furniture()),
  2: describe('Someone walks off furniture', furniture()),
  3: describe('At a set time', number(0, 'Seconds after the timers start', { least: 1, most: 1200, scale: 0.5 })),
  4: describe('Furniture changes its state', furniture()),
  6: describe('Again and again', number(0, 'Seconds between runs', { least: 1, most: 120, scale: 0.5 })),
  7: describe('Someone enters the room', playerName),
  8: describe('A game starts'),
  9: describe('A game ends'),
  10: describe(
    'A team reaches a score',
    number(0, 'Score', { least: 1, most: 1000 }),
    choice(1, 'Team', [{ value: 0, title: 'Any team' }, ...TEAMS]),
  ),
  11: describe('Furniture bumps into an avatar'),
  12: describe('Again and again, slowly', number(0, 'Seconds between runs', { least: 1, most: 120, scale: 5 })),
  13: describe('A bot reaches furniture', botName, furniture(), players(0, 'Which bot')),
  14: describe('A bot reaches an avatar', botName, players(0, 'Which bot')),
  15: describe('A counter shows a time', ...clockTime(0), furniture(0, 'Which counters')),
  16: describe('Someone does something', avatarAction),
  17: describe('A signal arrives', furniture(0, 'Which antennas')),
  18: describe('Someone clicks furniture', furniture()),
  19: describe('Again and again, fast', number(0, 'Milliseconds between runs', { least: 1, most: 10, scale: 50 })),
  20: describe(
    'Furniture gets a state',
    choice(0, 'Run for', listOptions(['Every state', 'The state it has when you save'])),
    furniture(),
  ),
  21: describe('Someone clicks a click tile', furniture(0, 'Which click tiles')),
  22: {
    ...describe(
      'A variable changes',
      choice(5, 'Watch', listOptions(['One variable', 'The variable boxes you choose'])),
      when(5, [0], [variable('Variable', { slot: 0 })]),
      check(0, 'It is created'),
      check(1, 'Its value changes'),
      when(1, [1], [bits(3, 'The value', listOptions(['Goes up', 'Goes down', 'Is set to what it was']))]),
      check(2, 'It is deleted'),
      bits(4, 'The change comes from', [
        { value: 0, title: 'This room' },
        { value: 1, title: 'Another room' },
        { value: 2, title: 'The inspection' },
        { value: 3, title: 'Outside the room' },
      ]),
    ),
    hasPicks: (numbers) => numbers[5] === PICKED_BOXES,
  },
  23: describe('Someone leaves the room', playerName),
  24: describe(
    'Someone clicks an avatar',
    check(0, 'Do not open the card of the avatar'),
    check(1, 'Do not turn towards the avatar'),
  ),
  25: describe('A transaction completes', furniture(0, chests)),
  26: describe('A transaction fails', furniture(0, chests)),
  28: describe('The room wakes up'),
  29: describe('A message arrives', note('The text arrives as $(trigger_text).'), furniture(0, 'Which links')),
  30: describe(
    'Named values arrive',
    furniture(0, 'Which links'),
    rows((row) => [
      choice(1 + row, 'Keep it as', listOptions(['A placeholder', 'A variable'])),
      when(1 + row, [0], [rowText(row, 'Placeholder', LONGEST_PLACEHOLDER)]),
      when(1 + row, [1], [variable('Variable', { slot: row, holder: STACK_HOLDER, need: 'canBeWritten' })]),
    ]),
    note(`At most ${MOST_ROWS} rows.`),
  ),
  31: describe(
    'Someone joins or leaves a group',
    choice(0, 'Run when someone', listOptions(['Joins', 'Leaves'])),
    text('Number of the group, empty for the group of this room', { longest: 10 }),
  ),
  32: describe('A window is closed', furniture(0, 'Which windows')),
  33: describe('A window gets input', inputNames, furniture(0, 'Which windows')),
  34: describe('Someone skips the camera'),
  35: describe(
    'Someone chooses a menu item',
    choice(0, 'Menu of', listOptions(['Furniture', 'An avatar'])),
    textChoice('Button', (form) => {
      const isForPlayers = form.readNumber(0) === 1;
      const items = form.box.suggestions.menuItems;
      return items
        .filter((item) => item.isForPlayers === isForPlayers)
        .map(({ buttonId }) => ({ value: buttonId, title: buttonId }));
    }),
  ),
};
