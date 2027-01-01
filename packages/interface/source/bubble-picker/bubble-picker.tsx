import { createMemo, For } from 'solid-js';
import { BubblePreview } from '../bubble-preview/bubble-preview.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import styles from './bubble-picker.module.css';
import { TextSizeRow } from './text-size-row.tsx';
import '../window-foundation.css';

interface BubblePickerProps {
  readonly controls: PreferenceControls;
}

const FEWEST_COLUMNS = 4;
const MOST_COLUMNS = 6;
const STYLES_PER_COLUMN = 6;

export const BubblePicker = (props: BubblePickerProps) => {
  const { chooseBubbleStyle, loadChoosableBubbles, preferences } = props.controls;
  const allowed = followSource(preferences, (source) => source.allowedBubbleStyles);
  const chosen = followSource(preferences, (source) => source.bubbleStyle);
  const choosable = createMemo(loadChoosableBubbles);
  const shown = createMemo(() =>
    choosable()
      .filter((bubbleStyle) => allowed().has(bubbleStyle))
      .toReversed(),
  );
  const columns = () =>
    Math.max(FEWEST_COLUMNS, Math.min(MOST_COLUMNS, Math.floor(shown().length / STYLES_PER_COLUMN) + 1));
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
              onClick={() => chooseBubbleStyle(bubbleStyle)}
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
