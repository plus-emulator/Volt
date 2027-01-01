import type { PluginApi } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import { BarButton } from '../bar-button/bar-button.tsx';
import type { HeightChoice } from '../set-height.ts';
import styles from './height-field.module.css';

interface HeightFieldProps {
  readonly height: HeightChoice;
  readonly text: PluginApi['text'];
}

const STEP = 0.1;
const DECIMALS = 2;
const KEY_STEPS: Readonly<Record<string, number>> = { ArrowUp: STEP, ArrowDown: -STEP };

const HeightInput = (props: HeightFieldProps) => {
  const [typedText, setTypedText] = createSignal<string>();
  const step = (distance: number): void => {
    setTypedText(undefined);
    props.height.change({ isOn: true, height: props.height.choice().height + distance });
  };
  const readHeight = (typed: string): void => {
    setTypedText(typed);
    const height = Number.parseFloat(typed.replace(',', '.'));
    if (Number.isFinite(height)) props.height.change({ isOn: true, height });
  };
  return (
    <>
      <label class={styles['reach']}>
        <input
          class={styles['number']}
          type="text"
          inputmode="decimal"
          autocomplete="off"
          aria-label={props.text('height')}
          value={typedText() ?? props.height.choice().height.toFixed(DECIMALS)}
          onFocus={({ currentTarget }) => currentTarget.select()}
          onInput={({ currentTarget }) => readHeight(currentTarget.value)}
          onBlur={() => setTypedText(undefined)}
          onKeyDown={(event) => {
            const distance = KEY_STEPS[event.key];
            if (event.key === 'Enter') event.currentTarget.blur();
            if (!distance) return;
            event.preventDefault();
            step(distance);
          }}
        />
      </label>
      <div class={styles['steps']}>
        <BarButton label={props.text('higher')} mark="up" onPress={() => step(STEP)} />
        <BarButton label={props.text('lower')} mark="down" onPress={() => step(-STEP)} />
      </div>
    </>
  );
};

export const HeightField = (props: HeightFieldProps) => {
  const choice = () => props.height.choice();
  return (
    <div class={styles['height']}>
      <button
        class={styles['lock']}
        type="button"
        title={props.text('height')}
        aria-label={props.text('height')}
        aria-pressed={choice().isOn ? 'true' : 'false'}
        onClick={() => props.height.change({ ...choice(), isOn: !choice().isOn })}
      >
        Z
      </button>
      <Show when={choice().isOn}>
        <HeightInput {...props} />
      </Show>
    </div>
  );
};
