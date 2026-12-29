import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './slider-field.module.css';

interface SliderFieldProps {
  readonly title: string;
  readonly value: number;
  readonly least?: number;
  readonly most: number;
  readonly exactMost?: number;
  readonly step?: number;
  readonly exactStep?: number;
  readonly onChange: (value: number) => void;
  readonly onSettle?: (value: number) => void;
}

export const SliderField = (props: SliderFieldProps) => {
  const least = () => props.least ?? 0;
  const step = () => props.step ?? 1;
  const exactMost = () => props.exactMost ?? props.most;
  const choose = (value: number): void => {
    props.onChange(value);
    props.onSettle?.(value);
  };
  const move = (distance: number): void => choose(Math.min(exactMost(), Math.max(least(), props.value + distance)));
  return (
    <div class={styles['field']}>
      <div class={styles['heading']}>
        <span class={styles['title']}>{props.title}</span>
        <Show when={props.exactStep}>
          {(exactStep) => (
            <NumberInput
              label={props.title}
              least={least()}
              most={exactMost()}
              step={exactStep()}
              value={props.value}
              onChange={choose}
            />
          )}
        </Show>
      </div>
      <div class={styles['steps']}>
        <PushButton label={`Lower ${props.title}`} onPress={() => move(-step())}>
          <ArtIcon name="arrow-left" title="←" />
        </PushButton>
        <input
          class={styles['slider']}
          type="range"
          aria-label={props.title}
          min={least()}
          max={props.most}
          step={step()}
          value={props.value}
          onInput={(event) => props.onChange(event.currentTarget.valueAsNumber)}
          onChange={(event) => props.onSettle?.(event.currentTarget.valueAsNumber)}
        />
        <PushButton label={`Raise ${props.title}`} onPress={() => move(step())}>
          <ArtIcon name="arrow-right" title="→" />
        </PushButton>
      </div>
    </div>
  );
};
