import { createMemo, For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import styles from './progress-panel.module.css';
import { QuestRow } from './quest-row.tsx';
import type { SectionProps } from './section-props.ts';

export const QuestSection = (props: SectionProps) => {
  const { commands, loadQuestDescriber, progress } = props.controls;
  const categories = followSource(progress, (source) => source.questCategories);
  const describer = createMemo(() => loadQuestDescriber());
  onSettled(commands.requestQuests);
  return (
    <Show when={categories()} fallback={<p>Loading the quests…</p>}>
      {(listed) => (
        <div class={styles['rows']}>
          <For each={listed()} keyed={({ name }) => name} fallback={<p>There are no quests now.</p>}>
            {(category) => (
              <Show
                when={category().quest}
                fallback={
                  <ProgressRow
                    title={describer()(`quests.${category().name}`).title}
                    text="You finished every quest here."
                  />
                }
              >
                {(quest) => <QuestRow quest={quest()} describe={describer()} controls={props.controls} />}
              </Show>
            )}
          </For>
        </div>
      )}
    </Show>
  );
};
