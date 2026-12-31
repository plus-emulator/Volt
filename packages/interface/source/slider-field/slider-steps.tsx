import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './slider-field.module.css';

interface SliderStepsProps {
  readonly title: string;
  readonly value: number;
  readonly least: number;
  readonly most: number;
  readonly exactMost?: number | undefined;
  readonly step?: number | undefined;
  readonly look?: 'dimmer' | undefined;
  readonly onChange: (value: number) => void;
  readonly onSettle?: ((value: number) => void) | undefined;
}

export const SliderSteps = (props: SliderStepsProps) => {
  const step = () => props.step ?? 1;
  const move = (distance: number): void => {
    const value = Math.min(props.exactMost ?? props.most, Math.max(props.least, props.value + distance));
    props.onChange(value);
    props.onSettle?.(value);
  };
  return (
    <div class={styles['steps']}>
      <Show when={props.look !== 'dimmer'}>
        <PushButton label={`Lower ${props.title}`} onPress={() => move(-step())}>
          <ArtIcon name="arrow-left" title="←" />
        </PushButton>
      </Show>
      <input
        class={styles['slider']}
        type="range"
        aria-label={props.title}
        min={props.least}
        max={props.most}
        step={step()}
        value={props.value}
        onInput={(event) => props.onChange(event.currentTarget.valueAsNumber)}
        onChange={(event) => props.onSettle?.(event.currentTarget.valueAsNumber)}
      />
      <Show when={props.look !== 'dimmer'}>
        <PushButton label={`Raise ${props.title}`} onPress={() => move(step())}>
          <ArtIcon name="arrow-right" title="→" />
        </PushButton>
      </Show>
    </div>
  );
};
