import { PLAYER_HOLDER } from '@volt/world';
import { type FieldText, filled } from '../wired-fields/field-text.ts';
import type { ColorOption } from '../color-choice/color-choice.tsx';
import { caution } from '../wired-fields/note.tsx';
import {
  check,
  checks,
  color,
  type LinkedChoice,
  linkedMenu,
  menu,
  menuOf,
  radios,
  titled,
} from '../wired-fields/plain-fields.tsx';
import { enabledWhen, section, shownWhen, when } from '../wired-fields/section.tsx';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { playerRow } from '../wired-panel/source-rows.ts';
import { TARGET_HOLDERS } from './shared-choices.ts';
import { type BoxLook, describeWith, type WiredDescriptions } from './wired-description.ts';

const DARKEN = 2;
const TINT = 3;
const BRIGHTEN = 4;
const BRIGHT = 38;
const PULSE = 1;
const CHOSEN_USERS = 0;
const EVERYONE = 1;

const HIGHLIGHTS = [
  { value: 0, strengths: [0, 100] },
  { value: 1, strengths: [0, 100] },
  { value: DARKEN, strengths: [0] },
  { value: TINT, strengths: [0, 25, 50, 75, 100] },
  { value: BRIGHTEN, strengths: [0, BRIGHT] },
  { value: 5, strengths: [0, 100] },
] as const;

const findNearest = (strengths: readonly number[], wanted: number): number =>
  strengths.reduce((nearest, strength) =>
    Math.abs(strength - wanted) <= Math.abs(nearest - wanted) ? strength : nearest,
  );

const HIGHLIGHT_CHOICES: readonly LinkedChoice[] = HIGHLIGHTS.map(({ strengths, value }) => ({
  value,
  title: `wiredfurni.params.set_furni_highlight.type.${value}`,
  follow: (numbers, previous) => {
    const [, , strength = 0] = numbers;
    const shown = previous === BRIGHTEN ? strength * 2 : strength;
    const fitted = numbers.with(2, value === BRIGHTEN && shown > 0 ? BRIGHT : findNearest(strengths, shown));
    return value === BRIGHTEN ? fitted.with(4, PULSE) : fitted;
  },
}));

const TINT_COLORS: readonly ColorOption[] = [
  { name: 'Yellow', hexCode: 'ffef2e' },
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

const VISIBILITY_EASINGS = titled(
  [0, 1, 2, 3, 4],
  (easing) => `wiredfurni.params.set_furni_transparency.easing.${easing}`,
);
const HIGHLIGHT_EASINGS = titled([0, 1, 2, 3, 4], (easing) => `wiredfurni.params.set_furni_highlight.easing.${easing}`);

const explained = new WeakSet<WiredForm>();

const explainReload = (form: WiredForm): void => {
  if (explained.has(form) || form.box.settings.numbers[0] === EVERYONE) return;
  explained.add(form);
  form.controls.showAlert(
    form.text('wiredfurni.params.furni_visualization.audience.everyone_info.title'),
    form.text('wiredfurni.params.furni_visualization.audience.everyone_info.body'),
  );
};

const audience = menuOf(
  'wiredfurni.params.furni_visualization.audience',
  [
    { value: CHOSEN_USERS, title: 'wiredfurni.params.furni_visualization.audience.selected_users' },
    { value: EVERYONE, title: 'wiredfurni.params.furni_visualization.audience.everyone' },
  ],
  {
    read: (form) => form.readNumber(0),
    write: (form, chosen) => {
      form.writeNumber(0, chosen);
      if (chosen === EVERYONE) explainReload(form);
    },
  },
);

const nameStrength = (strength: number, position: number, isGraded: boolean): FieldText => {
  if (strength === 0) return 'wiredfurni.params.set_furni_highlight.off';
  return isGraded
    ? filled('wiredfurni.params.set_furni_highlight.level', { level: position })
    : 'wiredfurni.params.set_furni_highlight.on';
};

const look = (holderAt: number): BoxLook => ({
  sources: [
    {
      title: 'wiredfurni.params.sources.merged.title.target',
      holderAt,
      furniture: 0,
      player: 1,
      holders: TARGET_HOLDERS,
    },
    playerRow(0, 'wiredfurni.params.furni_visualization.audience', (form) => form.readNumber(0) === CHOSEN_USERS),
  ],
  hasOpenSources: true,
  hasPicksInSources: true,
});

export const LOOK_ACTION_BOXES: WiredDescriptions = {
  61: describeWith(
    look(4),
    audience,
    radios('wiredfurni.params.set_furni_transparency.visibility', 1, [
      { value: 0, title: 'wiredfurni.params.set_furni_transparency.visible' },
      { value: 100, title: 'wiredfurni.params.set_furni_transparency.invisible' },
    ]),
    checks('wiredfurni.params.set_furni_transparency.click_handling', [
      check(2, 'wiredfurni.params.set_furni_transparency.allow_click_through'),
    ]),
    menu('wiredfurni.params.set_furni_transparency.easing', 3, VISIBILITY_EASINGS),
  ),
  62: describeWith(
    look(6),
    audience,
    linkedMenu('wiredfurni.params.set_furni_highlight.type', 1, HIGHLIGHT_CHOICES),
    shownWhen(
      (form) => form.readNumber(1) === TINT && form.readNumber(6) !== PLAYER_HOLDER,
      [caution('wiredfurni.params.set_furni_highlight.normal_furni_warning')],
    ),
    menu('wiredfurni.params.set_furni_highlight.strength', 2, (form) => {
      const strengths = HIGHLIGHTS[form.readNumber(1)]?.strengths ?? [];
      return strengths.map((strength, position) => ({
        value: strength,
        title: nameStrength(strength, position, strengths.length > 2),
      }));
    }),
    enabledWhen(
      (form) => ![DARKEN, BRIGHTEN].includes(form.readNumber(1)),
      [
        section('wiredfurni.params.set_furni_highlight.color', [
          when(1, [0, 1, 2, BRIGHTEN, 5], [color(3, [{ name: 'White', hexCode: 'ffffff' }, ...TINT_COLORS])]),
          when(1, [TINT], [color(3, TINT_COLORS)]),
        ]),
      ],
    ),
    menu('wiredfurni.params.set_furni_highlight.animation', 4, (form) => [
      ...(form.readNumber(1) === BRIGHTEN
        ? []
        : [{ value: 0, title: 'wiredfurni.params.set_furni_highlight.animation.0' } as const]),
      { value: PULSE, title: 'wiredfurni.params.set_furni_highlight.animation.1' } as const,
    ]),
    enabledWhen(
      (form) => form.readNumber(4) !== PULSE,
      [menu('wiredfurni.params.set_furni_highlight.easing', 5, HIGHLIGHT_EASINGS)],
    ),
  ),
};
