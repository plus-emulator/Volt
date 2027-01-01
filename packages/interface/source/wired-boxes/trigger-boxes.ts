import { PLAYER_HOLDER } from '@volt/world';
import { ownWords } from '../wired-fields/field-text.ts';
import { avatarAction } from '../wired-fields/avatar-action-field.tsx';
import { STACK_HOLDER } from '../wired-fields/holder-choice.tsx';
import { menuLink, note, usage } from '../wired-fields/note.tsx';
import { slider } from '../wired-fields/number-fields.tsx';
import { bitRows, check, checks, radioRows, radios, select, titled } from '../wired-fields/plain-fields.tsx';
import { rows, rowText } from '../wired-fields/row-fields.tsx';
import { section, when } from '../wired-fields/section.tsx';
import { inputNames } from '../wired-fields/special-fields.tsx';
import { text, textMenu } from '../wired-fields/text-fields.tsx';
import { variable, variableSelect } from '../wired-fields/variable-fields.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import { groupChoice } from './player-fields.ts';
import { ANY_TEAM, clockTime, ELAPSED, LONGEST_NAME, TARGET_HOLDERS } from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_KEYWORD = 100;
const LONGEST_PLACEHOLDER = 40;
const PICKED_BOXES = 1;
const NOT_CHOSEN = { value: '', title: 'wiredfurni.context_menu.unconfigured' } as const;
const DESTINATIONS = [
  { value: 0, title: 'wiredfurni.params.link.destination.placeholder' },
  { value: 1, title: 'wiredfurni.params.link.destination.variable' },
] as const;

const botName = text('wiredfurni.params.bot.name', { longest: LONGEST_NAME, hint: 'wiredfurni.tooltip.botname' });
const bot = playerRow(0, 'wiredfurni.params.sources.users.title.bots');
const windows = {
  sources: [furnitureRow(0, 'wiredfurni.params.sources.furni.title.wired_ui')],
  hasOpenSources: true,
  hasPicksInSources: true,
};
const links = {
  sources: [furnitureRow(0, 'wiredfurni.params.link.endpoints')],
  hasOpenSources: true,
  hasPicksInSources: true,
};

export const TRIGGER_BOXES: WiredDescriptions = {
  0: describe(
    text('wiredfurni.params.whatissaid', { longest: LONGEST_KEYWORD, hint: 'wiredfurni.tooltip.chatinput' }),
    radios('wiredfurni.params.chattriggertype', 1, [
      { value: 0, title: 'wiredfurni.params.chatcontains' },
      { value: 1, title: 'wiredfurni.params.exactmatch' },
      { value: 2, title: 'wiredfurni.params.allmatch' },
    ]),
    checks('wiredfurni.params.select_options', [
      check(2, 'wiredfurni.params.chat.hide'),
      check(0, 'wiredfurni.params.chat.onlyowner'),
    ]),
  ),
  1: describe(),
  2: describe(),
  3: describe(slider('wiredfurni.params.settime2', 0, { least: 1, most: 1200, scale: 0.5 })),
  4: describe(),
  6: describe(slider('wiredfurni.params.settime3', 0, { least: 1, most: 120, scale: 0.5 })),
  7: describe(
    text('wiredfurni.params.enteravatarname', { longest: LONGEST_NAME, hint: 'wiredfurni.tooltip.avatarname' }),
  ),
  8: describe(),
  9: describe(),
  10: describe(
    section('wiredfurni.params.team', [radioRows(1, ANY_TEAM, 2)]),
    slider('wiredfurni.params.setscore2', 0, { least: 1, most: 1000 }),
  ),
  11: describe(),
  12: describe(slider('wiredfurni.params.settime3', 0, { least: 1, most: 120, scale: 5 })),
  13: describeWith({ sources: [bot] }, botName),
  14: describeWith({ sources: [bot] }, botName),
  15: describe(...clockTime(0, ELAPSED)),
  16: describe(...avatarAction),
  17: describe(),
  18: describe(),
  19: describe(slider('wiredfurni.params.setshorttime', 0, { least: 1, most: 10, scale: 50, name: 'ms' })),
  20: describe(
    radios(
      'wiredfurni.params.select_options',
      0,
      titled([1, 0], (value) => `wiredfurni.params.state_trigger.${value}`),
    ),
  ),
  21: describe(),
  22: describeWith(
    { hasPicks: (numbers) => numbers[5] === PICKED_BOXES },
    radios('wiredfurni.params.variables.trigger_mode', 5, [
      { value: 0, title: 'wiredfurni.params.variables.trigger_mode.0' },
      { value: PICKED_BOXES, title: 'wiredfurni.params.variables.trigger_mode.1' },
    ]),
    when(5, [0], [variable({ slot: 0 })]),
    checks(
      'wiredfurni.params.variables.trigger_options',
      [
        check(0, 'wiredfurni.params.variables.trigger_options.0'),
        check(1, 'wiredfurni.params.variables.trigger_options.1', {
          below: [
            bitRows(
              3,
              titled([0, 1, 2], (value) => `wiredfurni.params.variables.trigger_options.1.${value}`),
            ),
          ],
        }),
        check(2, 'wiredfurni.params.variables.trigger_options.2'),
      ],
      'folded',
    ),
    section(
      'wiredfurni.params.variables.trigger_origin',
      [
        bitRows(4, [
          { value: 0, title: 'wiredfurni.params.variables.trigger_origin.0' },
          { value: 1, title: 'wiredfurni.params.variables.trigger_origin.1' },
          {
            value: 2,
            title: 'wiredfurni.params.variables.trigger_origin.2',
            below: [note('wiredfurni.params.variables.trigger_origin.2.info')],
          },
          {
            value: 3,
            title: 'wiredfurni.params.variables.trigger_origin.3',
            below: [note('wiredfurni.params.variables.trigger_origin.3.info')],
          },
        ]),
      ],
      'folded',
    ),
  ),
  23: describe(),
  24: describe(
    checks('wiredfurni.params.click_user.settings', [
      check(0, 'wiredfurni.params.click_user.block_menu_open'),
      check(1, 'wiredfurni.params.click_user.do_not_rotate'),
    ]),
  ),
  25: describe(usage('wiredfurni.params.transaction_complete.usage_info')),
  26: describe(
    usage('wiredfurni.params.transaction_failed.usage_info'),
    menuLink('open/variable_overview/@event.transaction_failed.reason'),
  ),
  28: describeWith({ width: 1.5 }, usage('wiredfurni.params.room_initialized.usage_info')),
  29: describeWith(links, usage('wiredfurni.params.link.receive_message_info')),
  30: describeWith(
    { ...links, width: 1.4 },
    ...rows((row) => ({
      beside: select(1 + row, 'wiredfurni.params.link.destination', DESTINATIONS),
      below: [
        when(1 + row, [0], [rowText(row, 'wiredfurni.params.link.placeholder', LONGEST_PLACEHOLDER)]),
        when(1 + row, [1], [variableSelect({ slot: row, holder: STACK_HOLDER, need: 'canBeWritten' })]),
      ],
    })),
  ),
  31: describe(
    groupChoice,
    radios('wiredfurni.params.group_membership_change', 0, [
      { value: 0, title: 'wiredfurni.params.group_membership_change.join' },
      { value: 1, title: 'wiredfurni.params.group_membership_change.leave' },
    ]),
  ),
  32: describeWith(windows),
  33: describeWith({ ...windows, width: 1.2 }, inputNames),
  34: describe(),
  35: describeWith(
    { hasPicksInSources: true, holder: { holderAt: 0, holders: TARGET_HOLDERS } },
    textMenu('wiredfurni.context_menu.id', (form) => {
      const isForPlayers = form.readNumber(0) === PLAYER_HOLDER;
      return [
        NOT_CHOSEN,
        ...form.box.suggestions.menuItems
          .filter((item) => item.isForPlayers === isForPlayers)
          .map(({ buttonId }) => ({ value: buttonId, title: ownWords(buttonId) })),
      ];
    }),
  ),
};
