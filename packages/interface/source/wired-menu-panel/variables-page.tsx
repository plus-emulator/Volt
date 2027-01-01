import { FURNITURE_HOLDER, type WiredVariable } from '@volt/world';
import { createMemo, createSignal, Show, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import type { RowId } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { HOLDER_KINDS } from './holder-kinds.ts';
import { HolderPicker } from './holder-picker.tsx';
import { compareVariables } from './read-variable.ts';
import { repeatRequest } from './repeat-request.ts';
import { VariableCommands } from './variable-commands.tsx';
import { VariableProperties } from './variable-properties.tsx';
import styles from './variables-page.module.css';
import type { WiredPageProps } from './wired-page-props.ts';
import parts from './wired-parts.module.css';

interface VariablePickerProps {
  readonly holder: number;
  readonly variables: readonly WiredVariable[];
  readonly chosen: WiredVariable | undefined;
  readonly onSelect: (id: RowId) => void;
}

const VariablePicker = (props: VariablePickerProps) => {
  const text = useWiredTexts();
  const title = () => text('wiredmenu.variable_overview.picker');
  return (
    <section class={styles['picker']}>
      <h4 class={parts['heading']}>{title()}</h4>
      <Show when={HOLDER_KINDS.find((kind) => kind.holder === props.holder)} keyed>
        {(kind) => (
          <WiredTable
            label={`${title()} ${text(kind.textKey)}`}
            columns={[{ title: '', share: 1, alignment: 'start', read: ({ name }: WiredVariable) => ({ text: name }) }]}
            rows={props.variables}
            selectedId={props.chosen?.id}
            hasTitles={false}
            onSelect={props.onSelect}
          />
        )}
      </Show>
    </section>
  );
};

const findVariable = (
  variables: ReadonlyMap<string, WiredVariable>,
  wantedName: string | undefined,
): WiredVariable | undefined => {
  if (!wantedName) return undefined;
  const shown = [...variables.values()].filter(({ isHidden }) => !isHidden);
  return shown.find(({ name }) => name === wantedName) ?? shown.find(({ name }) => name.startsWith(`${wantedName}.`));
};

export const VariablesPage = (props: WiredPageProps<'picking' | 'room' | 'view' | 'wired' | 'wiredMenu'>) => {
  const text = useWiredTexts();
  const { wired } = props.controls.wired;
  const { checkVariables } = props.controls.wired.commands;
  const variables = followSource(wired, (source) => source.variables);
  const wantedId = createMemo(() => findVariable(variables(), props.wantedVariable)?.id);
  const [chosenId, setChosenId] = createSignal<RowId | undefined>((previous) => wantedId() ?? previous);
  const [holder, setHolder] = createSignal<number>((previous) => {
    const wanted = untrack(variables).get(wantedId() ?? '');
    return wanted?.holder ?? previous ?? FURNITURE_HOLDER;
  });
  const shown = createMemo(() =>
    [...variables().values()]
      .filter((variable) => variable.holder === holder() && !variable.isHidden)
      .toSorted(compareVariables),
  );
  const chosen = createMemo(() => shown().find(({ id }) => id === chosenId()) ?? shown()[0]);
  repeatRequest(() => undefined, checkVariables);
  return (
    <div class={styles['page']}>
      <div class={styles['choice']}>
        <HolderPicker
          title={text('wiredmenu.variable_overview.type')}
          kinds={HOLDER_KINDS}
          chosen={holder()}
          onChoose={(kind) => {
            if (kind === holder()) return;
            setChosenId(undefined);
            setHolder(kind);
          }}
        />
        <VariablePicker holder={holder()} variables={shown()} chosen={chosen()} onSelect={setChosenId} />
        <VariableCommands
          controls={props.controls}
          variable={chosen()}
          onManage={(holdingsOf) => props.onOpenWindow({ holdingsOf })}
        />
      </div>
      <VariableProperties variable={chosen()} />
    </div>
  );
};
