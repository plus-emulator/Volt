import { createMemo, For } from 'solid-js';
import { BubbleSample } from '../chat-bubble/bubble-sample.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import styles from './bubble-picker.module.css';

interface BubblePickerProps {
  readonly controls: PreferenceControls;
  readonly onChoose: () => void;
}

export const BubblePicker = (props: BubblePickerProps) => {
  const { chooseBubbleStyle, loadChoosableBubbles, preferences } = props.controls;
  const allowed = followSource(preferences, (source) => source.allowedBubbleStyles);
  const chosen = followSource(preferences, (source) => source.bubbleStyle);
  const choosable = createMemo(loadChoosableBubbles);
  const choose = (bubbleStyle: number): void => {
    chooseBubbleStyle(bubbleStyle);
    props.onChoose();
  };
  return (
    <div class={styles['choices']}>
      <For each={choosable().filter((bubbleStyle) => allowed().has(bubbleStyle))}>
        {(bubbleStyle) => (
          <button
            class={styles['choice']}
            type="button"
            aria-label={`Bubble ${bubbleStyle}`}
            aria-pressed={chosen() === bubbleStyle ? 'true' : 'false'}
            onClick={() => choose(bubbleStyle)}
          >
            <BubbleSample bubbleStyle={bubbleStyle} />
          </button>
        )}
      </For>
    </div>
  );
};
