import { ownWords } from '../wired-fields/field-text.ts';
import { LARGEST_INTEGER } from '../integer-limits.ts';
import { note, usage } from '../wired-fields/note.tsx';
import { namedNumber } from '../wired-fields/number-fields.tsx';
import { check, checks, linkedRadios } from '../wired-fields/plain-fields.tsx';
import { webKey, webPermissions } from '../wired-fields/web-key-fields.tsx';
import { longText, textBox, variableName } from '../wired-fields/text-fields.tsx';
import { CONTEXT_MENU_ITEM } from './context-menu-box.ts';
import { LONGEST_NAME } from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_VALUE = 1000;
const LONGEST_ACHIEVEMENTS = 2000;

export const ROOM_ADDON_BOXES: WiredDescriptions = {
  2000: describe(
    variableName('wiredfurni.params.texts.placeholder_name', { longest: LONGEST_NAME, mark: '$' }),
    linkedRadios('wiredfurni.params.choose_type', 0, [
      {
        value: 0,
        title: 'wiredfurni.params.from_value',
        follow: (numbers) => numbers.with(2, 0),
        below: [textBox('wiredfurni.params.from_value', { longest: LONGEST_VALUE, part: 1 })],
      },
      {
        value: 1,
        title: 'wiredfurni.params.from_another_room',
        follow: (numbers) => numbers,
        below: [
          namedNumber(2, ownWords('Number of the room:'), { least: 0, most: LARGEST_INTEGER }),
          note(ownWords('That room needs a placeholder with the same name.')),
        ],
      },
    ]),
  ),
  2001: describe(
    longText('wiredfurni.params.achievement_enabler', {
      longest: LONGEST_ACHIEVEMENTS,
      height: 60,
      hint: 'wiredfurni.params.achievement_enabler.placeholder',
    }),
  ),
  2002: describeWith(
    { width: 1.4 },
    usage('wiredfurni.params.web_api.usage_info'),
    webKey('wiredfurni.params.web_api.read.title', true),
    webKey('wiredfurni.params.web_api.write.title', false),
    webPermissions,
  ),
  2003: describeWith(
    { hasPicks: () => true },
    checks('wiredfurni.params.link_speaker.speak_for', [
      check(0, 'wiredfurni.params.link_speaker.message'),
      check(1, 'wiredfurni.params.link_speaker.dataframe'),
    ]),
  ),
  2004: CONTEXT_MENU_ITEM,
};
