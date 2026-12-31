import type { WiredVariable } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { VariableWrite } from '../wired-menu-controls.ts';
import { isKept } from './read-variable.ts';
import { VariableGiver } from './variable-giver.tsx';
import styles from './variable-values.module.css';

interface ValueCommandsProps {
  readonly variables: ReadonlyMap<string, WiredVariable>;
  readonly holder: number;
  readonly values: ReadonlyMap<string, number>;
  readonly selected: WiredVariable | undefined;
  readonly isDisabled: boolean;
  readonly isKeptOnly: boolean;
  readonly onChange: (write: VariableWrite) => void;
}

export const ValueCommands = (props: ValueCommandsProps) => {
  const text = useWiredTexts();
  const [isGiving, setIsGiving] = createSignal(false);
  const canGive = (variable: WiredVariable): boolean =>
    variable.holder === props.holder &&
    variable.canBeGiven &&
    !variable.isHidden &&
    !props.values.has(variable.id) &&
    (!props.isKeptOnly || isKept(variable));
  const givable = createMemo(() => [...props.variables.values()].filter(canGive));
  return (
    <div class={styles['commands']}>
      <PushButton
        isDisabled={props.isDisabled || !props.selected?.canBeGiven}
        onPress={() => props.onChange({ variableId: props.selected?.id ?? '', value: 0, change: 'delete' })}
      >
        {text('wiredmenu.inspection.delete')}
      </PushButton>
      <PushButton isDisabled={props.isDisabled} onPress={() => setIsGiving(!isGiving())}>
        {text('wiredmenu.inspection.add')}
      </PushButton>
      <Show when={isGiving() && !props.isDisabled}>
        <VariableGiver variables={givable()} onGive={props.onChange} onClose={() => setIsGiving(false)} />
      </Show>
    </div>
  );
};
