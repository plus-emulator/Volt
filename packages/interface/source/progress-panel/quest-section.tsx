import { createMemo, For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';

export const QuestSection = (props: SectionProps) => {
  const { commands, loadQuestDescriber, progress } = props.controls;
  const categories = followSource(progress, (source) => source.questCategories);
  const describer = createMemo(() => loadQuestDescriber());
  const text = useWindowTexts();
  onSettled(commands.requestQuests);
  return (
    <Show when={categories()} fallback={<p>Loading the quests…</p>}>
      {(listed) => (
        <div class={styles['rows']}>
          <For each={listed()} keyed={({ name }) => name} fallback={<p>{text('quests.list.no_quests')}</p>}>
            {(category) => (
              <QuestEntry
                categoryName={category().name}
                quest={category().quest}
                describe={describer()}
                controls={props.controls}
              />
            )}
          </For>
        </div>
      )}
    </Show>
  );
};
