import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { HOLDER_KINDS } from './holder-kinds.ts';
import styles from './holder-picker.module.css';
import parts from './wired-parts.module.css';

interface HolderPickerProps {
  readonly title: string;
  readonly kinds: typeof HOLDER_KINDS;
  readonly chosen: number;
  readonly onChoose: (holder: number) => void;
}

export const HolderPicker = (props: HolderPickerProps) => {
  const text = useWiredTexts();
  return (
    <section>
      <h4 class={parts['heading']}>{props.title}</h4>
      <div class={[parts['slot'], styles['kinds']]}>
        <For each={props.kinds}>
          {({ holder, icon, textKey }) => (
            <button
              class={styles['kind']}
              type="button"
              aria-label={text(textKey)}
              aria-pressed={props.chosen === holder ? 'true' : 'false'}
              onClick={() => props.onChoose(holder)}
            >
              <ArtIcon name={icon} title="" />
            </button>
          )}
        </For>
      </div>
    </section>
  );
};
