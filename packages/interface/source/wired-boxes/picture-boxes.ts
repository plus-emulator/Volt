import { type FieldText, ownWords } from '../wired-fields/field-text.ts';
import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import { LARGEST_INTEGER } from '../integer-limits.ts';
import { note } from '../wired-fields/note.tsx';
import { longNumber, namedNumber, number } from '../wired-fields/number-fields.tsx';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import {
  bitRows,
  check,
  checks,
  type FormOptions,
  linkedSelect,
  named,
  radioRows,
  select,
  selectOf,
  titled,
} from '../wired-fields/plain-fields.tsx';
import { enabledWhen, refusedWhen, row, section, when } from '../wired-fields/section.tsx';
import { textSelect } from '../wired-fields/text-fields.tsx';
import { variableOf, variableSelect } from '../wired-fields/variable-fields.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { ICONS } from './picture-icons.ts';
import { pictureLook } from './picture-look.tsx';
import {
  ICON_SIDE,
  listStyles,
  PICTURE_PARTS,
  PICTURE_STYLES,
  type PictureKind,
  type PicturePart,
  type PictureStyle,
  SEGMENTS,
  SHAPE,
  SIZE,
  STYLE,
  SUB_SHAPE,
} from './picture-styles.ts';
import { TARGET_HOLDERS } from './shared-choices.ts';
import { describeWith, type WiredDescription, type WiredDescriptions } from './wired-description.ts';

const WITH_VARIABLE = 3;
const WITH_VALUE = 4;
const LEVEL_WITH_BAR = 0;
const MOST_SEGMENTS = 100;
const LEVEL_SHAPE = 20;
const SEGMENTED_SHAPES = new Set([2, 4, 13]);

const override = (title: FieldText, at: number, slot: number): WiredField =>
  check(at, title, {
    below: [
      variableOf({
        title,
        holderAt: at + 2,
        slot,
        holders: [FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER],
        need: 'hasValue',
      }),
    ],
  });

const PLAYER_AUDIENCES: readonly FieldOption[] = [
  { value: 0, title: 'wiredfurni.params.variablefx.visibility.only_user' },
  { value: 1, title: 'wiredfurni.params.variablefx.visibility.game_team' },
];

const listAudiences: FormOptions<number> = (form) => [
  ...(form.readNumber(0) === PLAYER_HOLDER ? PLAYER_AUDIENCES : []),
  { value: WITH_VARIABLE, title: 'wiredfurni.params.variablefx.visibility.has_variable' },
  { value: WITH_VALUE, title: ownWords('Users with this variable value') },
  { value: 2, title: 'wiredfurni.params.variablefx.visibility.everyone' },
];

const visibility = section(
  'wiredfurni.params.variablefx.visibility',
  [
    radioRows(2, [
      { value: 0, title: 'wiredfurni.params.variablefx.show_mode.always' },
      {
        value: 1,
        title: 'wiredfurni.params.variablefx.show_mode.when_variable_changes',
        below: [
          bitRows(
            3,
            titled([1, 2, 3, 4], (change) => `wiredfurni.params.variablefx.update_mask.${change}`).map(
              ({ title }, value) => ({ value, title }),
            ),
            2,
          ),
          namedNumber(5, 'wiredfurni.params.variablefx.show_duration', { least: 1500, most: 20_000 }),
          check(4, 'wiredfurni.params.variablefx.mouse_hover'),
        ],
      },
      { value: 2, title: 'wiredfurni.params.variablefx.show_mode.never' },
    ]),
  ],
  'folded',
);

const audience: readonly WiredField[] = [
  named(
    'wiredfurni.params.variablefx.visibility.audience',
    select(1, 'wiredfurni.params.variablefx.visibility.audience', listAudiences),
  ),
  when(1, [WITH_VARIABLE, WITH_VALUE], [variableSelect({ slot: 2, holder: PLAYER_HOLDER })]),
  when(1, [WITH_VALUE], [longNumber(18, 19, 'wiredfurni.params.variablefx.audience_popup.value')]),
];

const valueRange = section('wiredfurni.params.variablefx.value_range', [
  note('wiredfurni.params.variablefx.value_range.info'),
  row(
    longNumber(10, 11, 'wiredfurni.params.variablefx.value_range.min'),
    longNumber(12, 13, 'wiredfurni.params.variablefx.value_range.max'),
  ),
  refusedWhen((form) => form.readLong(12, 13) <= form.readLong(10, 11), 'wiredfurni.error.variable_fx.value_range'),
]);

const rangeOverrides = checks(
  'wiredfurni.params.variablefx.advanced.range',
  [
    override('wiredfurni.params.variablefx.advanced.override_min', 14, 0),
    override('wiredfurni.params.variablefx.advanced.override_max', 15, 1),
  ],
  'folded',
);

interface PictureParts {
  readonly extras: readonly WiredField[];
  readonly hasRange?: boolean;
}

const canHaveSegments = (form: WiredForm): boolean => {
  const shape = form.readNumber(SHAPE);
  return SEGMENTED_SHAPES.has(shape === LEVEL_SHAPE ? form.readNumber(SUB_SHAPE) : shape);
};

const choosePart = (styles: readonly PictureStyle[], { at, findUsual, list, title }: PicturePart): WiredField => {
  const listOffered = (form: WiredForm): readonly FieldOption[] => list(styles[form.readNumber(STYLE)]);
  const read = (form: WiredForm): number => {
    const kept = form.readNumber(at);
    const isOffered = listOffered(form).some(({ value }) => value === kept);
    return isOffered ? kept : (findUsual(styles[form.readNumber(STYLE)]) ?? kept);
  };
  const canChoose = (form: WiredForm): boolean =>
    listOffered(form).length > 1 && !(at === SIZE && canHaveSegments(form) && form.readNumber(SEGMENTS) > 0);
  const choice = selectOf(title, listOffered, { read, write: (form, value) => form.writeNumber(at, value) });
  return named(title, enabledWhen(canChoose, [choice]));
};

const picture = (kind: PictureKind, { extras, hasRange = false }: PictureParts): WiredDescription => {
  const styles = PICTURE_STYLES[kind];
  return describeWith(
    { width: 1.45, holder: { holderAt: 0, holders: TARGET_HOLDERS } },
    pictureLook({
      kind,
      style: linkedSelect(STYLE, 'wiredfurni.params.variablefx.visualization.style', listStyles(styles)),
      fields: [...PICTURE_PARTS.map((part) => choosePart(styles, part)), ...extras],
    }),
    ...(hasRange ? [valueRange] : []),
    visibility,
    section('wiredfurni.params.variablefx.visibility.audience', audience, 'folded'),
    ...(hasRange ? [rangeOverrides] : []),
    section(
      'wiredfurni.params.variablefx.stack_order',
      [
        note('wiredfurni.params.variablefx.stack_order.info'),
        number(22, 'wiredfurni.params.variablefx.stack_order', {
          least: -LARGEST_INTEGER,
          most: LARGEST_INTEGER,
          width: 'full',
        }),
      ],
      'folded',
    ),
  );
};

const segments = named(
  'wiredfurni.params.variablefx.visualization.segments',
  enabledWhen(canHaveSegments, [
    select(SEGMENTS, 'wiredfurni.params.variablefx.visualization.segments', [
      { value: 0, title: 'wiredfurni.params.variablefx.visualization.segments.not_specified' },
      ...Array.from({ length: MOST_SEGMENTS }, (_unused, position) => ({
        value: position + 1,
        title: ownWords(`${position + 1}`),
      })),
    ]),
  ]),
);
const measured = { hasRange: true, extras: [segments] };

export const PICTURE_BOXES: WiredDescriptions = {
  1200: picture('health', measured),
  1201: picture('progress', measured),
  1202: picture('level', {
    extras: [
      when(
        STYLE,
        [LEVEL_WITH_BAR],
        [
          named(
            'wiredfurni.params.variablefx.visualization.sub_renderer',
            select(
              SUB_SHAPE,
              'wiredfurni.params.variablefx.visualization.sub_renderer',
              titled([2, 3, 4], (value) => `wiredfurni.params.variablefx.renderer.${value}`),
            ),
          ),
        ],
      ),
      segments,
    ],
  }),
  1203: picture('status', measured),
  1204: picture('boss', measured),
  1205: picture('number', {
    extras: [
      named(
        'wiredfurni.params.variablefx.visualization.icon',
        textSelect('wiredfurni.params.variablefx.visualization.icon', ICONS),
      ),
      named(
        'wiredfurni.params.variablefx.visualization.icon_alignment',
        select(
          ICON_SIDE,
          'wiredfurni.params.variablefx.visualization.icon_alignment',
          titled([0, 1, 2], (value) => `wiredfurni.params.variablefx.icon_alignment.${value}`),
        ),
      ),
    ],
  }),
};
