import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { ownWords } from '../wired-fields/field-text.ts';
import { note, usage } from '../wired-fields/note.tsx';
import { namedNumber, number, slider, sliderOf } from '../wired-fields/number-fields.tsx';
import { check, checks, menu, radioRows, radios, radiosOf, select, titled } from '../wired-fields/plain-fields.tsx';
import { enabledWhen, section, shownWhen } from '../wired-fields/section.tsx';
import { longTextBox, namedText, text } from '../wired-fields/text-fields.tsx';
import { amount } from '../wired-fields/variable-fields.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { effectChoice, groupNumber, hasEffectFurniture } from './player-fields.ts';
import { DIRECTIONS, referTo, TEAMS } from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_CODE = 100;
const LONGEST_REWARDS = 2000;
const ENDLESS_TIMES = 11;

const TURNS: readonly FieldOption[] = [
  { value: -1, title: 'wiredfurni.params.rotatefurni.0', isWholeRow: true },
  ...DIRECTIONS,
  { value: 9, title: 'wiredfurni.params.rotatefurni.1', icon: 'turn-cw' },
  { value: 10, title: 'wiredfurni.params.rotatefurni.2', icon: 'turn-ccw' },
];

const scoreOf = (least: number) =>
  referTo({ optionAt: 1, numberAt: 2, holderAt: 3, slot: 0, furniture: 0, player: 1, need: 'hasValue', least });

const progress = scoreOf(0);

const score = scoreOf(1);

const givePoints = (form: WiredForm, points: number, isTaken: boolean): void =>
  form.writeNumber(0, isTaken ? -points : points);

const isTakingPoints = (form: WiredForm): boolean => form.readNumber(0) < 0;

const timesInGame = sliderOf(
  'wiredfurni.params.settimesingame',
  { least: 1, most: ENDLESS_TIMES, name: 'times', nameValue: (times) => (times === ENDLESS_TIMES ? '∞' : times) },
  {
    read: (form) => form.readNumber(1) || ENDLESS_TIMES,
    write: (form, times) => form.writeNumber(1, times === ENDLESS_TIMES ? 0 : times),
  },
);

const pointFields = [
  sliderOf(
    'wiredfurni.params.setpoints2',
    { least: 1, most: 1000 },
    {
      read: (form) => Math.abs(form.readNumber(0)),
      write: (form, points) => givePoints(form, points, isTakingPoints(form)),
    },
  ),
  shownWhen(({ box }) => box.settings.numbers[1] !== 0, [timesInGame]),
  radiosOf(
    'wiredfurni.params.points_operation',
    titled([0, 1], (value) => `wiredfurni.params.points_operation.${value}`),
    {
      read: (form) => (isTakingPoints(form) ? 1 : 0),
      write: (form, operation) => givePoints(form, Math.abs(form.readNumber(0)), operation === 1),
    },
  ),
];

export const PLAYER_ACTION_BOXES: WiredDescriptions = {
  6: describe(...pointFields),
  8: describe(checks('wiredfurni.params.teleport.options', [check(0, 'wiredfurni.params.teleport.options.0')])),
  9: describe(
    section('wiredfurni.params.team', [radioRows(0, TEAMS, 2)]),
    radios(
      'wiredfurni.params.choose_type',
      1,
      titled([0, 1, 2], (value) => `wiredfurni.params.team_type.${value}`),
    ),
  ),
  10: describe(),
  14: describe(...pointFields, section('wiredfurni.params.team', [radioRows(2, TEAMS, 2)])),
  17: describe(
    slider('wiredfurni.params.prizelimit', 2, {
      name: 'amount',
      nameValue: (limit) => limit || 'none',
      least: 0,
      most: 1000,
    }),
    section(ownWords('Next reward for the same player'), [
      radioRows(
        0,
        [
          { value: 0, title: ownWords('Never') },
          { value: 1, title: ownWords('After days') },
          { value: 2, title: ownWords('After hours') },
          { value: 3, title: ownWords('After minutes') },
        ],
        2,
      ),
      enabledWhen((form) => form.readNumber(0) > 0, [namedNumber(3, ownWords('How many:'), { least: 1, most: 1000 })]),
    ]),
    checks(ownWords('No repeats'), [
      check(1, ownWords('Never give a player the same reward again'), {
        below: [note(ownWords('The chances below then do nothing.'))],
      }),
    ]),
    section(ownWords('Rewards'), [
      longTextBox(ownWords('Rewards'), { longest: LONGEST_REWARDS }),
      note(ownWords('Write kind,code,chance and put ; between rewards. Kind 0 is a badge and kind 1 is furniture.')),
    ]),
  ),
  31: describe(
    section('wiredfurni.params.freeze.effect_selection', [
      select(
        0,
        'wiredfurni.params.freeze.effect_selection',
        titled([0, 1, 2, 3, 4], (value) => `wiredfurni.params.freeze.effect.${value}`),
      ),
      check(1, 'wiredfurni.params.freeze.cancel_on_teleport'),
    ]),
  ),
  32: describe(),
  42: describe(
    section('wiredfurni.params.moveuser', [
      radioRows(0, [{ value: -1, title: 'wiredfurni.params.movefurni.0', isWholeRow: true }, ...DIRECTIONS], 4),
    ]),
    section('wiredfurni.params.rotateuser', [radioRows(1, TURNS, 4)]),
  ),
  43: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.mv.1'),
        playerRow(0, 'wiredfurni.params.sources.furni.title.mv_user2'),
      ],
      hasOpenSources: true,
    },
    radios(
      'wiredfurni.params.user_move.walkmode',
      0,
      titled([0, 1, 2], (value) => `wiredfurni.params.user_move.walkmode.${value}`),
    ),
  ),
  44: describe(),
  51: describeWith(
    { sources: [progress], hasPicksInSources: true },
    text('wiredfurni.params.progress_achievement.name', { longest: LONGEST_CODE }),
    radios(
      'wiredfurni.params.progress_achievement.mode',
      0,
      titled([1, 0], (value) => `wiredfurni.params.progress_achievement.mode.${value}`),
    ),
    amount(progress, 'wiredfurni.params.progress_achievement.score'),
  ),
  52: describe(
    section('wiredfurni.params.give_effect.id', [
      number(0, 'wiredfurni.params.give_effect.id', { least: 0, most: 10_000 }),
    ]),
    section('wiredfurni.params.give_effect.priority', [
      number(1, 'wiredfurni.params.give_effect.priority', { least: 0, most: 2 }),
    ]),
    section('wiredfurni.params.give_effect.type', [
      radioRows(
        2,
        titled([0, 1], (value) => `wiredfurni.params.give_effect.type.${value}`),
        2,
      ),
    ]),
  ),
  54: describe(
    menu(
      'wiredfurni.params.click_settings.user',
      0,
      titled([0, 1, 2], (value) => `wiredfurni.params.click_settings.user.${value}`),
    ),
    menu(
      'wiredfurni.params.click_settings.furni',
      1,
      titled([0, 1], (value) => `wiredfurni.params.click_settings.furni.${value}`),
    ),
  ),
  58: describeWith(
    { sources: [score], hasOpenSources: true, hasPicksInSources: true },
    section('wiredfurni.params.reward_track.progress.ids', [
      namedText('wiredfurni.params.reward_track.track_id', { longest: LONGEST_CODE, partCount: 2 }),
      namedText('wiredfurni.params.reward_track.task_id', { longest: LONGEST_CODE, part: 1 }),
    ]),
    checks('wiredfurni.params.reward_track.progress.mode', [
      check(0, 'wiredfurni.params.reward_track.add_to_existing_score'),
    ]),
    amount(score, 'wiredfurni.params.reward_track.score'),
  ),
  59: describeWith(
    { hasOpenSources: true, hasPicksInSources: true },
    section('wiredfurni.params.reward_track.reset.track', [
      namedText('wiredfurni.params.reward_track.track_id', { longest: LONGEST_CODE }),
    ]),
  ),
  65: describe(groupNumber),
  66: describe(groupNumber, check(1, 'wiredfurni.params.group.cancel_invitation')),
  83: describeWith(
    {
      sources: [furnitureRow(0, 'wiredfurni.params.user_effect.fx_furniture', hasEffectFurniture)],
      hasPicksInSources: true,
    },
    usage('wiredfurni.params.user_effect.usage_info'),
    effectChoice,
  ),
};
