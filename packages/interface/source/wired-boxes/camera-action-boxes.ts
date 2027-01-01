import { type FieldText, ownWords } from '../wired-fields/field-text.ts';
import { caution, note, usage } from '../wired-fields/note.tsx';
import { namedNumber, number } from '../wired-fields/number-fields.tsx';

import { check, checks, radiosOf, select, titled } from '../wired-fields/plain-fields.tsx';
import { section, shownWhen } from '../wired-fields/section.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { TARGET_HOLDERS } from './shared-choices.ts';
import { describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_MOVE = 20_000;
const LONGEST_EFFECT = 60_000;
const SHORTEST_EFFECT = 1000;
const CLEAR_EFFECTS = 8;
const SHOCK = 5;
const STAYING_EFFECTS = [1, 2, 6, 9];
const FULL_CAMERA_EFFECTS = [2, 3, 9];

const EFFECTS = titled(
  [0, 1, 2, 3, 4, SHOCK, 6, CLEAR_EFFECTS, 9],
  (effect) => `wiredfurni.params.cinematic.fx.${effect}`,
);

const MOVEMENTS = titled([1, 2, 3, 4], (easing) => `wiredfurni.params.cinematic.easing.${easing}`);

const viewers = playerRow(0, 'wiredfurni.params.cinematic.viewers');

const watched = { sources: [viewers], hasOpenSources: true };

const subject = (title: FieldText, holderAt: number) => ({
  sources: [{ title, holderAt, furniture: 0, player: 1, holders: TARGET_HOLDERS }, viewers],
  hasOpenSources: true,
  hasPicksInSources: true,
});

const zoom = (at: number, title: FieldText) => namedNumber(at, title, { least: 50, most: 1600, scale: 0.01 });

const milliseconds = (at: number, title: FieldText, least = 0) => namedNumber(at, title, { least, most: LONGEST_MOVE });

const hasEffect =
  (effects: readonly number[]) =>
  (form: WiredForm): boolean =>
    effects.includes(form.readNumber(0));

const effectTime: WiredField = radiosOf(
  'wiredfurni.params.cinematic.fx.settings',
  [
    {
      value: 0,
      title: 'wiredfurni.params.cinematic.duration',
      beside: [number(1, 'wiredfurni.params.cinematic.duration', { least: SHORTEST_EFFECT, most: LONGEST_EFFECT })],
    },
    { value: 1, title: 'wiredfurni.params.cinematic.fx.duration.stay_active' },
  ],
  {
    read: (form) => (form.readNumber(1) === 0 ? 1 : 0),
    write: (form, mode) => {
      if (mode === 0 || hasEffect(STAYING_EFFECTS)(form)) form.writeNumber(1, mode === 0 ? SHORTEST_EFFECT : 0);
    },
  },
);

export const CAMERA_ACTION_BOXES: WiredDescriptions = {
  70: describeWith(
    watched,
    section('wiredfurni.params.cinematic.camera', [
      milliseconds(0, 'wiredfurni.params.cinematic.zoom_back_duration'),
      check(1, 'wiredfurni.params.cinematic.stop_effects'),
    ]),
  ),
  71: describeWith(
    watched,
    section('wiredfurni.params.cinematic.shake', [
      namedNumber(0, 'wiredfurni.params.cinematic.duration', { least: 0, most: LONGEST_EFFECT }),
      namedNumber(1, 'wiredfurni.params.cinematic.shake_strength', { least: 1, most: 20 }),
    ]),
  ),
  72: describeWith(
    subject('wiredfurni.params.cinematic.subject', 2),
    section('wiredfurni.params.cinematic.movement', [
      select(1, 'wiredfurni.params.cinematic.movement', MOVEMENTS),
      milliseconds(0, 'wiredfurni.params.cinematic.duration', 100),
    ]),
  ),
  73: describeWith(subject('wiredfurni.params.cinematic.subject', 0)),
  74: describeWith(
    watched,
    section('wiredfurni.params.cinematic.camera', [
      milliseconds(0, 'wiredfurni.params.cinematic.duration'),
      zoom(1, 'wiredfurni.params.cinematic.zoom'),
    ]),
  ),
  75: describeWith(
    watched,
    section('wiredfurni.params.cinematic.fx.type', [
      select(0, 'wiredfurni.params.cinematic.fx.type', EFFECTS),
      shownWhen(hasEffect(FULL_CAMERA_EFFECTS), [caution('wiredfurni.params.cinematic.fx.camera_control_warning')]),
    ]),
    effectTime,
    shownWhen(
      (form) => form.readNumber(0) !== CLEAR_EFFECTS,
      [namedNumber(2, 'wiredfurni.params.cinematic.fx.strength', { least: 0, most: 100 })],
    ),
    shownWhen(hasEffect([SHOCK]), [check(3, 'wiredfurni.params.cinematic.fx.shake')]),
  ),
  76: describeWith(
    watched,
    checks('wiredfurni.params.cinematic.permissions', [
      check(6, 'wiredfurni.params.cinematic.allow_skip', {
        below: [note('wiredfurni.params.cinematic.allow_skip.info')],
      }),
      check(0, 'wiredfurni.params.cinematic.allow_walking'),
      check(7, 'wiredfurni.params.cinematic.keep_room_speech_visible', {
        below: [check(1, 'wiredfurni.params.cinematic.allow_chat')],
      }),
      check(2, 'wiredfurni.params.cinematic.allow_zoom'),
      check(8, 'wiredfurni.params.cinematic.allow_clicking_users'),
      check(9, 'wiredfurni.params.cinematic.allow_clicking_furni'),
      check(5, 'wiredfurni.params.cinematic.allow_furniture_interaction'),
    ]),
    section('wiredfurni.params.cinematic.camera', [
      zoom(3, 'wiredfurni.params.cinematic.initial_zoom'),
      milliseconds(4, 'wiredfurni.params.cinematic.zoom_duration'),
    ]),
  ),
  78: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.mv.1'),
        playerRow(0, 'wiredfurni.params.sources.furni.title.mv_user2'),
      ],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    usage(ownWords('The users walk to the target furni.')),
  ),
};
