import { ROOM_HOLDER, type WiredVariable } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import type { VariableWrite } from '../wired-menu-controls.ts';
import type { RowId, WiredColumn } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { compareVariables, readValueCell, type VariableRow } from './read-variable.ts';
import { selectAfterDelete } from './select-after-delete.ts';
import { ValueCommands } from './value-commands.tsx';
import styles from './variable-values.module.css';
import parts from './wired-parts.module.css';

interface VariableValuesProps {
  readonly title: string;
  readonly controls: Pick<HotelControls, 'wired'>;
  readonly holder: number;
  readonly values: ReadonlyMap<string, number> | undefined;
  readonly isKeptOnly?: boolean;
  readonly onChange: (write: VariableWrite) => void;
}

const NO_VALUES: ReadonlyMap<string, number> = new Map();

const listRows = (
  values: ReadonlyMap<string, number>,
  variables: ReadonlyMap<string, WiredVariable>,
): readonly VariableRow[] =>
  [...values]
    .flatMap(([id, value]) => {
      const variable = variables.get(id);
      return variable && !variable.isHidden ? [{ id, variable, value }] : [];
    })
    .toSorted((first, second) => compareVariables(first.variable, second.variable));

export const VariableValues = (props: VariableValuesProps) => {
  const text = useWiredTexts();
  const { wired } = props.controls.wired;
  const variables = followSource(wired, (source) => source.variables);
  const canChange = followSource(wired, (source) => source.canChange);
  const [selectedId, setSelectedId] = createSignal<RowId>();
  const values = () => props.values ?? NO_VALUES;
  const rows = createMemo(() => listRows(values(), variables()));
  const selected = () => rows().find(({ id }) => id === selectedId());
  const markDeleted = selectAfterDelete({ rows, selectedId, select: setSelectedId });
  const change = (write: VariableWrite): void => {
    if (write.change === 'delete' && !props.isKeptOnly) markDeleted(write.variableId);
    props.onChange(write);
  };
  const columns = (): readonly WiredColumn<VariableRow>[] => [
    {
      title: text('wiredmenu.inspection.variables.variable'),
      share: 0.65,
      alignment: 'start',
      read: ({ variable: { name } }) => ({ text: name, copiedText: name }),
    },
    {
      title: text('wiredmenu.inspection.variables.value'),
      share: 0.35,
      read: (row) => readValueCell(row, text, canChange() ? props.onChange : undefined),
    },
  ];
  return (
    <section class={styles['values']}>
      <h4 class={parts['heading']}>{props.title}</h4>
      <WiredTable
        label={props.title}
        columns={columns()}
        rows={rows()}
        selectedId={selected()?.id}
        isDisabled={props.values === undefined}
        onSelect={setSelectedId}
      />
      <ValueCommands
        variables={variables()}
        holder={props.holder}
        values={values()}
        selected={selected()?.variable}
        isDisabled={!canChange() || props.values === undefined || props.holder === ROOM_HOLDER}
        isKeptOnly={props.isKeptOnly === true}
        onChange={change}
      />
    </section>
  );
};
