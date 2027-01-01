import { ownWords } from '../wired-fields/field-text.ts';
import { note } from '../wired-fields/note.tsx';
import { fixedSelect, named, select, selectOf } from '../wired-fields/plain-fields.tsx';
import { row, section, shownWhen, when } from '../wired-fields/section.tsx';
import { textBox } from '../wired-fields/text-fields.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { NUMBERS, PARTS } from './leaderboard-record.ts';

interface Column {
  readonly type: number;
  readonly name: string;
  readonly width: number;
}

const UNUSED = -1;
const NO_COLUMN: Column = { type: UNUSED, name: '', width: 0 };
const PLAYER_COLUMN: Column = { type: 0, name: 'Username', width: 3 };
const PLAYER_TYPES = [{ value: 0, title: 'wiredfurni.params.variable_leaderboard.column.username' }] as const;
const COLUMN_TYPES = [
  { value: 1, title: 'wiredfurni.params.variable_leaderboard.column.value', name: 'Value', width: 0 },
  { value: 5, title: 'wiredfurni.params.variable_leaderboard.column.text_connection', name: 'Text', width: 2 },
  { value: 2, title: 'wiredfurni.params.variable_leaderboard.column.last_update', name: 'Last update', width: 1 },
  { value: 3, title: 'wiredfurni.params.variable_leaderboard.column.creation', name: 'Creation', width: 1 },
  { value: 4, title: 'wiredfurni.params.variable_leaderboard.column.level', name: 'Level', width: 0 },
] as const;
const TYPES_WITH_ADDON: ReadonlySet<number> = new Set([4, 5]);
const COLUMN_WIDTHS = [
  { value: 0, title: 'wiredfurni.params.variable_leaderboard.column_width.small' },
  { value: 1, title: 'wiredfurni.params.variable_leaderboard.column_width.medium' },
  { value: 2, title: 'wiredfurni.params.variable_leaderboard.column_width.large' },
  { value: 3, title: 'wiredfurni.params.variable_leaderboard.column_width.xl' },
] as const;
const POSITIONS = [0, 1, 2, 3];
const COUNTS = POSITIONS.map((position) => ({ value: position + 1, title: ownWords(`${position + 1}`) }));

const USUAL_COLUMNS: readonly Column[] = [
  PLAYER_COLUMN,
  ...COLUMN_TYPES.map(({ name, value, width }) => ({ type: value, name, width })),
];

const findUsual = (type: number): Column => USUAL_COLUMNS.find((column) => column.type === type) ?? NO_COLUMN;

export const readColumns = (form: WiredForm): readonly Column[] =>
  POSITIONS.slice(0, form.readNumber(NUMBERS.columnCount)).map((position) => ({
    type: form.readNumber(NUMBERS.columnTypes + position),
    name: form.readPart(PARTS.columnNames + position),
    width: form.readNumber(NUMBERS.columnWidths + position),
  }));

const writeColumns = (form: WiredForm, columns: readonly Column[]): void => {
  form.writeNumber(NUMBERS.columnCount, columns.length);
  for (const position of POSITIONS) {
    const { name, type, width } = columns[position] ?? NO_COLUMN;
    form.writeNumber(NUMBERS.columnTypes + position, type);
    form.writeNumber(NUMBERS.columnWidths + position, width);
    form.writePart(PARTS.columnNames + position, name);
  }
};

const changeCount = (form: WiredForm, count: number): void => {
  const kept = readColumns(form).slice(0, count);
  const free = USUAL_COLUMNS.filter(({ type }) => !kept.some((column) => column.type === type));
  writeColumns(form, [...kept, ...free].slice(0, count));
};

const changeType = (form: WiredForm, position: number, type: number): void => {
  const columns = readColumns(form);
  const previous = columns[position] ?? NO_COLUMN;
  const replaced = findUsual(previous.type);
  const usual = findUsual(type);
  writeColumns(
    form,
    columns.with(position, {
      type,
      name: previous.name === replaced.name ? usual.name : previous.name,
      width: previous.width === replaced.width ? usual.width : previous.width,
    }),
  );
};

export const startColumns = (form: WiredForm): void => writeColumns(form, USUAL_COLUMNS.slice(0, 2));

const column = (position: number): WiredField =>
  when(
    NUMBERS.columnCount,
    POSITIONS.slice(position).map((last) => last + 1),
    [
      row(
        position === 0
          ? fixedSelect('wiredfurni.params.variable_leaderboard.column.username', PLAYER_TYPES)
          : selectOf('wiredfurni.params.variable_leaderboard.section.columns', COLUMN_TYPES, {
              read: (form) => form.readNumber(NUMBERS.columnTypes + position),
              write: (form, type) => changeType(form, position, type),
            }),
        textBox('wiredfurni.params.variable_leaderboard.column_name', {
          longest: 12,
          part: PARTS.columnNames + position,
          placeholder: 'wiredfurni.params.variable_leaderboard.column_name',
        }),
        select(NUMBERS.columnWidths + position, 'wiredfurni.params.variablefx.visualization.width', COLUMN_WIDTHS),
      ),
    ],
  );

const hasAddonColumn = (form: WiredForm): boolean => readColumns(form).some(({ type }) => TYPES_WITH_ADDON.has(type));

export const hasLeaderboardValue = ({ box }: WiredForm): boolean =>
  box.suggestions.leaderboard?.variables.some(({ hasValue, isPermanent }) => isPermanent && hasValue) ?? false;

export const leaderboardColumns = section('wiredfurni.params.variable_leaderboard.section.columns', [
  named(
    'wiredfurni.params.variable_leaderboard.columns.count',
    selectOf('wiredfurni.params.variable_leaderboard.columns.count', COUNTS, {
      read: (form) => form.readNumber(NUMBERS.columnCount),
      write: changeCount,
    }),
  ),
  shownWhen((form) => !hasLeaderboardValue(form), [note('wiredfurni.params.variable_leaderboard.value_unavailable')]),
  ...POSITIONS.map(column),
  shownWhen(hasAddonColumn, [note('wiredfurni.params.variable_leaderboard.column_type_info')]),
]);
