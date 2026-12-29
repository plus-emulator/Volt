import type { WiredVariable } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { VariableWrite } from '../wired-menu-controls.ts';
import { describeValue } from './describe-value.ts';
import styles from './wired-menu-panel.module.css';

interface ValueRowProps {
  readonly variable: WiredVariable;
  readonly value: number;
  readonly canChange: boolean;
  readonly onChange: (write: VariableWrite) => void;
}

const HIGHEST_VALUE = 2_147_483_647;
const LOWEST_VALUE = -2_147_483_648;

export const ValueRow = (props: ValueRowProps) => {
  const [isEditing, setIsEditing] = createSignal(false);
  const save = (field: HTMLInputElement): void => {
    setIsEditing(false);
    const value = Math.min(HIGHEST_VALUE, Math.max(LOWEST_VALUE, Math.round(field.valueAsNumber)));
    if (!Number.isNaN(value) && value !== props.value) {
      props.onChange({ variableId: props.variable.id, value, change: 'set' });
    }
  };
  const canWrite = () => props.canChange && props.variable.canBeWritten && props.variable.hasValue;
  return (
    <li class={styles['value']}>
      <span class={styles['name']}>{props.variable.name}</span>
      <Show
        when={isEditing()}
        fallback={
          <Show when={canWrite()} fallback={props.variable.hasValue && describeValue(props.variable, props.value)}>
            <PushButton label={`Change ${props.variable.name}`} onPress={() => setIsEditing(true)}>
              {describeValue(props.variable, props.value)}
            </PushButton>
          </Show>
        }
      >
        <input
          ref={(field) => queueMicrotask(() => field.select())}
          class={styles['editor']}
          type="number"
          aria-label={props.variable.name}
          value={String(props.value)}
          onBlur={(event) => save(event.currentTarget)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
        />
      </Show>
      <Show when={props.canChange && props.variable.canBeGiven}>
        <PushButton
          label={`Take ${props.variable.name}`}
          onPress={() => props.onChange({ variableId: props.variable.id, value: 0, change: 'delete' })}
        >
          ×
        </PushButton>
      </Show>
    </li>
  );
};
