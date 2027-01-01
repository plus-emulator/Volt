import { LookButton, TextField } from '@volt/plugin-api';
import { createSignal, For, Show } from 'solid-js';
import { Arrow } from '../arrow/arrow.tsx';
import styles from './value-field.module.css';

interface ValueCommand {
  readonly title: string;
  readonly arrowDegrees?: number;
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
    <>
      <span class={styles['title']}>{props.title}</span>
      <div class={styles['field']}>
        <TextField type="text" label={props.title} text={text()} longestText={LONGEST_VALUE} onInput={setText} />
      </div>
      <span class={styles['commands']}>
        <For each={props.commands}>
          {({ arrowDegrees, run, title }) => (
            <LookButton
              look="thick"
              isMainAction
              label={title}
              isDisabled={props.isDisabled || !isPossible()}
              onPress={() => run(value())}
            >
              <Show when={arrowDegrees !== undefined} fallback={title}>
                <Arrow degrees={arrowDegrees ?? 0} />
              </Show>
            </LookButton>
          )}
        </For>
      </span>
    </>
  );
};
