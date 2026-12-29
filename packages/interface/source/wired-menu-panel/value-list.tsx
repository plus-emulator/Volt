import type { WiredVariable } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import type { VariableWrite } from '../wired-menu-controls.ts';
import { ValueRow } from './value-row.tsx';
import styles from './wired-menu-panel.module.css';

interface ValueListProps {
  readonly variables: readonly WiredVariable[];
  readonly values: ReadonlyMap<string, number>;
  readonly canChange: boolean;
  readonly onChange: (write: VariableWrite) => void;
}

const VariableGiver = (props: Pick<ValueListProps, 'variables' | 'onChange'>) => {
  const [chosenId, setChosenId] = createSignal('');
  const canGive = () => props.variables.some(({ id }) => id === chosenId());
  return (
    <div class={styles['giver']}>
      <SelectField
        title="Give a variable"
        options={props.variables.map(({ id, name }) => ({ value: id, title: name }))}
        value={chosenId()}
        onChange={setChosenId}
      />
      <PushButton
        isDisabled={!canGive()}
        onPress={() => props.onChange({ variableId: chosenId(), value: 0, change: 'create' })}
      >
        Give
      </PushButton>
    </div>
  );
};

export const ValueList = (props: ValueListProps) => {
  const held = createMemo(() => props.variables.filter(({ id }) => props.values.has(id)));
  const givable = createMemo(() => props.variables.filter(({ canBeGiven, id }) => canBeGiven && !props.values.has(id)));
  return (
    <>
      <Show when={held().length > 0} fallback={<p class={styles['text']}>It holds no variables.</p>}>
        <ul class={styles['rows']}>
          <For each={held()}>
            {(variable) => (
              <ValueRow
                variable={variable}
                value={props.values.get(variable.id) ?? 0}
                canChange={props.canChange}
                onChange={props.onChange}
              />
            )}
          </For>
        </ul>
      </Show>
      <Show when={props.canChange && givable().length > 0}>
        <VariableGiver variables={givable()} onChange={props.onChange} />
      </Show>
    </>
  );
};
