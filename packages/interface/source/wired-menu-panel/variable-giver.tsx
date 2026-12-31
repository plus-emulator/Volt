import type { WiredVariable } from '@volt/world';
import { createSignal } from 'solid-js';
import { LARGEST_INTEGER, SMALLEST_INTEGER } from '../integer-limits.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { rememberVariables } from '../variable-chooser/recent-variables.ts';
import { VariableChooser } from '../variable-chooser/variable-chooser.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { VariableWrite } from '../wired-menu-controls.ts';
import styles from './variable-giver.module.css';

interface VariableGiverProps {
  readonly variables: readonly WiredVariable[];
  readonly canGive: (variable: WiredVariable) => boolean;
  readonly onGive: (write: VariableWrite) => void;
  readonly onClose: () => void;
}

const readValue = (words: string): number => {
  const value = Math.trunc(Number(words));
  return Number.isNaN(value) ? 0 : Math.min(LARGEST_INTEGER, Math.max(SMALLEST_INTEGER, value));
};

export const VariableGiver = (props: VariableGiverProps) => {
  const text = useWiredTexts();
  const [chosenId, setChosenId] = createSignal('');
  const [value, setValue] = createSignal('0');
  const chosen = () => props.variables.find(({ id }) => id === chosenId());
  const give = (): void => {
    const variable = chosen();
    if (!variable) return;
    rememberVariables([variable.id]);
    props.onGive({ variableId: variable.id, value: variable.hasValue ? readValue(value()) : 0, change: 'create' });
    props.onClose();
  };
  return (
    <dialog
      open
      class={styles['bubble']}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        props.onClose();
      }}
    >
      <b class={styles['name']}>{text('wiredmenu.inspection.select_variable')}</b>
      <VariableChooser
        title={text('wiredmenu.inspection.select_variable')}
        variables={props.variables}
        chosenId={chosenId()}
        canChoose={props.canGive}
        onChoose={(variable) => setChosenId(variable?.id ?? '')}
      />
      <b class={styles['name']}>{text('wiredmenu.inspection.select_value')}</b>
      <span class={styles['value']}>
        <TextField
          type="text"
          label={text('wiredmenu.inspection.select_value')}
          text={value()}
          isDisabled={chosen()?.hasValue === false}
          onInput={setValue}
          onEnter={give}
        />
      </span>
      <PushButton isDisabled={!chosen()} onPress={give}>
        {text('wiredmenu.inspection.create')}
      </PushButton>
    </dialog>
  );
};
