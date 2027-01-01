import type { AmountRow } from '../wired-fields/amount-row.ts';
import type { ColorOption } from '../color-choice/color-choice.tsx';
import type { FieldText } from '../wired-fields/field-text.ts';
import { usage, warning } from '../wired-fields/note.tsx';
import { slider } from '../wired-fields/number-fields.tsx';
import {
  check,
  checks,
  indexedColor,
  menu,
  radioRows,
  radios,
  select,
  selectOf,
  titled,
} from '../wired-fields/plain-fields.tsx';
import { rows, rowText } from '../wired-fields/row-fields.tsx';
import { enabledWhen, type Fold, refusedWhen, section, when } from '../wired-fields/section.tsx';
import { describeNotice, messageBox } from '../wired-fields/message-field.tsx';
import { removeEmoji } from '../wired-fields/remove-emoji.ts';
import { text } from '../wired-fields/text-fields.tsx';
import { amountInput, variableSelect } from '../wired-fields/variable-fields.tsx';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { furnitureRow, playerRow, type SourceRow } from '../wired-panel/source-rows.ts';
import { BUBBLE_WIDTHS, EVERY_HOLDER, REFERENCE_TITLE } from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_MESSAGE = 400;
const SIGN_COLORS: readonly ColorOption[] = [
  { name: 'Blue', hexCode: '64b5f6' },
  { name: 'Green', hexCode: '66cdaa' },
  { name: 'Yellow', hexCode: 'f3c447' },
  { name: 'Purple', hexCode: 'b39ddb' },
  { name: 'Red', hexCode: 'ef8f8f' },
  { name: 'Orange', hexCode: 'f3a261' },
  { name: 'Pink', hexCode: 'dd88bc' },
  { name: 'Cyan', hexCode: '4fcbd3' },
  { name: 'Grey', hexCode: 'e5e9ef' },
];
const LONGEST_ROW_TEXT = 200;
const NUMBERS_PER_ROW = 3;

const NOTICE_STYLES = titled(
  [34, 200, 201, 202, 210, 211, 212, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 250, 251, 252],
  (value) => `wiredfurni.params.show_message.style_selection.${value}`,
);

const logBox = describeWith(
  { link: 'log' },
  menu(
    'wiredfurni.params.write_to_logs.log_level.title',
    0,
    titled([0, 1, 2, 3], (value) => `wiredmenu.logs_overview.log_level.${value}`),
  ),
  text('wiredfurni.params.write_to_logs.log_message.title', { longest: LONGEST_MESSAGE }),
);

const windowBox = (group: FieldText, option: FieldText, fold?: Fold) =>
  describeWith(
    {
      sources: [furnitureRow(0, 'wiredfurni.params.sources.furni.title.wired_ui')],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    checks(group, [check(0, option)], fold),
  );

const links = furnitureRow(0, 'wiredfurni.params.link.endpoints');

const MOST_ROWS = 12;
const MOST_MESSAGE_BYTES = 1000;

const countBytes = (words: string): number => new TextEncoder().encode(words).length;

const sentValue = (row: number): AmountRow => {
  const optionAt = 1 + row * NUMBERS_PER_ROW;
  return {
    title: REFERENCE_TITLE,
    optionAt,
    numberAt: optionAt + 1,
    holderAt: optionAt + 2,
    furniture: row + 1,
    player: row,
    slot: row,
    holders: EVERY_HOLDER,
    need: 'hasValue',
    isUsed: (form) => row < form.readNumber(0) && [1, 2].includes(form.readNumber(optionAt)),
  };
};

const listRowSources = (): readonly SourceRow[] => Array.from({ length: MOST_ROWS }, (_unused, row) => sentValue(row));

const SENT_VALUES = [
  { value: 0, title: 'wiredfurni.params.link.source.number' },
  { value: 2, title: 'wiredfurni.params.link.source.variable_text' },
  { value: 3, title: 'wiredfurni.params.link.source.message' },
] as const;

const isOwnMessage = (form: WiredForm): boolean => form.readNumber(0) === 1;

export const MESSAGE_ACTION_BOXES: WiredDescriptions = {
  7: describe(
    usage('wiredfurni.params.show_message.usage_info', 'folded'),
    messageBox({ longest: LONGEST_MESSAGE, height: 40, readLook: describeNotice, clean: removeEmoji }),
    section(
      'wiredfurni.params.show_message.visibility_selection.title',
      [
        radioRows(
          0,
          titled([0, 1], (value) => `wiredfurni.params.show_message.visibility_selection.${value}`),
        ),
      ],
      'folded',
    ),
    section(
      'wiredfurni.params.show_message.style_selection.title',
      [select(1, 'wiredfurni.params.show_message.style_selection.title', NOTICE_STYLES)],
      'folded',
    ),
    section(
      'wiredfurni.params.show_message.bubble_width.title',
      [select(2, 'wiredfurni.params.show_message.bubble_width.title', BUBBLE_WIDTHS)],
      'folded',
    ),
  ),
  19: describe(text('wiredfurni.params.message', { longest: 100 })),
  20: describe(
    text('wiredfurni.params.message', { longest: 100 }),
    slider('wiredfurni.params.length.minutes', 0, { least: 0, most: 10, name: 'minutes' }),
  ),
  49: logBox,
  50: logBox,
  63: describeWith(
    { sources: [links], hasPicksInSources: true },
    radios('wiredfurni.params.link.message_source', 0, [
      { value: 0, title: 'wiredfurni.params.link.from_trigger' },
      { value: 1, title: 'wiredfurni.params.link.custom_message' },
    ]),
    refusedWhen(
      (form) => countBytes(form.settings().text) > MOST_MESSAGE_BYTES,
      'wiredfurni.params.link.message_too_large',
    ),
    enabledWhen(isOwnMessage, [messageBox({ longest: 1000, height: 60, isUsed: isOwnMessage })]),
  ),
  64: describeWith(
    { sources: [links, ...listRowSources()], hasPicksInSources: true, width: 1.4 },
    ...rows((row) => {
      const value = sentValue(row);
      const at = value.optionAt;
      return {
        beside: selectOf('wiredfurni.params.link.source', SENT_VALUES, {
          read: (form) => (form.readNumber(at) === 1 ? 0 : form.readNumber(at)),
          write: (form, chosen) => form.writeNumber(at, chosen),
        }),
        below: [
          when(at, [0, 1], [amountInput(value, 'wiredfurni.params.link.value')]),
          when(at, [2], [variableSelect({ slot: row, holderAt: at + 2, need: 'hasValue' })]),
          when(at, [3], [rowText(row, 'wiredfurni.params.link.message', LONGEST_ROW_TEXT)]),
        ],
      };
    }),
  ),
  67: windowBox('wired.ui.replacement', 'wiredfurni.params.open_ui.option'),
  68: windowBox('wired.ui.window_id', 'wiredfurni.params.close_ui.option', 'folded'),
  82: describeWith(
    {
      sources: [playerRow(0, 'wiredfurni.params.speech_visibility.audience')],
      hasOpenSources: true,
      isImmediate: true,
    },
    warning('wiredfurni.params.speech_visibility.warning'),
    usage('wiredfurni.params.speech_visibility.usage_info'),
    section('wiredfurni.params.speech_visibility.indicator_color', [indexedColor(0, SIGN_COLORS)]),
  ),
};
