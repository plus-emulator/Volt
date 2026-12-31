import type { FieldText } from '../wired-fields/field-text.ts';
import { check, menu, radioRows, select } from '../wired-fields/plain-fields.tsx';
import { section } from '../wired-fields/section.tsx';
import { ownFigureButton } from '../wired-fields/special-fields.tsx';
import { longTextBox, placeholderNames, text, textBox } from '../wired-fields/text-fields.tsx';
import { playerRow } from '../wired-panel/source-rows.ts';
import { BUBBLE_WIDTHS, CARRIED_ITEMS, LONGEST_NAME } from './shared-choices.ts';
import { describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_MESSAGE = 400;

const nameBox = textBox('wiredfurni.params.bot.name', { longest: LONGEST_NAME, hint: 'wiredfurni.tooltip.bot.name' });

const botName = section('wiredfurni.params.bot.name', [nameBox]);

const bot = { sources: [playerRow(0, 'wiredfurni.params.sources.users.title.bots')] };

const speech = (secondVolume: FieldText) =>
  describeWith(
    bot,
    botName,
    section('wiredfurni.params.message', [
      longTextBox('wiredfurni.params.message', {
        longest: LONGEST_MESSAGE,
        part: 1,
        rows: 8,
        hint: 'wiredfurni.tooltip.bot.chatmessage',
      }),
      placeholderNames,
      radioRows(0, [
        { value: 0, title: 'wiredfurni.params.talk' },
        { value: 1, title: secondVolume },
      ]),
      check(2, 'wiredfurni.params.bot_talk.hide_bot_name'),
    ]),
    section(
      'wiredfurni.params.show_message.bubble_width.title',
      [select(1, 'wiredfurni.params.show_message.bubble_width.title', BUBBLE_WIDTHS)],
      'folded',
    ),
  );

export const BOT_ACTION_BOXES: WiredDescriptions = {
  21: describeWith(bot, botName),
  22: describeWith(bot, botName),
  23: speech('wiredfurni.params.shout'),
  24: describeWith(bot, botName, menu('wiredfurni.params.handitem', 0, CARRIED_ITEMS)),
  25: describeWith(
    bot,
    section('wiredfurni.params.bot.name', [
      nameBox,
      radioRows(0, [
        { value: 1, title: 'wiredfurni.params.start.following' },
        { value: 0, title: 'wiredfurni.params.stop.following' },
      ]),
    ]),
  ),
  26: describeWith(
    bot,
    botName,
    section('wiredfurni.params.capture.figure', [
      textBox('wiredfurni.params.capture.figure', { longest: 500, part: 1 }),
      ownFigureButton,
    ]),
  ),
  27: speech('wiredfurni.params.whisper'),
  77: describeWith(
    {
      sources: [playerRow(0, 'wiredfurni.params.sources.users.title.pets')],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    text('wiredfurni.params.pet.name', { longest: LONGEST_NAME }),
  ),
};
