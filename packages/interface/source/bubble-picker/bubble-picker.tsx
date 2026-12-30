import { createMemo, For } from 'solid-js';
import { BubblePreview } from '../bubble-preview/bubble-preview.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import styles from './bubble-picker.module.css';
import { TextSizeRow } from './text-size-row.tsx';

interface BubblePickerProps {
  readonly controls: PreferenceControls;
  readonly onChoose: () => void;
}

const FEWEST_COLUMNS = 4;
const MOST_COLUMNS = 6;
const STYLES_PER_COLUMN = 6;

export const BubblePicker = (props: BubblePickerProps) => {
  const { chooseBubbleStyle, loadChoosableBubbles, preferences } = props.controls;
  const allowed = followSource(preferences, (source) => source.allowedBubbleStyles);
  const chosen = followSource(preferences, (source) => source.bubbleStyle);
  const choosable = createMemo(loadChoosableBubbles);
  const shown = createMemo(() => choosable().filter((bubbleStyle) => allowed().has(bubbleStyle)));
  const columns = () =>
    Math.max(FEWEST_COLUMNS, Math.min(MOST_COLUMNS, Math.floor(shown().length / STYLES_PER_COLUMN) + 1));
  const choose = (bubbleStyle: number): void => {
    chooseBubbleStyle(bubbleStyle);
    props.onChoose();
  };
  return (
    <div class={styles['picker']}>
      <div class={styles['choices']} style={{ '--columns': `${columns()}` }}>
        <For each={shown()}>
          {(bubbleStyle) => (
            <button
              class={styles['choice']}
              type="button"
              aria-label={`Bubble ${bubbleStyle}`}
              aria-pressed={chosen() === bubbleStyle ? 'true' : 'false'}
              onClick={() => choose(bubbleStyle)}
            >
              <BubblePreview bubbleStyle={bubbleStyle} />
            </button>
          )}
        </For>
      </div>
      <TextSizeRow controls={props.controls} />
    </div>
  );
};
