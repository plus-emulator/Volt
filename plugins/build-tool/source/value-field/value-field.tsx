import { PushButton, TextField } from '@volt/plugin-api';
import { createSignal, For } from 'solid-js';
import styles from './value-field.module.css';

interface ValueCommand {
  readonly title: string;
  readonly run: (value: number) => void;
}

interface ValueFieldProps {
  readonly title: string;
  readonly startValue: string;
  readonly highest: number;
  readonly step?: 'whole' | 'any';
  readonly isDisabled: boolean;
  readonly commands: readonly ValueCommand[];
}

const LONGEST_VALUE = 6;

export const ValueField = (props: ValueFieldProps) => {
  const [text, setText] = createSignal(() => props.startValue);
  const value = (): number => (text().trim() === '' ? Number.NaN : Number(text().replace(',', '.')));
  const isPossible = (): boolean =>
    value() >= 0 && value() <= props.highest && (props.step === 'any' || Number.isInteger(value()));

  return (
    <div class={styles['row']}>
      <span class={styles['title']}>{props.title}</span>
      <div class={styles['field']}>
        <TextField type="text" label={props.title} text={text()} longestText={LONGEST_VALUE} onInput={setText} />
      </div>
      <span class={styles['commands']}>
        <For each={props.commands}>
          {({ run, title }) => (
            <PushButton isDisabled={props.isDisabled || !isPossible()} onPress={() => run(value())}>
              {title}
            </PushButton>
          )}
        </For>
      </span>
    </div>
  );
};
