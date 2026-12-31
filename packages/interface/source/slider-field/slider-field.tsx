import { Show, untrack } from 'solid-js';
import { NumberInput } from '../number-field/number-input.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './slider-field.module.css';
import { SliderSteps } from './slider-steps.tsx';

interface SliderFieldProps {
  readonly title: string;
  readonly value: number;
  readonly least?: number;
  readonly most: number;
  readonly exactMost?: number;
  readonly step?: number;
  readonly exactStep?: number;
  readonly look?: 'dimmer';
  readonly onChange: (value: number) => void;
  readonly onSettle?: (value: number) => void;
}

interface SliderHeadingProps extends Pick<SliderFieldProps, 'title' | 'value' | 'exactStep'> {
  readonly least: number;
  readonly most: number;
  readonly onChange: (value: number) => void;
}

const SliderHeading = (props: SliderHeadingProps) => (
  <div class={styles['heading']}>
    <span class={styles['title']}>{props.title}</span>
    <Show when={props.exactStep}>
      {(exactStep) => (
        <NumberInput
          label={props.title}
          least={props.least}
          most={props.most}
          step={exactStep()}
          value={props.value}
          onChange={props.onChange}
        />
      )}
    </Show>
  </div>
);

export const SliderField = (props: SliderFieldProps) => {
  const least = () => props.least ?? 0;
  const exactMost = () => props.exactMost ?? props.most;
  const choose = (value: number): void => {
    props.onChange(value);
    props.onSettle?.(value);
  };
  if (untrack(() => props.look === 'dimmer')) loadPanelArt('furniture');
  return (
    <div class={styles['field']} data-look={props.look}>
      <SliderHeading {...props} least={least()} most={exactMost()} onChange={choose} />
      <SliderSteps
        title={props.title}
        value={props.value}
        least={least()}
        most={props.most}
        exactMost={props.exactMost}
        step={props.step}
        look={props.look}
        onChange={props.onChange}
        onSettle={props.onSettle}
      />
    </div>
  );
};
