import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { note, usage } from '../wired-fields/note.tsx';
import { namedNumber, slider } from '../wired-fields/number-fields.tsx';
import { bitRows, check, checks, named, radios, radiosOf, select, titled } from '../wired-fields/plain-fields.tsx';
import { enabledWhen, section } from '../wired-fields/section.tsx';
import { turnSystemPicture } from '../wired-fields/turn-system-picture.tsx';
import { nameTag } from '../wired-fields/text-fields.tsx';
import { amount } from '../wired-fields/variable-fields.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { referTo } from './shared-choices.ts';
import { describeWith } from './wired-description.ts';

const LONGEST_TIME = 100_000;
const STRONGEST_CURVE = 1000;
const FURTHEST = 64;
const TURN_AT = 0;
const TURN_SYSTEM_AT = 1;
const TIMED_AT = 2;
const TURN_SHOOTER_AT = 12;
const DISTANCE_AT = 14;
const CURVE_AT = 18;

const PARTS = [
  'animation.tiles_travelled',
  'animation.user_collisions',
  'animation.furni_collisions',
  'animation.position.x',
  'animation.position.y',
  'animation.position.altitude',
  'animation.is_travelling',
  'animation.position',
];
const EXPLAINED_PARTS = [0, 1, 2, 6] as const;

const isOn = (form: WiredForm, at: number): boolean => form.readNumber(at) === 1;

const tileTime = referTo({
  title: 'wiredfurni.params.sources.merged.title.variable_time_per_tile',
  optionAt: 3,
  numberAt: 4,
  holderAt: 5,
  slot: 0,
  furniture: 1,
  player: 0,
  need: 'hasValue',
  least: 1,
  most: LONGEST_TIME,
  isUsed: (form) => isOn(form, TIMED_AT) && isOn(form, 3),
});

const distance = referTo({
  title: 'wiredfurni.params.sources.merged.title.variable_animation_distance',
  optionAt: 15,
  numberAt: 16,
  holderAt: 17,
  slot: 1,
  furniture: 2,
  player: 2,
  need: 'hasValue',
  least: -FURTHEST,
  most: FURTHEST,
  isUsed: (form) => form.readNumber(DISTANCE_AT) !== 0 && isOn(form, 15),
});

const direction = checks(
  'wiredfurni.params.projectile.direction',
  [
    check(TURN_AT, 'wiredfurni.params.projectile.new_direction_enabled', {
      below: [
        named(
          'wiredfurni.params.projectile.directional_system',
          select(
            TURN_SYSTEM_AT,
            'wiredfurni.params.projectile.directional_system',
            titled([0, 1, 2, 3], (value) => `wiredfurni.params.projectile.directional_system.${value}`),
          ),
        ),
        turnSystemPicture(TURN_SYSTEM_AT),
        check(TURN_SHOOTER_AT, 'wiredfurni.params.projectile.change_shooter_direction', {
          below: [check(13, 'wiredfurni.params.projectile.bunny_hop')],
        }),
      ],
    }),
  ],
  'expanded',
);

const curve = radiosOf(
  'wiredfurni.params.projectile.animation_trajectory.trajectory',
  [
    {
      value: 0,
      title: 'wiredfurni.params.projectile.animation_trajectory.trajectory.0',
      below: [note('wiredfurni.params.projectile.animation_trajectory.trajectory.0.info')],
    },
    {
      value: 1,
      title: 'wiredfurni.params.projectile.animation_trajectory.trajectory.1',
      below: [
        namedNumber(CURVE_AT, 'wiredfurni.params.projectile.animation_trajectory.trajectory.1.extra', {
          least: -STRONGEST_CURVE,
          most: STRONGEST_CURVE,
        }),
      ],
    },
  ],
  {
    read: (form) => (form.readNumber(CURVE_AT) === 0 ? 0 : 1),
    write: (form, mode) => form.writeNumber(CURVE_AT, mode),
  },
);

const path = section(
  'wiredfurni.params.projectile.animation_trajectory',
  [
    curve,
    radios(
      'wiredfurni.params.projectile.animation_trajectory.distance',
      DISTANCE_AT,
      titled([0, 1, 2], (value) => `wiredfurni.params.projectile.animation_trajectory.distance.${value}`),
    ),
    enabledWhen(
      (form) => form.readNumber(DISTANCE_AT) !== 0,
      [amount(distance, 'wiredfurni.params.projectile.animation_trajectory.distance_selection')],
    ),
  ],
  'folded',
);

const time = checks(
  'wiredfurni.params.projectile.animation_time',
  [
    check(TIMED_AT, 'wiredfurni.params.projectile.override_animation_time', {
      below: [
        amount(tileTime, 'wiredfurni.params.projectile.time_per_tile'),
        checks('wiredfurni.params.projectile.distance_options', [
          check(6, 'wiredfurni.params.projectile.distance_x'),
          check(7, 'wiredfurni.params.projectile.distance_y'),
          check(8, 'wiredfurni.params.projectile.distance_z'),
        ]),
        section('wiredfurni.params.projectile.increase_speed.title', [
          namedNumber(9, 'wiredfurni.params.projectile.increase_speed', { least: 0, most: LONGEST_TIME }),
        ]),
      ],
    }),
  ],
  'folded',
);

const explainPart = (part: number): Partial<FieldOption> => {
  const explained = EXPLAINED_PARTS.find((known) => known === part);
  return explained === undefined ? {} : { below: [note(`wiredfurni.params.projectile.variable.${explained}.extra`)] };
};

const parts = section(
  'wiredfurni.params.projectile.projectile.variables',
  [
    bitRows(
      11,
      titled([0, 1, 2, 3, 4, 5, 6, 7], (part) => `wiredfurni.params.projectile.variable.${part}`).map((option) => ({
        ...option,
        beside: [nameTag(PARTS[option.value] ?? '')],
        ...explainPart(option.value),
      })),
    ),
  ],
  'folded',
);

export const PROJECTILE = describeWith(
  {
    sources: [
      furnitureRow(0, 'wiredfurni.params.sources.furni.title.projectile'),
      playerRow(
        1,
        'wiredfurni.params.sources.users.title.shooter',
        (form) => isOn(form, TURN_AT) && isOn(form, TURN_SHOOTER_AT),
      ),
      tileTime,
      distance,
    ],
    hasPicksInSources: true,
    width: 1.3,
  },
  usage('wiredfurni.params.projectile.usage_info'),
  direction,
  path,
  time,
  enabledWhen(
    (form) => isOn(form, TURN_AT),
    [slider('wiredfurni.params.projectile.rotation_offset', 10, { least: 0, most: 7, name: 'offset', fold: 'folded' })],
  ),
  parts,
);
