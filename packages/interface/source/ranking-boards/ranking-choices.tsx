import type { ShownRanking } from '@volt/world';
import { createUniqueId, For } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './ranking-choices.module.css';

interface RankingChoicesProps {
  readonly ranking: ShownRanking;
  readonly onChoose: (variableId: string) => void;
}

export const RankingChoices = (props: RankingChoicesProps) => {
  const text = useWiredTexts();
  const listId = createUniqueId();
  return (
    <>
      <button
        class={styles['opener']}
        type="button"
        aria-label={text('wiredfurni.params.variables.variable_selection.tooltip')}
        popovertarget={listId}
      />
      <div id={listId} class={styles['choices']} popover="auto">
        <For each={props.ranking.choices} keyed={({ variableId }) => variableId}>
          {(choice) => (
            <button
              class={styles['choice']}
              type="button"
              popovertarget={listId}
              popovertargetaction="hide"
              aria-pressed={choice().variableId === props.ranking.variableId ? 'true' : 'false'}
              onClick={() => props.onChoose(choice().variableId)}
            >
              {choice().name}
            </button>
          )}
        </For>
      </div>
    </>
  );
};
