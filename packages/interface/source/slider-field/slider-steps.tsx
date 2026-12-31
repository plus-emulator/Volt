import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './slider-field.module.css';

interface SliderStepsProps {
  readonly title: string;
  readonly value: number;
  readonly least: number;
  readonly most: number;
  readonly look?: 'dimmer' | undefined;
  readonly isSettledOnRelease?: boolean | undefined;
  readonly onChange: (value: number) => void;
}

export const SliderSteps = (props: SliderStepsProps) => {
  const move = (distance: number): void =>
    props.onChange(Math.min(props.most, Math.max(props.least, props.value + distance)));
  return (
    <div class={styles['steps']}>
      <Show when={props.look !== 'dimmer'}>
        <PushButton label={`Lower ${props.title}`} onPress={() => move(-1)}>
          <ArtIcon name="arrow-left" title="←" />
        </PushButton>
      </Show>
      <input
        class={styles['slider']}
        type="range"
        aria-label={props.title}
        min={props.least}
        max={props.most}
        value={props.value}
        onInput={({ currentTarget }) => {
          if (!props.isSettledOnRelease) props.onChange(currentTarget.valueAsNumber);
        }}
        onChange={({ currentTarget }) => {
          if (props.isSettledOnRelease) props.onChange(currentTarget.valueAsNumber);
        }}
      />
      <Show when={props.look !== 'dimmer'}>
        <PushButton label={`Raise ${props.title}`} onPress={() => move(1)}>
          <ArtIcon name="arrow-right" title="→" />
        </PushButton>
      </Show>
    </div>
  );
};
