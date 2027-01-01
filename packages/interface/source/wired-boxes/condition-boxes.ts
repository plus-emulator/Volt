import { carriedItem } from '../wired-fields/carried-item-field.tsx';
import { type FieldText, ownWords } from '../wired-fields/field-text.ts';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { avatarAction } from '../wired-fields/avatar-action-field.tsx';
import { number, slider, sliderOf } from '../wired-fields/number-fields.tsx';
import { bitRows, check, checks, radioRows, radios, titled } from '../wired-fields/plain-fields.tsx';
import { section } from '../wired-fields/section.tsx';
import { moment } from '../wired-fields/special-fields.tsx';
import { text, textBox, textMenu } from '../wired-fields/text-fields.tsx';
import { textModes } from '../wired-fields/text-modes.tsx';
import { timeFilter } from '../wired-fields/time-filter.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import { effectChoice, groupChoice, hasEffectFurniture } from './player-fields.ts';
import {
  ANY_TEAM,
  AVATAR_KINDS,
  CARRIED_ITEMS,
  clockTime,
  compare,
  DIRECTIONS,
  ELAPSED,
  LONGEST_NAME,
  OWN_TEAM,
  TARGET_HOLDERS,
} from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_BADGE = 100;
const MOST_USERS = 125;
const MOST_EFFECT = 10_000;

const everyOrOne = (choices: readonly FieldOption[]) => describe(radios('wiredfurni.params.requireall', 0, choices));
const nameRequired = (value: 0 | 1) => `wiredfurni.params.requireall.${value}` as const;

const snapshot = describeWith(
  { link: 'snapshot' },
  checks('wiredfurni.params.conditions', [
    check(0, 'wiredfurni.params.condition.state'),
    check(1, 'wiredfurni.params.condition.direction'),
    check(2, 'wiredfurni.params.condition.position'),
    check(3, 'wiredfurni.params.condition.altitude'),
  ]),
);

const userCount = describe(
  slider('wiredfurni.params.usercountmin', 0, { least: 0, most: MOST_USERS, name: 'value' }),
  slider('wiredfurni.params.usercountmax', 1, { least: 0, most: MOST_USERS, name: 'value' }),
);

const timer = (title: FieldText) =>
  describe(
    sliderOf(
      title,
      { least: 1, most: 1200, scale: 0.5 },
      { read: (form) => form.readNumber(0) - 1, write: (form, halves) => form.writeNumber(0, halves + 1) },
    ),
  );

const team = describe(section('wiredfurni.params.team', [radioRows(0, ANY_TEAM, 2)]));

const group = describe(groupChoice);

const badge = describe(text('wiredfurni.tooltip.badgecode', { longest: LONGEST_BADGE }));

const effectNumber = describe(
  section('wiredfurni.tooltip.effectid', [
    number(0, 'wiredfurni.tooltip.effectid', { least: 0, most: MOST_EFFECT, width: 200 }),
  ]),
);

const item = describe(carriedItem('wiredfurni.tooltip.handitem', CARRIED_ITEMS));

const action = describe(...avatarAction);

const effect = describeWith(
  {
    sources: [furnitureRow(0, 'wiredfurni.params.user_effect.fx_furniture', hasEffectFurniture)],
    hasPicksInSources: true,
  },
  effectChoice,
);

const sameKind = describeWith({
  sources: [
    furnitureRow(0, 'wiredfurni.params.sources.furni.title.match.0'),
    furnitureRow(1, 'wiredfurni.params.sources.furni.title.match.1'),
  ],
  hasOpenSources: true,
});

const avatar = describeWith(
  {
    sources: [
      playerRow(0, 'wiredfurni.params.sources.users.title.match.0'),
      playerRow(1, 'wiredfurni.params.sources.users.title.match.1'),
    ],
  },
  radios('wiredfurni.params.usertype', 0, AVATAR_KINDS),
  textModes('wiredfurni.params.picktriggerer', [
    { title: 'wiredfurni.params.anyavatar' },
    {
      title: 'wiredfurni.params.certainavatar',
      field: textBox('wiredfurni.params.certainavatar', {
        longest: LONGEST_NAME,
        hint: 'wiredfurni.tooltip.avatarname',
      }),
    },
  ]),
);

const timeZone = textMenu('wiredfurni.params.time.timezone_selection', [
  { value: '', title: ownWords('The time of the hotel') },
  ...Intl.supportedValuesOf('timeZone').map((zone) => ({ value: zone, title: ownWords(zone) })),
]);

const openWindow = describeWith(
  {
    sources: [furnitureRow(0, 'wiredfurni.params.sources.furni.title.wired_ui')],
    hasOpenSources: true,
    hasPicksInSources: true,
  },
  checks('wired.ui.window_id', [check(0, 'wiredfurni.params.ui_is_open.option')], 'folded'),
);

const camera = describeWith({ hasOpenSources: true });

export const CONDITION_BOXES: WiredDescriptions = {
  0: snapshot,
  1: everyOrOne([
    { value: 0, title: 'wiredfurni.params.requireall.2' },
    { value: 1, title: 'wiredfurni.params.requireall.3' },
  ]),
  2: describe(),
  3: timer('wiredfurni.params.allowafter2'),
  4: timer('wiredfurni.params.allowbefore2'),
  5: userCount,
  6: team,
  7: everyOrOne(titled([0, 1], nameRequired)),
  8: sameKind,
  10: group,
  11: badge,
  12: effectNumber,
  13: snapshot,
  14: describe(
    radios('wiredfurni.params.requireall', 0, [
      { value: 1, title: 'wiredfurni.params.not_requireall.2' },
      { value: 0, title: 'wiredfurni.params.not_requireall.3' },
    ]),
  ),
  15: describe(),
  16: userCount,
  17: team,
  18: everyOrOne(titled([0, 1], (value) => `wiredfurni.params.not_requireall.${value}`)),
  19: sameKind,
  21: group,
  22: badge,
  23: effectNumber,
  24: describe(moment('wiredfurni.params.startdate', 0), moment('wiredfurni.params.enddate', 1)),
  25: item,
  26: avatar,
  27: avatar,
  28: describe(
    timeFilter('wiredfurni.params.time.hour_selection', { usedAt: 2, firstAt: 7, least: 0, most: 23 }),
    timeFilter('wiredfurni.params.time.minute_selection', { usedAt: 1, firstAt: 5, least: 0, most: 59 }),
    timeFilter('wiredfurni.params.time.second_selection', { usedAt: 0, firstAt: 3, least: 0, most: 59 }),
    timeZone,
  ),
  29: describe(
    section('wiredfurni.params.time.weekday_selection', [
      bitRows(
        2,
        titled([1, 2, 3, 4, 5, 6, 7], (value) => `wiredfurni.params.time.weekday.${value}`).map(({ title, value }) => ({
          title,
          value: value - 1,
        })),
        2,
      ),
    ]),
    timeFilter('wiredfurni.params.time.day_selection', { usedAt: 0, firstAt: 3, least: 1, most: 31 }),
    section('wiredfurni.params.time.month_selection', [
      bitRows(
        5,
        titled([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], (value) => `wiredfurni.params.time.month.${value}`).map(
          ({ title, value }) => ({
            title,
            value: value - 1,
          }),
        ),
        3,
      ),
    ]),
    timeFilter('wiredfurni.params.time.year_selection', { usedAt: 1, firstAt: 6, least: 0, most: 9999 }),
    timeZone,
  ),
  30: item,
  31: describe(
    section('wiredfurni.params.team', [radioRows(0, OWN_TEAM, 2)]),
    section('wiredfurni.params.placement_selection', [
      radioRows(
        1,
        titled([1, 2, 3, 4], (place) => `wiredfurni.params.placement.${place}`).map(({ title }, value) => ({
          title,
          value,
        })),
        4,
      ),
    ]),
  ),
  32: action,
  33: action,
  34: describe(
    section('wiredfurni.params.team', [radioRows(0, OWN_TEAM, 2)]),
    compare(2),
    slider('wiredfurni.params.setscore2', 1, { least: 0, most: 1000 }),
  ),
  35: describe(compare(3), ...clockTime(0, ELAPSED)),
  36: describe(compare(1), slider('wiredfurni.params.setaltitude', 0, { least: 0, most: 8000, scale: 0.01 })),
  37: describe(section('wiredfurni.params.direction_selection', [bitRows(0, DIRECTIONS, 4)])),
  38: describeWith(
    {
      sources: [
        {
          title: 'wiredfurni.params.sources.merged.title',
          holderAt: 0,
          furniture: 0,
          player: 0,
          holders: TARGET_HOLDERS,
        },
      ],
      hasOpenSources: true,
    },
    compare(2),
    slider('wiredfurni.params.setamount2', 1, { least: 0, most: 100 }),
  ),
  39: describe(),
  44: describe(slider('wiredfurni.params.level_selection', 0, { least: 1, most: 30 }), compare(1)),
  47: openWindow,
  48: camera,
  49: effect,
  50: openWindow,
  51: camera,
  52: effect,
};
