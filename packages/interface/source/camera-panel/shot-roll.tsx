import { For, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './aim-window.module.css';
import type { ShotChoice } from './create-shot-choice.ts';

interface ShotRollProps {
  readonly choice: ShotChoice;
}

export const ShotRoll = (props: ShotRollProps) => {
  const readText = useWindowTexts();
  const isChosen = (position: number) => position === props.choice.position();
  return (
    <ul class={styles['roll']}>
      <For each={props.choice.shots()} keyed={false}>
        {(shot, position) => (
          <li class={styles['place']} data-chosen={isChosen(position) ? '' : undefined}>
            <button
              class={styles['shot']}
              type="button"
              aria-label={`Photo ${position + 1}`}
              aria-pressed={isChosen(position) ? 'true' : 'false'}
              onClick={() => props.choice.choose(position)}
            >
              <Show when={shot()}>{(taken) => <img src={taken().path} alt="" />}</Show>
            </button>
            <Show when={props.choice.viewed() && isChosen(position)}>
              <button
                class={styles['delete']}
                type="button"
                aria-label={readText('camera.delete.button.text')}
                title={readText('camera.delete.button.tooltip')}
                onClick={() => props.choice.discard()}
              />
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
};
