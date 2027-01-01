import { check, radioRows, select } from '../wired-fields/plain-fields.tsx';
import { section } from '../wired-fields/section.tsx';
import { carriedItem } from '../wired-fields/carried-item-field.tsx';
import { figureField } from '../wired-fields/figure-field.tsx';
import { describeBotSpeech, messageField } from '../wired-fields/message-field.tsx';
import { removeEmoji } from '../wired-fields/remove-emoji.ts';
import { optionalText, text, textBox } from '../wired-fields/text-fields.tsx';
import { playerRow } from '../wired-panel/source-rows.ts';
import { BUBBLE_WIDTHS, CARRIED_ITEMS, LONGEST_NAME } from './shared-choices.ts';
import { BOTS } from './shared-sources.ts';
import { describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_MESSAGE = 400;
const BOT_ITEMS = [1126, 1127, 1128];

const nameBox = textBox('wiredfurni.params.bot.name', { longest: LONGEST_NAME, hint: 'wiredfurni.tooltip.bot.name' });

const botName = section('wiredfurni.params.bot.name', [nameBox]);

const bot = { sources: [BOTS] };

const SECOND_VOLUMES = {
  shout: 'wiredfurni.params.shout',
  whisper: 'wiredfurni.params.whisper',
} as const;

const speech = (secondVolume: keyof typeof SECOND_VOLUMES) =>
  describeWith(
    bot,
    botName,
    section('wiredfurni.params.message', [
      messageField({
        longest: LONGEST_MESSAGE,
        part: 1,
        height: 40,
        clean: removeEmoji,
        hint: 'wiredfurni.tooltip.bot.chatmessage',
        readLook: describeBotSpeech(secondVolume),
      }),
      radioRows(0, [
        { value: 0, title: 'wiredfurni.params.talk' },
        { value: 1, title: SECOND_VOLUMES[secondVolume] },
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
  23: speech('shout'),
  24: describeWith(
    bot,
    section('wiredfurni.params.bot.name', [optionalText('wiredfurni.params.bot.usage', nameBox)]),
    carriedItem('wiredfurni.tooltip.bot.handitem', [...CARRIED_ITEMS, ...BOT_ITEMS]),
  ),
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
  26: describeWith(bot, botName, section('wiredfurni.params.capture.figure', [figureField])),
  27: speech('whisper'),
  77: describeWith(
    {
      sources: [playerRow(0, 'wiredfurni.params.sources.users.title.pets')],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    text('wiredfurni.params.pet.name', { longest: LONGEST_NAME }),
  ),
};
