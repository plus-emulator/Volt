import { createMemo, For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import scrollStyles from '../steady-scrollbar/steady-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubNote } from '../club-note/club-note.tsx';
import styles from './quest-section.module.css';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';

const QUEST_RULES: WindowRules = { size: [512, 448], place: 'center', margins: [43, 8, 6] };

export const QuestSection = (props: SectionProps) => {
  const { commands, loadQuestDescriber, player, progress } = props.controls;
  const categories = followSource(progress, (source) => source.questCategories);
  const describer = createMemo(() => loadQuestDescriber());
  const text = useWindowTexts();
  onSettled(commands.requestQuests);
  return (
    <SectionWindow title={text('quests.list.caption')} rules={QUEST_RULES} onClose={props.onClose}>
      <div class={[styles['entries'], scrollStyles['steady']]}>
        <Show when={categories()} fallback={<p>Loading the quests…</p>}>
          {(listed) => (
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
          )}
        </Show>
      </div>
      <div class={styles['note']}>
        <ClubNote player={player} links={props.links} />
      </div>
    </SectionWindow>
  );
};
