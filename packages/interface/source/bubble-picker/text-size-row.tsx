import { For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bubble-picker.module.css';

interface TextSizeRowProps {
  readonly controls: PreferenceControls;
}

const TEXT_SIZE_NAMES = ['S', 'M', 'L', 'XL', 'XXL'];

export const TextSizeRow = (props: TextSizeRowProps) => {
  const readText = useWindowTexts();
  const { commands, preferences } = props.controls;
  const chosen = followSource(preferences, ({ chatDisplay }) => chatDisplay.textSize);
  return (
    <fieldset class={styles['sizes']} aria-label={readText('widgets.chatinput.text_size')}>
      <span>{readText('widgets.chatinput.text_size')}</span>
      <For each={TEXT_SIZE_NAMES}>
        {(name, textSize) => (
          <button
            class={styles['size']}
            type="button"
            aria-pressed={chosen() === textSize() ? 'true' : 'false'}
            onClick={() => commands.chooseTextSize(textSize())}
          >
            {name}
          </button>
        )}
      </For>
    </fieldset>
  );
};
