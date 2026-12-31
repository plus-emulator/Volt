import { ownWords } from '../wired-fields/field-text.ts';
import { FURNITURE_HOLDER } from '@volt/world';
import { usage } from '../wired-fields/note.tsx';
import { namedNumber, slider } from '../wired-fields/number-fields.tsx';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { check, checks, radioRows, radios, titled } from '../wired-fields/plain-fields.tsx';
import { enabledWhen, section } from '../wired-fields/section.tsx';
import { amount, usesVariable, variableSelect } from '../wired-fields/variable-fields.tsx';
import { directedTiles } from '../wired-fields/directed-tiles.tsx';
import { furnitureRow, playerRow, type SourceRow } from '../wired-panel/source-rows.ts';
import { clockTime, EXACT, DIRECTIONS, referTo, TARGET_HOLDERS } from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const SHIFT = { least: -64, most: 64 };
const HIGHEST = 8000;
const HUNDREDTH = 0.01;
const HEIGHT = { least: 0, most: HIGHEST, scale: HUNDREDTH };

const MOVES: readonly FieldOption[] = [
  { value: 0, title: 'wiredfurni.params.movefurni.0', isWholeRow: true },
  { value: 4, title: ownWords('↗ Up right'), icon: 'move-0' },
  { value: 8, title: ownWords('→ Right'), icon: 'move-1' },
  { value: 5, title: ownWords('↘ Down right'), icon: 'move-2' },
  { value: 9, title: ownWords('↓ Down'), icon: 'move-3' },
  { value: 6, title: ownWords('↙ Down left'), icon: 'move-4' },
  { value: 10, title: ownWords('← Left'), icon: 'move-5' },
  { value: 7, title: ownWords('↖ Up left'), icon: 'move-6' },
  { value: 11, title: ownWords('↑ Up'), icon: 'move-7' },
  { value: 2, title: ownWords('↘ or ↖'), icon: 'move-diag' },
  { value: 3, title: ownWords('↗ or ↙'), icon: 'move-vrt' },
  { value: 1, title: ownWords('In a random direction'), icon: 'move-rnd' },
];

const TURNS: readonly FieldOption[] = [
  { value: 0, title: 'wiredfurni.params.rotatefurni.0' },
  { value: 1, title: 'wiredfurni.params.rotatefurni.1', icon: 'turn-cw', hasCaption: true },
  { value: 2, title: 'wiredfurni.params.rotatefurni.2', icon: 'turn-ccw', hasCaption: true },
  { value: 3, title: 'wiredfurni.params.rotatefurni.3' },
];

const NEIGHBOURS: readonly FieldOption[] = [0, 2, 4, 6].map((value) => ({
  value,
  title: DIRECTIONS[value]?.title ?? ownWords(''),
  icon: `move-${value}`,
}));

const signal = describeWith(
  {
    sources: [
      furnitureRow(0, 'wiredfurni.params.sources.furni.title.signal_antenna'),
      furnitureRow(1, 'wiredfurni.params.sources.furni.title.signal_forward'),
      playerRow(0, 'wiredfurni.params.sources.users.title.signal_forward'),
    ],
  },
  checks('wiredfurni.params.signal.send_options', [
    check(0, 'wiredfurni.params.signal.split_furni'),
    check(1, 'wiredfurni.params.signal.split_users'),
  ]),
);

const operator = (at: number) =>
  radios(
    'wiredfurni.params.choose_type',
    at,
    titled([0, 1, 2], (value) => `wiredfurni.params.operator.${value}`),
  );

const destination = (isUsed?: SourceRow['isUsed']): SourceRow => ({
  title: 'wiredfurni.params.sources.merged.title.target_location',
  holderAt: 0,
  furniture: 1,
  player: 0,
  holders: TARGET_HOLDERS,
  ...(isUsed && { isUsed }),
});

const spawnedValue = {
  optionAt: 7,
  numberAt: 8,
  holderAt: 9,
  slot: 1,
  furniture: 2,
  player: 1,
  need: 'hasValue',
} as const;

const spawnedAmount = referTo({
  ...spawnedValue,
  isUsed: (form) => form.readNumber(6) === 1 && usesVariable(spawnedValue)(form),
});

const movedFurniture = furnitureRow(0, 'wiredfurni.params.sources.furni.title.mv.0');

export const FURNITURE_ACTION_BOXES: WiredDescriptions = {
  0: describe(
    radios(
      'wiredfurni.params.toggletype_selection',
      0,
      titled([0, 1], (value) => `wiredfurni.params.toggletype.${value}`),
    ),
  ),
  1: describeWith({ width: 1.06 }),
  3: describeWith(
    { link: 'snapshot' },
    checks('wiredfurni.params.conditions', [
      check(0, 'wiredfurni.params.condition.state'),
      check(1, 'wiredfurni.params.condition.direction'),
      check(2, 'wiredfurni.params.condition.position'),
      check(3, 'wiredfurni.params.condition.altitude'),
    ]),
  ),
  4: describe(
    section('wiredfurni.params.movefurni', [radioRows(0, MOVES, 4)]),
    radios('wiredfurni.params.rotatefurni', 1, TURNS),
  ),
  11: describe(),
  12: describe(),
  13: describe(
    section('wiredfurni.params.startdir', [radioRows(0, DIRECTIONS, 4)]),
    radios(
      'wiredfurni.params.turn',
      1,
      titled([0, 1, 2, 3, 4, 5, 6], (value) => `wiredfurni.params.turn.${value}`),
    ),
    checks('wiredfurni.params.user_collide', [check(2, 'wiredfurni.params.user_collide.0')]),
  ),
  15: describe(),
  16: describeWith(
    { sources: [movedFurniture, furnitureRow(1, 'wiredfurni.params.sources.furni.title.mv.1')] },
    radios('wiredfurni.params.movefurni', 0, NEIGHBOURS),
    slider('wiredfurni.params.emptytiles', 1, { least: 1, most: 5, name: 'tiles' }),
  ),
  18: describe(),
  28: describe(
    radios(
      'wiredfurni.params.clock_control',
      0,
      titled([0, 1, 2, 3, 4], (value) => `wiredfurni.params.clock_control.${value}`),
    ),
  ),
  29: describe(operator(1), slider('wiredfurni.params.setaltitude', 0, HEIGHT)),
  30: signal,
  33: describe(
    directedTiles('horizontal', 0, { forward: 'move-2', backward: 'move-6' }),
    directedTiles('vertical', 1, { forward: 'move-4', backward: 'move-0' }),
  ),
  34: describeWith({
    sources: [movedFurniture, furnitureRow(1, 'wiredfurni.params.sources.furni.title.mv.1')],
    hasOpenSources: true,
    hasPicksInSources: true,
  }),
  35: describeWith({
    sources: [movedFurniture, playerRow(0, 'wiredfurni.params.sources.furni.title.mv_user')],
    hasOpenSources: true,
  }),
  36: describe(),
  37: signal,
  38: describe(operator(3), ...clockTime(0, EXACT)),
  53: describe(
    radios(
      'wiredfurni.params.override_height.type',
      1,
      titled([0, 1], (value) => `wiredfurni.params.override_height.type.${value}`),
    ),
    enabledWhen((form) => form.readNumber(1) === 0, [slider('wiredfurni.params.override_height.height', 0, HEIGHT)]),
  ),
  55: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.place_furni'),
        {
          ...destination((form) => form.readNumber(1) === 1),
          title: 'wiredfurni.params.sources.merged.title.custom_target',
        },
        spawnedAmount,
      ],
      hasPicksInSources: true,
      width: 1.2,
    },
    usage('wiredfurni.params.place_furni.usage_info'),
    section(
      'wiredfurni.params.place_furni.target_location',
      [
        radioRows(
          1,
          titled([0, 1], (value) => `wiredfurni.params.place_furni.target_location.${value}`),
        ),
      ],
      'expanded',
    ),
    section(
      'wiredfurni.params.place_furni.target_altitude',
      [
        radioRows(
          2,
          titled([0, 1, 2], (value) => `wiredfurni.params.place_furni.target_altitude.${value}`),
        ),
      ],
      'expanded',
    ),
    section(
      'wiredfurni.params.place_furni.offsets',
      [
        namedNumber(3, 'wiredfurni.params.place_furni.offsets.x', SHIFT),
        namedNumber(4, 'wiredfurni.params.place_furni.offsets.y', SHIFT),
        namedNumber(5, 'wiredfurni.params.place_furni.offsets.altitude', {
          least: -HIGHEST,
          most: HIGHEST,
          scale: HUNDREDTH,
        }),
      ],
      'folded',
    ),
    checks(
      'wiredfurni.params.place_furni.spawn_with_variable',
      [
        check(6, 'wiredfurni.params.place_furni.spawn_with_variable', {
          below: [
            variableSelect({ slot: 0, holder: FURNITURE_HOLDER, need: 'canBeGiven' }),
            amount(spawnedAmount, 'wiredfurni.params.place_furni.spawn_with_value'),
          ],
        }),
      ],
      'folded',
    ),
  ),
  56: describeWith({ hasOpenSources: true }),
  57: describeWith(
    { sources: [movedFurniture, destination()], hasOpenSources: true, hasPicksInSources: true },
    usage('wiredfurni.params.move_as_group.usage_info'),
    section('wiredfurni.params.place_furni.offsets', [
      namedNumber(1, 'wiredfurni.params.place_furni.offsets.x', SHIFT),
      namedNumber(2, 'wiredfurni.params.place_furni.offsets.y', SHIFT),
    ]),
  ),
  81: describeWith(
    { sources: [movedFurniture, destination()], hasOpenSources: true, hasPicksInSources: true },
    usage('wiredfurni.params.move_towards.usage_info'),
    section(
      'wiredfurni.params.move_towards.distance',
      [namedNumber(1, 'wiredfurni.params.move_towards.tiles', { least: 1, most: 100 })],
      'folded',
    ),
  ),
};
