import type { ShownRanking } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import styles from './ranking-boards.module.css';

interface RankingChoicesProps {
  readonly ranking: ShownRanking;
  readonly onChoose: (variableId: string) => void;
}

export const RankingChoices = (props: RankingChoicesProps) => {
  const [isOpen, setIsOpen] = createSignal(false);
  const choose = (variableId: string): void => {
    setIsOpen(false);
    if (variableId !== props.ranking.variableId) props.onChoose(variableId);
  };
  return (
    <>
      <button
        class={styles['toggle']}
        type="button"
        aria-label="Variables"
        aria-expanded={isOpen() ? 'true' : 'false'}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      />
      <Show when={isOpen()}>
        <div class={styles['choices']}>
          <For each={props.ranking.choices} keyed={({ variableId }) => variableId}>
            {(choice) => (
              <button
                class={styles['choice']}
                type="button"
                title={choice().name}
                aria-pressed={choice().variableId === props.ranking.variableId ? 'true' : 'false'}
                onClick={() => choose(choice().variableId)}
              >
                {choice().name}
              </button>
            )}
          </For>
        </div>
      </Show>
    </>
  );
};
