import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import type { ColorOption } from '../color-choice/color-choice.tsx';
import {
  check,
  choice,
  color,
  type LinkedChoice,
  linkedChoice,
  listOptions,
  note,
  when,
} from '../wired-fields/plain-fields.tsx';
import { holder, players } from '../wired-fields/source-fields.tsx';
import { describe, type WiredDescriptions } from './wired-description.ts';

const TARGETS = [FURNITURE_HOLDER, PLAYER_HOLDER];
const TINT = 3;
const BRIGHTEN = 4;
const YELLOW = 0xffea00;

const HIGHLIGHTS: readonly { readonly title: string; readonly strengths: readonly number[] }[] = [
  { title: 'Outline', strengths: [0, 100] },
  { title: 'Soft glow', strengths: [0, 100] },
  { title: 'Darken', strengths: [0] },
  { title: 'Colour', strengths: [0, 25, 50, 75, 100] },
  { title: 'Brighten', strengths: [0, 38] },
  { title: 'Neon', strengths: [0, 100] },
];

const HIGHLIGHT_CHOICES: readonly LinkedChoice[] = HIGHLIGHTS.map(({ strengths, title }, value) => ({
  value,
  title,
  follow: (numbers) => {
    const fitted = numbers.with(2, strengths.at(-1) ?? 0).with(3, YELLOW);
    return value === BRIGHTEN ? fitted.with(4, 1) : fitted;
  },
}));

const TINT_COLORS: readonly ColorOption[] = [
  { name: 'Yellow', hexCode: 'ffea00' },
  { name: 'Lemon', hexCode: 'ffef2e' },
  { name: 'Amber', hexCode: 'ffb700' },
  { name: 'Orange', hexCode: 'ff8a00' },
  { name: 'Coral', hexCode: 'ff5a36' },
  { name: 'Red', hexCode: 'ff3030' },
  { name: 'Raspberry', hexCode: 'ff3377' },
  { name: 'Pink', hexCode: 'ff55bb' },
  { name: 'Magenta', hexCode: 'f030d8' },
  { name: 'Purple', hexCode: 'b844ff' },
  { name: 'Violet', hexCode: '7848ff' },
  { name: 'Indigo', hexCode: '465cff' },
  { name: 'Blue', hexCode: '248cff' },
  { name: 'Sky blue', hexCode: '20bfff' },
  { name: 'Cyan', hexCode: '20e5f0' },
  { name: 'Teal', hexCode: '18d9b0' },
  { name: 'Emerald', hexCode: '20cc68' },
  { name: 'Green', hexCode: '50e030' },
  { name: 'Lime', hexCode: 'a0ed20' },
  { name: 'Light pink', hexCode: 'fca5da' },
  { name: 'Brown', hexCode: 'bb8d59' },
];

const EASINGS = listOptions(['At once', 'Evenly', 'Slow at the start', 'Slow at the end', 'Slow at both ends']);
const audience = choice(0, 'Seen by', listOptions(['The avatars you choose', 'Everyone, also who comes later']));
const viewers = when(0, [0], [players(0, 'Who sees it')]);
const target = (at: number) => holder('Of', { at, furniture: 0, player: 1, holders: TARGETS });

export const LOOK_ACTION_BOXES: WiredDescriptions = {
  61: describe(
    'Show or hide things',
    target(4),
    choice(1, 'Make them', [
      { value: 0, title: 'Visible' },
      { value: 100, title: 'Invisible' },
    ]),
    check(2, 'Clicks pass through'),
    choice(3, 'Change', EASINGS),
    audience,
    viewers,
  ),
  62: describe(
    'Highlight things',
    target(6),
    linkedChoice(1, 'Highlight', HIGHLIGHT_CHOICES),
    choice(2, 'Strength', (form) =>
      (HIGHLIGHTS[form.readNumber(1)]?.strengths ?? []).map((strength) => ({
        value: strength,
        title: strength === 0 ? 'Off' : `${strength} %`,
      })),
    ),
    when(1, [0, 1, 5], [color(3, [{ name: 'White', hexCode: 'ffffff' }, ...TINT_COLORS])]),
    when(1, [TINT], [color(3, TINT_COLORS), note('A steady colour only works on Builders Club furniture.')]),
    check(4, 'Pulse'),
    choice(5, 'Change', EASINGS),
    audience,
    viewers,
  ),
};
